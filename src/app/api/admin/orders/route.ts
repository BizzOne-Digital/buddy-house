import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/models/Order";

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const since = searchParams.get("since");
  const status = searchParams.get("status") || "paid";

  await connectDB();

  const filter: Record<string, unknown> = { status };

  if (since) {
    const sinceDate = new Date(since);
    if (!Number.isNaN(sinceDate.getTime())) {
      filter.paidAt = { $gt: sinceDate };
    }
  }

  const orders = await Order.find(filter)
    .sort({ paidAt: -1, createdAt: -1 })
    .limit(100)
    .lean();

  return NextResponse.json({ orders });
}
