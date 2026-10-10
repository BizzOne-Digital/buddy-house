import { NextResponse } from "next/server";
import Stripe from "stripe";
import { connectDB } from "@/lib/mongodb";
import { generateOrderNumber } from "@/lib/orders";
import { Order } from "@/models/Order";

const stripeSecret = process.env.STRIPE_SECRET_KEY;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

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

    const subtotal = body.items.reduce(
      (s, i) => s + i.price * i.quantity,
      0
    );

    await connectDB();

    const orderNumber = generateOrderNumber();
    const order = await Order.create({
      orderNumber,
      customerName: body.customerName,
      customerEmail: body.customerEmail,
      customerPhone: body.customerPhone,
      pickupNotes: body.pickupNotes || "",
      items: body.items,
      subtotal,
      status: "pending",
    });

    if (!stripeSecret) {
      await Order.findByIdAndUpdate(order._id, {
        status: "paid",
        paidAt: new Date(),
      });
      return NextResponse.json({
        demoMode: true,
        orderNumber,
        orderId: order._id.toString(),
      });
    }

    const stripe = new Stripe(stripeSecret);

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: body.customerEmail,
      line_items: body.items.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: "cad",
          unit_amount: Math.round(item.price * 100),
          product_data: { name: item.name },
        },
      })),
      metadata: {
        orderId: order._id.toString(),
        orderNumber,
      },
      success_url: `${siteUrl}/?order=success&orderNumber=${orderNumber}`,
      cancel_url: `${siteUrl}/?order=cancelled`,
    });

    await Order.findByIdAndUpdate(order._id, {
      stripeSessionId: session.id,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Checkout failed" },
      { status: 500 }
    );
  }
}
