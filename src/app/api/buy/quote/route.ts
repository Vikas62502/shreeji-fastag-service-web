import { NextResponse } from "next/server";
import { shop } from "@/lib/shop";

export async function GET() {
  return NextResponse.json({
    bank: "Bajaj",
    unitCost: shop.fastagPrice,
    holderPrice: shop.holderPrice,
    costAvailable: true,
  });
}
