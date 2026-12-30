"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

export function SignupIntro() {
  const { t } = useLanguage();
  return (
    <main className="sj-page max-w-xl">
      <h1 className="sj-h1">{t("buyTitle")}</h1>
      <p className="sj-lead">
        {t("signupLead")}{" "}
        <Link href="/buy" className="sj-link underline">
          {t("createAnOrder")}
        </Link>
        .
      </p>
    </main>
  );
}
