import type { Metadata } from "next";
import { OrdersGate } from "@/components/OrdersGate";

export const metadata: Metadata = {
  title: "My registrations",
  description: "Review Bajaj FASTag registrations for your Shreeji FASTag Service account.",
};

export default function OrdersPage() {
  return (
    <main className="sj-page">
      <OrdersGate />
    </main>
  );
}
