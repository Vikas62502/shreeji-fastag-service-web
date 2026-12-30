import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Create order",
  description: "Place a Bajaj FASTag order without creating a customer ID.",
};

export default function SignupPage() {
  return (
    <main className="sj-page max-w-xl">
      <h1 className="sj-h1">Create a Bajaj FASTag order</h1>
      <p className="sj-lead">
        A customer ID is not required.{" "}
        <Link href="/buy" className="sj-link underline">
          Create an order
        </Link>
        .
      </p>
    </main>
  );
}
