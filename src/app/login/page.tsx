import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/LoginForm";
import { company } from "@/lib/company";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Shreeji FASTag Service to register a Bajaj FASTag.",
};

export default function LoginPage() {
  return (
    <main className="sj-page max-w-xl">
      <h1 className="sj-h1">Sign in to {company.brandName}</h1>
      <p className="sj-lead">
        Sign in with the email or mobile number used to create your customer ID.
        Privacy Policy and Terms consent is required. New customer?{" "}
        <Link href="/signup" className="sj-link underline">
          Create an account
        </Link>
        .
      </p>
      <div className="mt-8">
        <Suspense fallback={<p className="text-sm text-[var(--sj-muted)]">Loading sign in...</p>}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
