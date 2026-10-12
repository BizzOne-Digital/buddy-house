# Buddy House — Online Ordering

Single Next.js app (store + API + admin) with menu scraped from [Buddy House Chinese Restaurant](https://buddyhousechineserestaurant.onlineordering.io/en).

## Features

- One-page store: hero, category tabs, menu grid, cart, checkout
- MongoDB Atlas for orders
- Admin at `/admin` — paid orders only, notification sound on new paid orders
- Stripe Checkout (or **demo mode** without Stripe keys)

## Setup

1. Copy `.env.example` to `.env.local` and fill in values.
2. Add your notification audio as `public/notification.mp3` (used on the admin dashboard).
3. Install and run:

```bash
npm install
npm run dev
```

- Store: [http://localhost:3000](http://localhost:3000)
- Admin: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

## Refresh menu from source site

```bash
node scripts/scrape-menu.mjs
```

## Stripe checkout flow

1. Customer fills cart → **Checkout** → name/email/phone → **Pay now**
2. Redirect to **Stripe Checkout** (subtotal + **13% tax** line item)
3. After payment → `/order/success` thank-you page (cart cleared)
4. Order saved as **pending**, then **paid** via webhook and/or success-page confirm
5. Admin `/admin` shows orders with **paid** status and total (incl. tax)

### Stripe setup

1. Add `STRIPE_SECRET_KEY` (test: `sk_test_...`) to `.env.local`
2. **Production webhook:** Stripe Dashboard → Webhooks → `https://yourdomain.com/api/webhooks/stripe` → event `checkout.session.completed` → copy `STRIPE_WEBHOOK_SECRET`
3. **Local webhook:** `stripe listen --forward-to localhost:3000/api/webhooks/stripe` and use the printed `whsec_...`
4. Set `NEXT_PUBLIC_SITE_URL` to your site URL (required for Stripe return URLs)

Without Stripe keys, checkout runs in **demo mode** (skips Stripe, marks order paid).

## Production

### Build (verified)

```bash
npm install
npm run build
npm run start
```

`npm run build` completed successfully — app runs on port **3000** with `npm run start`.

### Environment variables (hosting dashboard)

Set the same variables as `.env.local` on your host (Vercel, Railway, VPS, etc.):

| Variable | Required | Notes |
|----------|----------|--------|
| `MONGODB_URI` | Yes | MongoDB Atlas connection string |
| `ADMIN_EMAIL` | Yes | Admin login email |
| `ADMIN_PASSWORD` | Yes | Change from default before go-live |
| `ADMIN_AUTH_SECRET` | Yes | Long random string (32+ chars) |
| `NEXT_PUBLIC_SITE_URL` | Yes | **Production URL**, e.g. `https://yourdomain.com` |
| `STRIPE_SECRET_KEY` | For live pay | Omit for demo checkout (orders auto-marked paid) |
| `STRIPE_WEBHOOK_SECRET` | With Stripe | Webhook URL: `https://yourdomain.com/api/webhooks/stripe` |

### Before go-live checklist

1. `public/notification.mp3` — admin new-order sound
2. `NEXT_PUBLIC_SITE_URL` — must match your live domain (Stripe redirects)
3. MongoDB Atlas **Network Access** — allow your host IPs or `0.0.0.0/0` (Atlas only)
4. Strong `ADMIN_PASSWORD` and unique `ADMIN_AUTH_SECRET`
5. Optional: `npm run seed` once against production DB for menu snapshot (not required for store; menu is in `src/data/menu.json`)

### Deploy (Vercel example)

1. Import repo / folder `buddy-house`
2. Framework: Next.js
3. Add all env vars above
4. Deploy — build command: `npm run build`, output: Next.js default
