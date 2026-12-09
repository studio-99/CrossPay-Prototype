/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SEPOLIA_RPC_URL?: string
  readonly VITE_TEST_USDC_ADDRESS?: string
  readonly VITE_DEMO_RECIPIENT_ADDRESS?: string
  readonly VITE_TESTNET_EXPLORER_URL?: string
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
}

interface ImportMeta { readonly env: ImportMetaEnv }

declare module 'world-atlas/countries-110m.json' {
  const topology: import('topojson-specification').Topology
  export default topology
}
