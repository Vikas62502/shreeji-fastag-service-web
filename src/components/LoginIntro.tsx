"use client";

import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/LoginForm";
import { useLanguage } from "@/components/LanguageProvider";
import { company } from "@/lib/company";

export function LoginIntro() {
  const { t } = useLanguage();
  return (
    <main className="sj-page max-w-xl">
      <h1 className="sj-h1">{t("loginTitle", { brand: company.brandName })}</h1>
      <p className="sj-lead">
        {t("loginLeadPrefix")}{" "}
        <Link href="/buy" className="sj-link underline">
          {t("createAnOrder")}
        </Link>{" "}
        {t("loginLeadEnd")}
      </p>
      <div className="mt-8">
        <Suspense fallback={<p className="text-sm text-[var(--sj-muted)]">{t("loadingSignIn")}</p>}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
