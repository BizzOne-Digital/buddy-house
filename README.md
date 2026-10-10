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

## Stripe webhook (production)

Point Stripe to `POST /api/webhooks/stripe` and set `STRIPE_WEBHOOK_SECRET`.
