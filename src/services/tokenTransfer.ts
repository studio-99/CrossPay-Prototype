import { parseUnits, type Address } from 'viem'
import { testToken, testnet } from '../config/blockchain'
import { erc20Abi } from '../lib/erc20'

export function prepareTokenTransfer(sender: Address, recipient: Address, amount: string) {
  if (!testToken.address) throw new Error('Test token is not configured. Set VITE_TEST_USDC_ADDRESS.')
  const value = parseUnits(amount, testToken.decimals)
  if (value <= 0n) throw new Error('Enter an amount greater than zero.')
  return { account: sender, address: testToken.address, abi: erc20Abi, functionName: 'transfer' as const, args: [recipient, value] as const, chainId: testnet.id }
}

export function friendlyWalletError(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : ''
  if (message.includes('user rejected') || message.includes('rejected the request')) return 'You declined the wallet request.'
  if (message.includes('insufficient funds')) return 'Your wallet needs Sepolia ETH for testnet network fees.'
  if (message.includes('chain') || message.includes('network')) return 'Switch your wallet to Sepolia and try again.'
  return 'The transfer could not be completed. Check your wallet and network, then try again.'
}
