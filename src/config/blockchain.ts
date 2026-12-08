import { sepolia } from 'viem/chains'
import { http, isAddress } from 'viem'
import { createConfig } from 'wagmi'
import { injected } from 'wagmi/connectors'

export const testnet = sepolia
export const explorerBaseUrl = (import.meta.env.VITE_TESTNET_EXPLORER_URL || 'https://sepolia.etherscan.io').replace(/\/$/, '')
const tokenAddress = import.meta.env.VITE_TEST_USDC_ADDRESS
const recipientAddress = import.meta.env.VITE_DEMO_RECIPIENT_ADDRESS

export const testToken = {
  address: tokenAddress && isAddress(tokenAddress) ? tokenAddress : undefined,
  symbol: 'USDC',
  decimals: 6,
  network: 'Sepolia Testnet',
  isTestToken: true,
} as const

export const configuredRecipient = recipientAddress && isAddress(recipientAddress) ? recipientAddress : undefined
export const rpcUrl = import.meta.env.VITE_SEPOLIA_RPC_URL || undefined
export const blockchainConfigError = tokenAddress && !testToken.address ? 'The test token address is invalid.' : undefined

export const wagmiConfig = createConfig({
  chains: [testnet],
  connectors: [injected()],
  transports: { [testnet.id]: http(rpcUrl) },
})
