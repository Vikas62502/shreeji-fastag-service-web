import { NextResponse } from "next/server";
import { listMasterFastagOrders } from "@/lib/place-fastag-order";
import { getAppSession } from "@/lib/session";

export async function GET() {
  const session = await getAppSession();
  if (!session || session.kind !== "master") {
    return NextResponse.json(
      { message: "Sign in with the Shreeji master account to view FASTag orders." },
      { status: 401 },
    );
  }

  try {
    const orders = await listMasterFastagOrders();
    return NextResponse.json({ orders });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Could not load Bajaj FASTag orders.",
      },
      { status: 502 },
    );
  }
}
