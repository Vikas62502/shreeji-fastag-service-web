import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/LoginForm";
import { company } from "@/lib/company";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Staff sign in for Shreeji FASTag Service orders, wallet, and registrations.",
};

export default function LoginPage() {
  return (
    <main className="sj-page max-w-xl">
      <h1 className="sj-h1">Sign in to {company.brandName}</h1>
      <p className="sj-lead">
        Staff sign in for the master account. Customers can{" "}
        <Link href="/buy" className="sj-link underline">
          create an order
        </Link>{" "}
        without a customer ID. Privacy Policy and Terms consent is required.
      </p>
      <div className="mt-8">
        <Suspense fallback={<p className="text-sm text-[var(--sj-muted)]">Loading sign in...</p>}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
