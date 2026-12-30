import { NextResponse } from "next/server";
import {
  createDirectOrder,
  listBuyOrders,
  publicOrder,
} from "@/lib/customers";
import { orderAmount } from "@/lib/shop";
import { getAppSession } from "@/lib/session";

const PAN_PATTERN = /^[A-Z]{5}\d{4}[A-Z]$/;
const MOBILE_PATTERN = /^[6-9]\d{9}$/;

type PhotoInput = { dataBase64?: string; mimeType?: string } | null;

function photoFromInput(photo: PhotoInput): { bytes: Buffer; extension: string } | null {
  if (!photo?.dataBase64 || !photo.mimeType?.startsWith("image/")) return null;
  const extension = photo.mimeType.includes("png")
    ? "png"
    : photo.mimeType.includes("webp")
      ? "webp"
      : "jpg";
  const bytes = Buffer.from(photo.dataBase64, "base64");
  if (bytes.length === 0 || bytes.length > 8 * 1024 * 1024) {
    throw new Error("Upload a number-plate photo smaller than 8 MB.");
  }
  return { bytes, extension };
}

export async function GET() {
  const session = await getAppSession();
  if (!session || session.kind !== "master") {
    return NextResponse.json({ message: "Sign in as the master account to view orders." }, { status: 401 });
  }
  const orders = await listBuyOrders();
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    customerName?: string;
    mobile?: string;
    dob?: string;
    pan?: string;
    vehicleNumber?: string;
    vehicleType?: string;
    address?: string;
    pincode?: string;
    barcode?: string;
    addHolder?: boolean;
    deliveryOption?: string;
    locationCode?: string;
    latitude?: string;
    longitude?: string;
    paymentRef?: string;
    consent?: boolean;
    carPhoto?: PhotoInput;
  };

  if (!body.consent) {
    return NextResponse.json(
      {
        message:
          "You must agree to the Privacy Policy and Terms & Conditions before placing a FASTag order.",
      },
      { status: 400 },
    );
  }

  const customerName = body.customerName?.trim() || "";
  const mobile = body.mobile?.replace(/\D/g, "") || "";
  const dob = body.dob?.trim() || "";
  const pan = body.pan?.trim().toUpperCase() || "";
  const vehicleNumber = body.vehicleNumber?.trim().toUpperCase() || "";
  const vehicleType = body.vehicleType === "commercial" ? "commercial" : "private";
  const deliveryOption = body.deliveryOption === "takeaway" ? "takeaway" : "delivery";
  const address = body.address?.trim() || "";
  const pincode = body.pincode?.trim() || "";
  const barcode = body.barcode?.trim() || "";
  const addHolder = Boolean(body.addHolder);
  const paymentRef = body.paymentRef?.trim() || "";

  if (customerName.length < 2) {
    return NextResponse.json({ message: "Enter the customer name." }, { status: 400 });
  }
  if (!MOBILE_PATTERN.test(mobile)) {
    return NextResponse.json({ message: "Enter a valid 10-digit mobile number." }, { status: 400 });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
    return NextResponse.json({ message: "Select the date of birth." }, { status: 400 });
  }
  if (!PAN_PATTERN.test(pan)) {
    return NextResponse.json({ message: "Enter a valid PAN number." }, { status: 400 });
  }
  if (vehicleNumber.replace(/[\s-]/g, "").length < 6) {
    return NextResponse.json({ message: "Enter the car number." }, { status: 400 });
  }
  if (deliveryOption === "delivery") {
    if (address.length < 5) {
      return NextResponse.json({ message: "Enter the delivery address." }, { status: 400 });
    }
    if (!/^\d{6}$/.test(pincode)) {
      return NextResponse.json({ message: "Enter a 6-digit pincode." }, { status: 400 });
    }
  } else if (pincode && !/^\d{6}$/.test(pincode)) {
    return NextResponse.json({ message: "Enter a 6-digit pincode." }, { status: 400 });
  }

  try {
    const order = await createDirectOrder({
      name: customerName,
      mobile,
      dob,
      pan,
      vehicleNumber,
      vehicleType,
      address,
      pincode,
      barcode,
      holderAdded: addHolder,
      deliveryOption,
      locationCode: body.locationCode?.trim() || "",
      latitude: body.latitude?.trim() || "",
      longitude: body.longitude?.trim() || "",
      paymentRef,
      amount: orderAmount(addHolder),
      carPhoto: photoFromInput(body.carPhoto ?? null),
    });

    return NextResponse.json({
      message: "Bajaj FASTag order received.",
      order: publicOrder(order),
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Could not place the FASTag order.",
      },
      { status: 400 },
    );
  }
}
