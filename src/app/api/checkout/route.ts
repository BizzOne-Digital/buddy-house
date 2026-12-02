import { NextResponse } from "next/server";
import Stripe from "stripe";
import { connectDB } from "@/lib/mongodb";
import { markOrderPaid } from "@/lib/mark-order-paid";
import { generateOrderNumber } from "@/lib/orders";
import { calculateOrderTotals, TAX_RATE } from "@/lib/pricing";
import { Order } from "@/models/Order";

const stripeSecret = process.env.STRIPE_SECRET_KEY;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const COMMISSION_RATE = 0.2;
const STRIPE_SITE_NAME =
  process.env.STRIPE_SITE_LABEL || "Buddy House Chinese Restaurant";

function buildStripeMetadata(params: {
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
}) {
  return {
    site_name: "Buddy House",
    restaurant: STRIPE_SITE_NAME,
    source: "buddyhouse-online-order",
    order_id: params.orderId,
    order_number: params.orderNumber,
    customer_name: params.customerName,
    customer_phone: params.customerPhone,
  };
}

interface CheckoutBody {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  pickupNotes?: string;
  items: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
  }[];
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CheckoutBody;

    if (!body.items?.length) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    if (!body.customerName || !body.customerEmail || !body.customerPhone) {
      return NextResponse.json(
        { error: "Name, email, and phone are required" },
        { status: 400 }
      );
    }

    const totals = calculateOrderTotals(body.items);

    await connectDB();

    const orderNumber = generateOrderNumber();
    const order = await Order.create({
      orderNumber,
      customerName: body.customerName,
      customerEmail: body.customerEmail,
      customerPhone: body.customerPhone,
      pickupNotes: body.pickupNotes || "",
      items: body.items,
      subtotal: totals.subtotal,
      taxRate: TAX_RATE,
      taxAmount: totals.taxAmount,
      total: totals.total,
      status: "pending",
    });

    if (!stripeSecret) {
      await markOrderPaid(order._id.toString());
      return NextResponse.json({
        demoMode: true,
        orderNumber,
        redirectUrl: `${siteUrl}/order/success?orderNumber=${encodeURIComponent(orderNumber)}&demo=1`,
      });
    }

    const connectedAccountId = process.env.STRIPE_CONNECTED_ACCOUNT_ID;
    if (!connectedAccountId) {
      console.error("STRIPE_CONNECTED_ACCOUNT_ID is not set");
      return NextResponse.json(
        { error: "Payments are not configured" },
        { status: 500 }
      );
    }

    const stripe = new Stripe(stripeSecret);

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
      body.items.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: "cad",
          unit_amount: Math.round(item.price * 100),
          product_data: { name: item.name },
        },
      }));

    if (totals.taxCents > 0) {
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: "cad",
          unit_amount: totals.taxCents,
          product_data: {
            name: `Tax (${Math.round(TAX_RATE * 100)}%)`,
          },
        },
      });
    }

    const orderId = order._id.toString();
    const stripeMetadata = buildStripeMetadata({
      orderId,
      orderNumber,
      customerName: body.customerName,
      customerPhone: body.customerPhone,
    });

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: body.customerEmail,
      phone_number_collection: { enabled: false },
      client_reference_id: orderNumber,
      line_items: lineItems,
      metadata: stripeMetadata,
      payment_intent_data: {
        metadata: stripeMetadata,
        description: `Buddy House — Order ${orderNumber}`,
        // Destination charge: funds go to the connected account,
        // platform keeps the 20% commission.
        application_fee_amount: Math.round(
          totals.totalCents * COMMISSION_RATE
        ),
        transfer_data: { destination: connectedAccountId },
      },
      success_url: `${siteUrl}/order/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/order/cancelled`,
    });

    await Order.findByIdAndUpdate(order._id, {
      stripeSessionId: session.id,
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "Could not start Stripe checkout" },
        { status: 500 }
      );
    }

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
  }
}
