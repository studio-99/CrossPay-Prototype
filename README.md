# CrossPay

**Cross-border payments, as simple as UPI.**

Milestone 1 establishes the app shell, design tokens, reusable UI components, route placeholders, and a synthetic mock data/service layer. The landing page and component preview are present; payment flows, sign-in, and real integrations are intentionally not implemented.

## Run locally

```sh
npm install
npm run dev
```

## Project layout

```text
src/
  components/  Brand, header, page container, and shared UI components
  data/        Central synthetic demo data
  services/    Mock auth, user, payment, and blockchain boundaries
  App.tsx      App shell and route map
  styles.css   Design tokens, responsive styles, and component styling
```

The `/components` route previews shared controls. Planned routes are `/`, `/login`, `/dashboard`, `/send`, `/send/review`, `/send/processing`, `/send/success`, `/receive`, `/activity`, and `/activity/:id`.

All account identifiers and transaction details are simulated. The mock blockchain service makes no network calls and does not move funds.
