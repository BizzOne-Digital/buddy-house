import { connectDB } from "@/lib/mongodb";
import { Order } from "@/models/Order";

export async function markOrderPaid(
  orderId: string,
  stripeSessionId?: string
) {
  await connectDB();
  const update: Record<string, unknown> = {
    status: "paid",
    paidAt: new Date(),
  };
  if (stripeSessionId) {
    update.stripeSessionId = stripeSessionId;
  }

  const order = await Order.findByIdAndUpdate(
    orderId,
    { $set: update },
    { new: true }
  );

  return order;
}
