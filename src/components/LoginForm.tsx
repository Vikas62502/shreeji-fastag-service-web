"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { homePathForRole, safeNextPath } from "@/lib/auth-redirect";

type FieldErrors = {
  email?: string;
  password?: string;
  consent?: string;
};

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, lang } = useLanguage();
  const nextPath = safeNextPath(searchParams.get("next"), "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    setErrors({});
    setFormError("");
  }, [lang]);

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) {
          setCheckingSession(false);
          return;
        }
        const data = (await response.json()) as { user?: { role?: string } };
        router.replace(nextPath || homePathForRole(data.user?.role));
      })
      .catch(() => setCheckingSession(false));
  }, [nextPath, router]);

  function validate(): FieldErrors {
    const nextErrors: FieldErrors = {};
    if (!email.trim()) {
      nextErrors.email = t("emailRequired");
    }
    if (!password) {
      nextErrors.password = t("passwordRequired");
    }
    if (!consent) {
      nextErrors.consent = t("consentRequired");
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
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim(),
          password,
          consent,
          agent: true,
        }),
      });
      const data = (await response.json()) as {
        message?: string;
        user?: { role?: string };
      };
      if (!response.ok) {
        setFormError(data.message || t("loginFailed"));
        return;
      }
      router.push(nextPath || homePathForRole(data.user?.role));
      router.refresh();
    } catch {
      setFormError(t("serverUnreachable"));
    } finally {
      setSubmitting(false);
    }
  }

  if (checkingSession) {
    return <p className="text-sm text-[var(--sj-muted)]">{t("checkingSession")}</p>;
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="sj-card space-y-3 p-4 sm:space-y-5 sm:p-6"
    >
      <div>
        <label htmlFor="email" className="sj-label">
          {t("emailOrMobile")}
        </label>
        <input
          id="email"
          name="email"
          type="text"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(errors.email)}
          className="sj-input mt-2"
        />
        {errors.email ? (
          <p className="mt-2 text-sm text-[var(--sj-error)]">{errors.email}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="password" className="sj-label">
          {t("password")}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-invalid={Boolean(errors.password)}
          className="sj-input mt-2"
        />
        {errors.password ? (
          <p className="mt-2 text-sm text-[var(--sj-error)]">{errors.password}</p>
        ) : null}
      </div>

      <div className="rounded-2xl border border-[var(--sj-border)] bg-[var(--sj-alt)] p-3 sm:p-4">
        <div className="flex items-start gap-3">
          <input
            id="consent"
            name="consent"
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            aria-labelledby="consent-label"
            aria-invalid={Boolean(errors.consent)}
            className="mt-1 h-5 w-5 rounded border-[var(--sj-border)] text-[var(--sj-accent-teal)]"
            required
          />
          <p id="consent-label" className="text-sm leading-6 text-[var(--sj-text)]">
            {t("agreePrefix")}{" "}
            <Link href="/privacy-policy" className="sj-link underline">
              {t("privacyPolicy")}
            </Link>{" "}
            {t("agreeAnd")}{" "}
            <Link href="/terms" className="sj-link underline">
              {t("terms")}
            </Link>
            .
          </p>
        </div>
        {errors.consent ? (
          <p className="mt-2 text-sm text-[var(--sj-error)]">{errors.consent}</p>
        ) : null}
      </div>

      {formError ? (
        <p className="sj-alert-error">{formError}</p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="sj-btn w-full"
      >
        {submitting ? t("signingIn") : t("signIn")}
      </button>
    </form>
  );
}
