import type { Metadata } from "next";
import { OrdersGate } from "@/components/OrdersGate";

export const metadata: Metadata = {
  title: "Track order",
  description: "Track a Bajaj FASTag order with the order code and mobile number.",
};

export default function OrdersPage() {
  return (
    <main className="sj-page">
      <OrdersGate />
    </main>
  );
}
