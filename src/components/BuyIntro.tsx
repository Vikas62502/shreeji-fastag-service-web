"use client";

import { DirectOrderForm } from "@/components/DirectOrderForm";
import { useLanguage } from "@/components/LanguageProvider";

export function BuyIntro() {
  const { t } = useLanguage();
  return (
    <main className="sj-page max-w-3xl">
      <h1 className="sj-h1">{t("buyTitle")}</h1>
      <p className="sj-lead">{t("buyLead")}</p>
      <div className="mt-8">
        <DirectOrderForm />
      </div>
    </main>
  );
}
