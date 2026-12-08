import { spawn } from 'node:child_process'

const root = process.cwd()
const common = { cwd: root, stdio: 'inherit', windowsHide: true }
const api = spawn(process.execPath, ['server/index.mjs'], { ...common, env: process.env })
const viteEnv = Object.fromEntries(Object.entries(process.env).filter(([key]) => ![
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'DEMO_RECIPIENT_ADDRESS',
].includes(key)))
const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1'], { ...common, env: viteEnv })

let stopping = false
function stop(code = 0) {
  if (stopping) return
  stopping = true
  api.kill()
  vite.kill()
  process.exitCode = code
}

api.on('error', () => { console.error('CrossPay API could not start.'); stop(1) })
vite.on('error', () => { console.error('Vite could not start.'); stop(1) })
api.on('exit', (code) => { if (!stopping && code !== 0) stop(code ?? 1) })
vite.on('exit', (code) => { if (!stopping && code !== 0) stop(code ?? 1) })
process.on('SIGINT', () => stop(0))
process.on('SIGTERM', () => stop(0))
