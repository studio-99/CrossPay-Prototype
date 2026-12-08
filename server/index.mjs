import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'
import {
  createPublicClient,
  decodeFunctionData,
  decodeEventLog,
  http,
  isAddress,
  isHash,
  parseAbi,
  parseUnits,
} from 'viem'
import { sepolia } from 'viem/chains'

const port = Number(process.env.PORT || process.env.CROSSPAY_API_PORT || 8787)
const host = process.env.CROSSPAY_API_HOST || '127.0.0.1'
const supabaseUrl = process.env.SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const tokenAddress = process.env.VITE_TEST_USDC_ADDRESS
const tokenDecimals = Number(process.env.VITE_TEST_USDC_DECIMALS || 6)
const rpcUrl = process.env.VITE_SEPOLIA_RPC_URL || undefined
const explorerBaseUrl = (process.env.VITE_TESTNET_EXPLORER_URL || 'https://sepolia.etherscan.io').replace(/\/$/, '')
const allowedOrigins = new Set([
  'http://127.0.0.1:5173',
  'http://localhost:5173',
  ...(process.env.CROSSPAY_ALLOWED_ORIGIN ? [process.env.CROSSPAY_ALLOWED_ORIGIN] : []),
])

if (!supabaseUrl || !serviceRoleKey) {
  console.error('CrossPay API is missing server-side Supabase configuration.')
  process.exit(1)
}
if (!tokenAddress || !isAddress(tokenAddress) || !Number.isInteger(tokenDecimals) || tokenDecimals < 0 || tokenDecimals > 18) {
  console.error('CrossPay API is missing valid Sepolia test-token configuration.')
  process.exit(1)
}

const db = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } })
const chain = createPublicClient({ chain: sepolia, transport: http(rpcUrl) })
const transferAbi = parseAbi(['function transfer(address to, uint256 value) returns (bool)'])
const transferEventAbi = parseAbi(['event Transfer(address indexed from, address indexed to, uint256 value)'])
const transactionColumns = 'id,sender_wallet_address,recipient_wallet_address,token_address,token_symbol,amount,chain,transaction_hash,status,created_at,updated_at'
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distRoot = path.join(projectRoot, 'dist')

function json(response, status, body, origin) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...(origin ? { 'access-control-allow-origin': origin, vary: 'Origin' } : {}),
  })
  response.end(JSON.stringify(body))
}

function cors(request, response) {
  const origin = request.headers.origin
  if (origin && !allowedOrigins.has(origin)) return false
  if (origin) {
    response.setHeader('access-control-allow-origin', origin)
    response.setHeader('vary', 'Origin')
  }
  response.setHeader('access-control-allow-methods', 'GET, POST, OPTIONS')
  response.setHeader('access-control-allow-headers', 'content-type')
  response.setHeader('cache-control', 'no-store')
  return true
}

async function readJson(request) {
  const chunks = []
  let size = 0
  for await (const chunk of request) {
    size += chunk.length
    if (size > 12_000) throw new Error('body_too_large')
    chunks.push(chunk)
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

function mapTransaction(row) {
  return {
    id: row.id,
    hash: row.transaction_hash,
    amount: String(row.amount),
    token: row.token_symbol,
    sender: row.sender_wallet_address,
    recipient: row.recipient_wallet_address,
    status: row.status[0].toUpperCase() + row.status.slice(1),
    timestamp: row.created_at,
    updatedAt: row.updated_at,
    network: 'Sepolia',
    explorerUrl: `${explorerBaseUrl}/tx/${row.transaction_hash}`,
    source: 'backend',
  }
}

async function recipientFor(identifier, recipientAddress) {
  const trimmed = identifier.trim()
  const normalized = trimmed.includes('@') ? trimmed.toLowerCase() : trimmed.replace(/[^0-9+]/g, '')
  const { data, error } = await db.rpc('resolve_crosspay_identifier', { input_value: normalized })
  if (error) throw new Error('recipient_lookup_unavailable')
  const row = data?.[0]
  if (!row || row.verified !== true || row.wallet_address.toLowerCase() !== recipientAddress.toLowerCase()) {
    throw new Error('recipient_mismatch')
  }
  const { data: linked, error: linkedError } = await db.from('identifiers').select('user_id')
    .eq('normalized_value', normalized).maybeSingle()
  if (linkedError || !linked?.user_id) throw new Error('recipient_lookup_unavailable')
  return { ...row, user_id: linked.user_id }
}

async function serveBuild(pathname, response) {
  let requested = decodeURIComponent(pathname)
  if (requested === '/') requested = '/index.html'
  const target = path.resolve(distRoot, `.${requested}`)
  const relative = path.relative(distRoot, target)
  if (relative.startsWith('..') || path.isAbsolute(relative)) return false
  try {
    const info = await stat(target)
    if (!info.isFile()) return false
    const content = await readFile(target)
    const extension = path.extname(target).toLowerCase()
    const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' }
    response.writeHead(200, { 'content-type': types[extension] || 'application/octet-stream', 'cache-control': extension === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable' })
    response.end(content)
    return true
  } catch { return false }
}

async function verifyTransfer(input) {
  if (!isHash(input.hash) || !isAddress(input.senderAddress) || !isAddress(input.recipientAddress)) throw new Error('invalid_request')
  if (!isAddress(input.tokenAddress) || input.chainId !== sepolia.id || input.tokenAddress.toLowerCase() !== tokenAddress.toLowerCase()) throw new Error('unsupported_network_or_token')
  const amountPattern = new RegExp(`^\\d+(?:\\.\\d{1,${tokenDecimals}})?$`)
  if (typeof input.identifier !== 'string' || !input.identifier.trim() || typeof input.amount !== 'string' || !amountPattern.test(input.amount)) throw new Error('invalid_request')

  let expectedAmount
  try { expectedAmount = parseUnits(input.amount, tokenDecimals) } catch { throw new Error('invalid_amount') }
  if (expectedAmount <= 0n) throw new Error('invalid_amount')
  const recipient = await recipientFor(input.identifier, input.recipientAddress)

  let transaction
  try { transaction = await chain.getTransaction({ hash: input.hash }) } catch (error) {
    if (error?.name === 'TransactionNotFoundError') throw new Error('transaction_not_indexed')
    throw new Error('chain_unavailable')
  }
  if (transaction.from.toLowerCase() !== input.senderAddress.toLowerCase() || transaction.to?.toLowerCase() !== tokenAddress.toLowerCase()) throw new Error('transaction_mismatch')

  let decoded
  try { decoded = decodeFunctionData({ abi: transferAbi, data: transaction.input }) } catch { throw new Error('transaction_mismatch') }
  if (decoded.functionName !== 'transfer' || decoded.args[0].toLowerCase() !== input.recipientAddress.toLowerCase() || decoded.args[1] !== expectedAmount) throw new Error('transaction_mismatch')

  let receipt
  try { receipt = await chain.getTransactionReceipt({ hash: input.hash }) } catch (error) {
    if (error?.name !== 'TransactionReceiptNotFoundError') throw new Error('chain_unavailable')
  }
  if (!receipt) return { status: 'pending', recipientUserId: recipient.user_id }
  if (receipt.status === 'reverted') return { status: 'failed', recipientUserId: recipient.user_id }

  const transferLogged = receipt.logs.some((log) => {
    if (log.address.toLowerCase() !== tokenAddress.toLowerCase()) return false
    try {
      const event = decodeEventLog({ abi: transferEventAbi, data: log.data, topics: log.topics })
      return event.eventName === 'Transfer'
        && event.args.from.toLowerCase() === input.senderAddress.toLowerCase()
        && event.args.to.toLowerCase() === input.recipientAddress.toLowerCase()
        && event.args.value === expectedAmount
    } catch { return false }
  })
  if (!transferLogged) throw new Error('receipt_transfer_not_found')
  return { status: 'confirmed', recipientUserId: recipient.user_id }
}

async function listTransactions(request, response, origin) {
  const wallet = new URL(request.url, 'http://localhost').searchParams.get('wallet')
  if (!wallet || !isAddress(wallet)) return json(response, 400, { error: 'invalid_wallet' }, origin)
  const { data, error } = await db.from('transactions').select(`${transactionColumns},identifier_used`)
    .eq('sender_wallet_address', wallet.toLowerCase()).eq('chain', 'sepolia')
    .order('created_at', { ascending: false }).limit(100)
  if (error) return json(response, 503, { error: 'history_unavailable' }, origin)
  const rows = await Promise.all((data ?? []).filter((row) => row.transaction_hash).map(async (row, index) => {
    if (row.status !== 'pending' || index >= 10) return row
    try {
      const actual = await verifyTransfer({
        hash: row.transaction_hash,
        senderAddress: row.sender_wallet_address,
        recipientAddress: row.recipient_wallet_address,
        identifier: row.identifier_used,
        tokenAddress: row.token_address,
        amount: String(row.amount),
        chainId: sepolia.id,
      })
      if (actual.status === row.status) return row
      const updated = await db.from('transactions').update({ status: actual.status, updated_at: new Date().toISOString() })
        .eq('id', row.id).select(`${transactionColumns},identifier_used`).single()
      return updated.error ? row : updated.data
    } catch { return row }
  }))
  return json(response, 200, rows.map(mapTransaction), origin)
}

async function recordTransaction(request, response, origin) {
  let input
  try { input = await readJson(request) } catch { return json(response, 400, { error: 'invalid_request' }, origin) }
  let verified
  try { verified = await verifyTransfer(input) } catch (error) {
    const code = error.message
    const clientErrors = new Set(['invalid_request', 'unsupported_network_or_token', 'invalid_amount', 'transaction_not_indexed', 'transaction_mismatch', 'receipt_transfer_not_found', 'recipient_mismatch'])
    const status = error.message === 'transaction_not_indexed' ? 425 : clientErrors.has(code) ? 400 : 503
    return json(response, status, { error: clientErrors.has(code) ? code : 'verification_unavailable' }, origin)
  }

  const hash = input.hash.toLowerCase()
  const sender = input.senderAddress.toLowerCase()
  const recipient = input.recipientAddress.toLowerCase()
  const token = tokenAddress.toLowerCase()
  const existing = await db.from('transactions').select(transactionColumns).eq('transaction_hash', hash).maybeSingle()
  if (existing.error) return json(response, 503, { error: 'persistence_unavailable' }, origin)
  if (existing.data && (
    existing.data.sender_wallet_address.toLowerCase() !== sender
    || existing.data.recipient_wallet_address.toLowerCase() !== recipient
    || existing.data.token_address.toLowerCase() !== token
    || parseUnits(String(existing.data.amount), tokenDecimals) !== parseUnits(input.amount, tokenDecimals)
  )) return json(response, 409, { error: 'hash_already_bound' }, origin)

  const walletOwner = await db.from('wallets').select('user_id').eq('address', sender).eq('chain', 'sepolia').maybeSingle()
  if (walletOwner.error) return json(response, 503, { error: 'persistence_unavailable' }, origin)
  const record = {
    sender_user_id: walletOwner.data?.user_id ?? null,
    sender_wallet_address: sender,
    recipient_user_id: verified.recipientUserId,
    recipient_wallet_address: recipient,
    identifier_used: input.identifier.trim().toLowerCase(),
    token_address: token,
    token_symbol: 'USDC',
    amount: input.amount,
    chain: 'sepolia',
    transaction_hash: hash,
    status: verified.status,
    updated_at: new Date().toISOString(),
  }
  const write = existing.data
    ? await db.from('transactions').update({ status: verified.status, updated_at: record.updated_at }).eq('transaction_hash', hash).select(transactionColumns).single()
    : await db.from('transactions').insert(record).select(transactionColumns).single()
  if (write.error) return json(response, 503, { error: 'persistence_unavailable' }, origin)
  return json(response, existing.data ? 200 : 201, mapTransaction(write.data), origin)
}

const server = createServer(async (request, response) => {
  const origin = request.headers.origin
  if (!cors(request, response)) return json(response, 403, { error: 'origin_not_allowed' })
  if (request.method === 'OPTIONS') { response.writeHead(204); return response.end() }
  const path = new URL(request.url, 'http://localhost').pathname
  try {
    if (request.method === 'GET' && path === '/api/transactions') return await listTransactions(request, response, origin)
    if (request.method === 'POST' && path === '/api/transactions/record') return await recordTransaction(request, response, origin)
    if (request.method === 'GET' && await serveBuild(path, response)) return
    if (request.method === 'GET' && await serveBuild('/index.html', response)) return
    return json(response, 404, { error: 'not_found' }, origin)
  } catch {
    return json(response, 500, { error: 'server_error' }, origin)
  }
})

server.listen(port, host, () => console.log(`CrossPay trusted API listening on ${host}:${port}`))
