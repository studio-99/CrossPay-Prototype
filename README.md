# CrossPay

**Cross-border payments, as simple as UPI.**

CrossPay is a testnet prototype for sending Sepolia ERC-20 test tokens. It includes a React/Vite web app, wallet connection, Supabase-backed recipient lookup and transaction history, and a small trusted API that checks submitted transfers against the Sepolia chain. Some pages are still placeholders. It is not for real funds.

## Requirements

- Node.js 20 or newer
- A Supabase project with the migration in `supabase/migrations/` applied
- A wallet that supports Sepolia, such as MetaMask
- A Sepolia test-token contract and a test wallet address for the demo recipient

## Configure

The npm scripts load environment variables from `../.env` (one directory above this repository). Start by copying `.env.example` there, then fill in the settings below. Keep `SUPABASE_SERVICE_ROLE_KEY` and `DEMO_RECIPIENT_ADDRESS` server-side; do not rename them with a `VITE_` prefix or commit the populated env file.

Required settings:

- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` for the trusted API and seed script
- `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for browser-side Supabase access
- `VITE_TEST_USDC_ADDRESS` set to the ERC-20 test token deployed on Sepolia
- `VITE_DEMO_RECIPIENT_ADDRESS` and `DEMO_RECIPIENT_ADDRESS` set to the demo recipient's Sepolia wallet address

Optional settings include `VITE_SEPOLIA_RPC_URL`, `VITE_TESTNET_EXPLORER_URL`, `CROSSPAY_API_PORT`, `CROSSPAY_API_HOST`, and `CROSSPAY_ALLOWED_ORIGIN`. The token uses 6 decimals by default; the API also accepts `VITE_TEST_USDC_DECIMALS` if the test token differs.

## Run locally

```sh
npm install
npm run dev
```

`npm run dev` starts the API and Vite dev server together. Open the local URL printed by Vite. To start only the API, run `npm run dev:api`. Both commands require the API settings described above.

To add or refresh the demo recipient in Supabase:

```sh
node --env-file=../.env scripts/seedDemoRecipient.mjs
```

For a production-style local build, run `npm run build`, then `npm start` with the same server configuration. The API serves the built `dist/` app as well as its transaction endpoints.

## Project layout

```text
src/
  auth/        Authentication context and protected routes
  components/  Shared layout, brand, and UI components
  config/      Sepolia and test-token configuration
  hooks/       Wallet, token balance, and transaction history hooks
  lib/         Supabase and ERC-20 helpers
  pages/       Landing, sign-in, dashboard, and send-flow pages
  services/    User, payment, blockchain, and transaction services
  App.tsx      App shell and routes
  styles.css   Design tokens and responsive styling
server/        Trusted API and on-chain transaction verification
scripts/       Local development launcher and demo-recipient seeder
supabase/      Database migrations
```

The `/components` route previews shared controls. The landing, sign-in, dashboard, and send flow are implemented; `/receive`, `/activity`, and `/activity/:id` are placeholders.

Transfers use Sepolia only. Use test wallets and test tokens, and never put a Supabase service-role key in browser configuration. The app is a prototype and has not been presented as a production payment service.

