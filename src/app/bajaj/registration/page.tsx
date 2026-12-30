import type { Metadata } from "next";
import { BajajRegistrationWizard } from "@/components/bajaj/BajajRegistrationWizard";
import { RequireAuth } from "@/components/RequireAuth";

export const metadata: Metadata = {
  title: "Bajaj FASTag Registration",
  description:
    "Register a Bajaj FASTag: customer OTP, wallet, RC and vehicle images, then tag registration.",
};

export default function BajajRegistrationPage() {
  return (
    <main className="sj-page">
      <h1 className="sj-h1">Bajaj FASTag Registration</h1>
      <p className="sj-lead">
        Sign in with your customer ID, verify OTP, upload RC and vehicle
        documents, and register the Bajaj FASTag on your vehicle.
      </p>
      <div className="mt-8">
        <RequireAuth>
          <BajajRegistrationWizard />
        </RequireAuth>
      </div>
    </main>
  );
}
