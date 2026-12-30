import type { Metadata } from "next";
import { LoginIntro } from "@/components/LoginIntro";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Staff sign in for Shreeji FASTag Service orders, wallet, and registrations.",
};

export default function LoginPage() {
  return <LoginIntro />;
}
