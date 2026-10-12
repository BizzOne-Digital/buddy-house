import { NextResponse } from "next/server";
import Stripe from "stripe";
import { markOrderPaid } from "@/lib/mark-order-paid";
import { Order } from "@/models/Order";

export async function POST(request: Request) {
  const stripeSecret = process.env.STRIPE_SECRET_KEY;
  if (!stripeSecret) {
    return NextResponse.json(
      { error: "Stripe is not configured" },
      { status: 500 }
    );
  }

  const { sessionId } = (await request.json()) as { sessionId?: string };
  if (!sessionId) {
    return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
  }

  const stripe = new Stripe(stripeSecret);
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  const orderId =
    session.metadata?.order_id || session.metadata?.orderId;
  const orderNumber =
    session.metadata?.order_number || session.metadata?.orderNumber;

  if (!orderId) {
    return NextResponse.json({ error: "Invalid session" }, { status: 400 });
  }

  if (session.payment_status === "paid") {
    await markOrderPaid(orderId, session.id);
  }

  const order = await Order.findById(orderId).lean();

  return NextResponse.json({
    orderNumber: order?.orderNumber ?? orderNumber,
    status: order?.status ?? "pending",
    paymentStatus: session.payment_status,
    total: order?.total,
  });
}
