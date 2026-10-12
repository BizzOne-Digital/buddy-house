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

### Deploy (Vercel — recommended)

**Git push alone does not deploy.** You must connect the GitHub repo to a host.

1. Go to [vercel.com](https://vercel.com) → **Add New Project** → import `BizzOne-Digital/jun11`
2. **Root Directory:** leave empty (`.` — `package.json` is at repo root)
3. Framework: **Next.js** (auto-detected)
4. **Environment Variables** — add every variable from `.env.local` (Production + Preview):
   - `MONGODB_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_AUTH_SECRET`
   - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
   - `NEXT_PUBLIC_SITE_URL` = your Vercel URL, e.g. `https://jun11.vercel.app` or custom domain
5. Click **Deploy**
6. After deploy: Stripe webhook URL = `https://YOUR-DOMAIN/api/webhooks/stripe`

Each **push to `main`** triggers a new Vercel deployment if the project is linked.

### GitHub Actions

`.github/workflows/ci.yml` runs `npm run build` on push. Check the **Actions** tab on GitHub if deploy fails.

### Deploy not updating?

| Problem | Fix |
|--------|-----|
| Pushed but nothing happens | Connect repo on Vercel (or Netlify/Railway), not only GitHub |
| Build fails on Vercel | Open failed deployment → **Build Logs**; add missing env vars |
| Site loads but checkout/admin broken | Set production env vars on the host (not only `.env.local`) |
| Wrong folder | Root Directory must be `.` if this app is the whole repo |
