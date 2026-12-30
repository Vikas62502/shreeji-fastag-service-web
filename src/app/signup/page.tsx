import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "@/components/SignupForm";
import { company } from "@/lib/company";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a Shreeji FASTag Service customer account, add your address, and register a Bajaj FASTag.",
};

export default function SignupPage() {
  return (
    <main className="sj-page max-w-xl">
      <h1 className="sj-h1">Create your {company.brandName} account</h1>
      <p className="sj-lead">
        Anyone can create a customer ID, save an address, and register a Bajaj
        FASTag. Already have an account?{" "}
        <Link href="/login" className="sj-link underline">
          Sign in
        </Link>
        .
      </p>
      <div className="mt-8">
        <SignupForm />
      </div>
    </main>
  );
}
