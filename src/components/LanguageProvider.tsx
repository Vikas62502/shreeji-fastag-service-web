"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_LANG,
  LANG_STORAGE_KEY,
  detectLang,
  type Lang,
} from "@/lib/i18n/languages";
import { LANGUAGES } from "@/lib/i18n/languages";
import { translate, type MessageKey } from "@/lib/i18n/messages";

type LanguageContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: MessageKey, vars?: Record<string, string>) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(DEFAULT_LANG);

  useEffect(() => {
    const next = detectLang(
      window.localStorage.getItem(LANG_STORAGE_KEY),
      window.navigator.language || "",
    );
    setLangState(next);
    document.documentElement.lang = next;
    document.documentElement.dir = LANGUAGES.find((language) => language.code === next)?.dir ?? "ltr";
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang: (next) => {
        setLangState(next);
        window.localStorage.setItem(LANG_STORAGE_KEY, next);
        document.documentElement.lang = next;
        document.documentElement.dir = LANGUAGES.find((language) => language.code === next)?.dir ?? "ltr";
      },
      t: (key, vars) => translate(lang, key, vars),
    }),
    [lang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}
