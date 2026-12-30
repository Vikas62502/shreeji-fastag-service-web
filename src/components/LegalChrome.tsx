"use client";

import { useLanguage } from "@/components/LanguageProvider";

export function LegalTitle({ kind }: { kind: "privacy" | "terms" }) {
  const { t } = useLanguage();
  return <h1 className="sj-h1 mt-2">{kind === "privacy" ? t("privacyPolicy") : t("terms")}</h1>;
}

export function LegalUpdated({ iso, label }: { iso: string; label: string }) {
  const { t } = useLanguage();
  return (
    <p className="mt-3 text-sm text-[var(--sj-muted)]">
      {t("lastUpdated")}: <time dateTime={iso}>{label}</time>
    </p>
  );
}

export function LegalEnglishNote() {
  const { t, lang } = useLanguage();
  if (lang === "en") return null;
  return <p className="mt-4 text-sm text-[var(--sj-muted)]">{t("legalEnglishNote")}</p>;
}

export function LegalTocHeading({ id }: { id: string }) {
  const { t } = useLanguage();
  return (
    <h2 id={id} className="sj-h2">
      {t("tableOfContents")}
    </h2>
  );
}
