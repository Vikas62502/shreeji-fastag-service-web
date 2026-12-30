import { NextResponse } from "next/server";
import { trackBuyOrder } from "@/lib/customers";

export async function POST(request: Request) {
  const body = (await request.json()) as { orderCode?: string; mobile?: string };
  const orderCode = body.orderCode?.trim() || "";
  const mobile = body.mobile?.replace(/\D/g, "") || "";

  if (orderCode.length < 4) {
    return NextResponse.json({ message: "Enter the order code." }, { status: 400 });
  }
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    return NextResponse.json({ message: "Enter a valid 10-digit mobile number." }, { status: 400 });
  }

  const order = await trackBuyOrder(orderCode, mobile);
  if (!order) {
    return NextResponse.json({ found: false });
  }

  return NextResponse.json({
    found: true,
    orderCode: order.orderCode || order.customerCode,
    vehicleNumber: order.vehicleNo || "",
    status: order.status,
    paymentStatus: order.paymentStatus,
    amount: order.amount,
    deliveryOption: order.deliveryOption || "delivery",
    createdAt: order.createdAt,
  });
}
