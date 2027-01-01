"use client";

import { LANGUAGES } from "@/lib/i18n/languages";
import { useLanguage } from "@/components/LanguageProvider";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, setLang, t } = useLanguage();

  return (
    <label className={compact ? "block" : "inline-flex items-center"}>
      <span className="sr-only">{t("language")}</span>
      <select
        aria-label={t("language")}
        value={lang}
        onChange={(event) => setLang(event.target.value as typeof lang)}
        className={
          compact
            ? "w-full rounded-2xl border border-white/30 bg-white/15 px-3 py-2 text-sm font-medium text-white"
            : "h-11 max-w-[5.8rem] rounded-full border border-[var(--sj-border)] bg-white px-2 text-sm font-medium text-[var(--sj-text)] sm:h-auto sm:max-w-[9.5rem] sm:px-3 sm:py-2"
        }
      >
        {LANGUAGES.map((language) => (
          <option key={language.code} value={language.code} className="text-[var(--sj-text)]">
            {language.nativeName}
          </option>
        ))}
      </select>
    </label>
  );
}
