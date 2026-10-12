/**
 * Verifies Stripe Checkout metadata (session + payment_intent_data payload).
 * No real charge — creates then expires an open session.
 * Run: node --env-file=.env.local scripts/test-stripe-metadata.mjs
 */
import Stripe from "stripe";

const secret = process.env.STRIPE_SECRET_KEY;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

if (!secret) {
  console.error("FAIL: STRIPE_SECRET_KEY is not set in .env.local");
  process.exit(1);
}

const stripe = new Stripe(secret);

const stripeMetadata = {
  site_name: "Buddy House",
  restaurant:
    process.env.STRIPE_SITE_LABEL || "Buddy House Chinese Restaurant",
  source: "buddyhouse-online-order",
  order_id: "test-order-id-0001",
  order_number: "BH-TEST-META-0001",
  customer_name: "Metadata Test",
  customer_phone: "+16045550100",
};

const orderNumber = stripeMetadata.order_number;

console.log("Creating test Checkout Session (no payment will be taken)...");

const session = await stripe.checkout.sessions.create({
  mode: "payment",
  customer_email: "test-metadata@example.com",
  client_reference_id: orderNumber,
  line_items: [
    {
      quantity: 1,
      price_data: {
        currency: "cad",
        unit_amount: 100,
        product_data: { name: "Metadata test item" },
      },
    },
  ],
  metadata: stripeMetadata,
  payment_intent_data: {
    metadata: stripeMetadata,
    description: `Buddy House — Order ${orderNumber}`,
  },
  success_url: `${siteUrl}/order/success?session_id={CHECKOUT_SESSION_ID}`,
  cancel_url: `${siteUrl}/order/cancelled`,
});

const retrieved = await stripe.checkout.sessions.retrieve(session.id);
const sessionMeta = retrieved.metadata || {};

const requiredKeys = [
  "site_name",
  "restaurant",
  "source",
  "order_id",
  "order_number",
  "customer_name",
  "customer_phone",
];

let failed = false;

console.log("\n--- Checkout Session (Dashboard: Payments / Checkout sessions) ---");
console.log("id:", retrieved.id);
console.log("client_reference_id:", retrieved.client_reference_id);
console.log(
  "payment_intent (before pay):",
  retrieved.payment_intent ?? "null until customer pays — expected"
);

for (const key of requiredKeys) {
  const value = sessionMeta[key];
  const ok = value === stripeMetadata[key];
  console.log(`  metadata.${key}: ${ok ? "✓" : "✗"} ${value ?? "(missing)"}`);
  if (!ok) failed = true;
}

if (sessionMeta.site_name !== "Buddy House") {
  failed = true;
}

if (retrieved.client_reference_id !== orderNumber) {
  console.error("FAIL: client_reference_id mismatch");
  failed = true;
}

try {
  await stripe.checkout.sessions.expire(session.id);
  console.log("\nTest session expired (not payable).");
} catch {
  console.log("\nNote: session already expired.");
}

console.log(
  "\nNote: payment_intent_data (same metadata + description) is attached at create;"
);
console.log(
  "Stripe copies it to the Payment when the customer completes checkout."
);

if (failed) {
  console.error("\nRESULT: FAILED");
  process.exit(1);
}

console.log("\nRESULT: PASSED — session metadata is correct for Buddy House.");
if (secret.startsWith("sk_live_")) {
  console.log("You used LIVE keys; only a short-lived test session was created.");
}
