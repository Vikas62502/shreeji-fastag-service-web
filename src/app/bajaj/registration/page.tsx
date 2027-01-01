import type { Metadata } from "next";
import { RegisterTagIntro } from "@/components/RegisterTagIntro";

export const metadata: Metadata = {
  title: "Register Bajaj FASTag",
  description:
    "Shreeji agent registration: customer OTP, wallet, RC and vehicle images, then Bajaj tag registration.",
};

export default function BajajRegistrationPage() {
  return <RegisterTagIntro />;
}
