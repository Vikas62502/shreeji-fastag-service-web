import { NextResponse } from "next/server";
import { createBuyOrder, listBuyOrders } from "@/lib/customers";
import { isOrderVehicleClass } from "@/lib/fastag-order";
import { getBajajTagCost, placeBajajTagOrder } from "@/lib/place-fastag-order";
import { shreejiMaster } from "@/lib/master";
import { getAppSession } from "@/lib/session";

export async function GET() {
  const session = await getAppSession();
  if (!session) {
    return NextResponse.json({ message: "Sign in to view orders." }, { status: 401 });
  }
  const orders =
    session.kind === "customer"
      ? await listBuyOrders({ customerId: session.user.id })
      : await listBuyOrders();
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const session = await getAppSession();
  if (!session) {
    return NextResponse.json(
      { message: "Create an account and sign in to create a Bajaj FASTag order." },
      { status: 401 },
    );
  }

  const body = (await request.json()) as {
    vehicleClass?: string;
    quantity?: number;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    mobile?: string;
    alternateMobile?: string;
    consent?: boolean;
  };

  if (!body.consent) {
    return NextResponse.json(
      {
        message:
          "You must agree to the Privacy Policy and Terms & Conditions before paying for a FASTag order.",
      },
      { status: 400 },
    );
  }

  const vehicleClass = body.vehicleClass?.trim() || "";
  const quantity = Number(body.quantity);
  const address =
    body.address?.trim() ||
    (session.kind === "customer" ? session.user.address : "");
  const city =
    body.city?.trim() || (session.kind === "customer" ? session.user.city : "");
  const state =
    body.state?.trim() || (session.kind === "customer" ? session.user.state : "");
  const pincode =
    body.pincode?.trim() ||
    (session.kind === "customer" ? session.user.pincode : "");
  const mobile =
    body.mobile?.replace(/\D/g, "") ||
    (session.kind === "customer"
      ? session.user.mobile
      : session.user.mobile_number || shreejiMaster.mobile);
  const alternateMobile = body.alternateMobile?.replace(/\D/g, "") || mobile;

  if (!isOrderVehicleClass(vehicleClass)) {
    return NextResponse.json({ message: "Select a vehicle class." }, { status: 400 });
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    return NextResponse.json({ message: "Enter a quantity of at least 1." }, { status: 400 });
  }
  if (!address || !state || !pincode || !mobile) {
    return NextResponse.json(
      { message: "Delivery address, state, pincode, and mobile number are required." },
      { status: 400 },
    );
  }
  if (!/^\d{10}$/.test(mobile) || !/^\d{10}$/.test(alternateMobile) || !/^\d{6}$/.test(pincode)) {
    return NextResponse.json(
      { message: "Enter a valid mobile number and pincode." },
      { status: 400 },
    );
  }

  const unitCost = (await getBajajTagCost(vehicleClass)) ?? 0;
  const amount = Number((unitCost * quantity).toFixed(2));
  const deliveryAddress = [address, city].filter(Boolean).join(", ");

  try {
    const placed = await placeBajajTagOrder({
      vehicleClass,
      quantity,
      deliveryAddress: {
        address: deliveryAddress,
        state,
        pincode,
        phone: mobile,
        alternateMobile,
      },
    });

    const paymentRef = placed.transactionId || `PAY-${Date.now()}`;
    const order = await createBuyOrder({
      customerId: session.kind === "customer" ? session.user.id : null,
      customerCode:
        session.kind === "customer" ? session.user.customerCode : shreejiMaster.code,
      name: session.user.name || shreejiMaster.name,
      mobile,
      vehicleClass,
      quantity,
      unitCost,
      amount,
      address: deliveryAddress,
      city,
      state,
      pincode,
      paymentRef,
      backendOrderId: placed.orderId,
    });

    return NextResponse.json({
      message: "Bajaj FASTag order paid and placed.",
      order,
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Could not place the Bajaj FASTag order.",
      },
      { status: 502 },
    );
  }
}
