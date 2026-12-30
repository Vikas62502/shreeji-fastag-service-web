"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { homePathForRole } from "@/lib/auth-redirect";

type FieldErrors = {
  name?: string;
  email?: string;
  mobile?: string;
  password?: string;
  confirmPassword?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  consent?: string;
};

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

const fieldClass = "sj-input mt-2";

export function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) {
          setCheckingSession(false);
          return;
        }
        const data = (await response.json()) as { user?: { role?: string } };
        router.replace(homePathForRole(data.user?.role));
      })
      .catch(() => setCheckingSession(false));
  }, [router]);

  function validate(): FieldErrors {
    const nextErrors: FieldErrors = {};
    if (!name.trim()) nextErrors.name = "Full name is required.";
    if (!email.trim()) nextErrors.email = "Email address is required.";
    else if (!validateEmail(email.trim())) nextErrors.email = "Enter a valid email address.";
    if (!/^\d{10}$/.test(mobile.replace(/\D/g, ""))) {
      nextErrors.mobile = "Enter a valid 10-digit mobile number.";
    }
    if (!password) nextErrors.password = "Password is required.";
    else if (password.length < 8) nextErrors.password = "Password must be at least 8 characters.";
    if (!confirmPassword) nextErrors.confirmPassword = "Confirm your password.";
    else if (confirmPassword !== password) nextErrors.confirmPassword = "Passwords do not match.";
    if (!address.trim()) nextErrors.address = "Address is required.";
    if (!city.trim()) nextErrors.city = "City is required.";
    if (!state.trim()) nextErrors.state = "State is required.";
    if (!/^\d{6}$/.test(pincode.trim())) nextErrors.pincode = "Enter a valid 6-digit pincode.";
    if (!consent) {
      nextErrors.consent =
        "You must agree to the Privacy Policy and Terms & Conditions before creating an account.";
    }
    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          mobile: mobile.replace(/\D/g, ""),
          password,
          confirmPassword,
          address: address.trim(),
          city: city.trim(),
          state: state.trim(),
          pincode: pincode.trim(),
          consent,
        }),
      });
      const data = (await response.json()) as { message?: string };
      if (!response.ok) {
        setFormError(data.message || "Could not create the account.");
        return;
      }
      router.push("/bajaj/registration");
      router.refresh();
    } catch {
      setFormError("Could not reach the server. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (checkingSession) {
    return <p className="text-sm text-[var(--sj-muted)]">Checking your session...</p>;
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="sj-card space-y-5 p-5 sm:p-6"
    >
      <div>
        <label htmlFor="name" className="sj-label">
          Full name
        </label>
        <input id="name" value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} />
        {errors.name ? <p className="mt-2 text-sm text-[var(--sj-error)]">{errors.name}</p> : null}
      </div>
      <div>
        <label htmlFor="email" className="sj-label">
          Email address
        </label>
        <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={fieldClass} />
        {errors.email ? <p className="mt-2 text-sm text-[var(--sj-error)]">{errors.email}</p> : null}
      </div>
      <div>
        <label htmlFor="mobile" className="sj-label">
          Mobile number
        </label>
        <input id="mobile" inputMode="numeric" value={mobile} onChange={(e) => setMobile(e.target.value)} className={fieldClass} />
        {errors.mobile ? <p className="mt-2 text-sm text-[var(--sj-error)]">{errors.mobile}</p> : null}
      </div>
      <div>
        <label htmlFor="password" className="sj-label">
          Password
        </label>
        <input id="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={fieldClass} />
        {errors.password ? <p className="mt-2 text-sm text-[var(--sj-error)]">{errors.password}</p> : null}
      </div>
      <div>
        <label htmlFor="confirmPassword" className="sj-label">
          Confirm password
        </label>
        <input id="confirmPassword" type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={fieldClass} />
        {errors.confirmPassword ? <p className="mt-2 text-sm text-[var(--sj-error)]">{errors.confirmPassword}</p> : null}
      </div>
      <div>
        <label htmlFor="address" className="sj-label">
          Address
        </label>
        <textarea id="address" value={address} onChange={(e) => setAddress(e.target.value)} className={fieldClass} rows={3} />
        {errors.address ? <p className="mt-2 text-sm text-[var(--sj-error)]">{errors.address}</p> : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="city" className="sj-label">City</label>
          <input id="city" value={city} onChange={(e) => setCity(e.target.value)} className={fieldClass} />
          {errors.city ? <p className="mt-2 text-sm text-[var(--sj-error)]">{errors.city}</p> : null}
        </div>
        <div>
          <label htmlFor="state" className="sj-label">State</label>
          <input id="state" value={state} onChange={(e) => setState(e.target.value)} className={fieldClass} />
          {errors.state ? <p className="mt-2 text-sm text-[var(--sj-error)]">{errors.state}</p> : null}
        </div>
        <div>
          <label htmlFor="pincode" className="sj-label">Pincode</label>
          <input id="pincode" inputMode="numeric" value={pincode} onChange={(e) => setPincode(e.target.value)} className={fieldClass} />
          {errors.pincode ? <p className="mt-2 text-sm text-[var(--sj-error)]">{errors.pincode}</p> : null}
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--sj-border)] bg-[var(--sj-alt)] p-4">
        <div className="flex items-start gap-3">
          <input
            id="consent"
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            aria-labelledby="consent-label"
            className="mt-1 h-4 w-4 rounded border-[var(--sj-border)]"
            required
          />
          <p id="consent-label" className="text-sm leading-6 text-[var(--sj-text)]">
            I have read and agree to the{" "}
            <Link href="/privacy-policy" className="sj-link underline">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link href="/terms" className="sj-link underline">
              Terms & Conditions
            </Link>
            .
          </p>
        </div>
        {errors.consent ? <p className="mt-2 text-sm text-[var(--sj-error)]">{errors.consent}</p> : null}
      </div>

      {formError ? (
        <p className="sj-alert-error">{formError}</p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="sj-btn w-full"
      >
        {submitting ? "Creating account..." : "Create account"}
      </button>
    </form>
  );
}
