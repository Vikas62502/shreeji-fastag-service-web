import type { Metadata } from "next";
import { DirectOrderForm } from "@/components/DirectOrderForm";

export const metadata: Metadata = {
  title: "Create order",
  description: "Place a Bajaj FASTag order with customer, car, and delivery details. No customer ID is required.",
};

export default function BuyPage() {
  return (
    <main className="sj-page max-w-3xl">
      <h1 className="sj-h1">Create a Bajaj FASTag order</h1>
      <p className="sj-lead">
        Fill in the order form and submit. You do not need to create a customer ID.
      </p>
      <div className="mt-8">
        <DirectOrderForm />
      </div>
    </main>
  );
}
