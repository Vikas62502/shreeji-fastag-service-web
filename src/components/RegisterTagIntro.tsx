"use client";

import { BajajRegistrationWizard } from "@/components/bajaj/BajajRegistrationWizard";
import { useLanguage } from "@/components/LanguageProvider";
import { RequireMaster } from "@/components/RequireMaster";

export function RegisterTagIntro() {
  const { t } = useLanguage();
  return (
    <main className="sj-page">
      <h1 className="sj-h1">{t("registerTagTitle")}</h1>
      <p className="sj-lead">{t("registerTagLead")}</p>
      <div className="mt-5 sm:mt-8">
        <RequireMaster>
          <BajajRegistrationWizard />
        </RequireMaster>
      </div>
    </main>
  );
}
