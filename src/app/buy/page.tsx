import type { Metadata } from "next";
import { BuyIntro } from "@/components/BuyIntro";

export const metadata: Metadata = {
  title: "Create order",
  description: "Place a Bajaj FASTag order with customer, car, and delivery details. No customer ID is required.",
};

export default function BuyPage() {
  return <BuyIntro />;
}
