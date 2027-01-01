import type { Metadata } from "next";
import { LoginIntro } from "@/components/LoginIntro";

export const metadata: Metadata = {
  title: "Shreeji agent login",
  description: "Sign in as a Shreeji agent to register a Bajaj FASTag.",
};

export default function LoginPage() {
  return <LoginIntro />;
}
