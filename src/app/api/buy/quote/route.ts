import { NextResponse } from "next/server";
import { isOrderVehicleClass } from "@/lib/fastag-order";
import { getBajajTagCost } from "@/lib/place-fastag-order";
import { getAppSession } from "@/lib/session";

export async function GET(request: Request) {
  const session = await getAppSession();
  if (!session) {
    return NextResponse.json({ message: "Sign in to create an order." }, { status: 401 });
  }

  const vehicleClass = new URL(request.url).searchParams.get("vehicleClass") || "";
  if (!isOrderVehicleClass(vehicleClass)) {
    return NextResponse.json({ message: "Select a vehicle class." }, { status: 400 });
  }

  const unitCost = await getBajajTagCost(vehicleClass);
  return NextResponse.json({
    bank: "Bajaj",
    vehicleClass,
    unitCost,
    costAvailable: unitCost !== null,
  });
}
