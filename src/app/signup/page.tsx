import type { Metadata } from "next";
import { SignupIntro } from "@/components/SignupIntro";

export const metadata: Metadata = {
  title: "Create order",
  description: "Place a Bajaj FASTag order without creating a customer ID.",
};

export default function SignupPage() {
  return <SignupIntro />;
}
