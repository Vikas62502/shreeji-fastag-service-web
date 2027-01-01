"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "shreeji-install-dismissed";

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
  );
}

function isIos() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

export function InstallAppBanner() {
  const { t } = useLanguage();
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [iosHint, setIosHint] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isStandalone() || window.localStorage.getItem(DISMISS_KEY) === "1") {
      return;
    }

    if (isIos()) {
      setIosHint(true);
      setVisible(true);
      return;
    }

    function onPrompt(event: Event) {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
      setVisible(true);
    }

    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  function dismiss() {
    window.localStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
  }

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-[calc(5.6rem+env(safe-area-inset-bottom))] z-50 px-3 pb-2 lg:bottom-0 lg:px-4 lg:pb-4">
      <div className="mx-auto flex max-w-xl flex-col gap-3 rounded-2xl border border-[var(--sj-border)] bg-white p-4 shadow-[0_16px_40px_rgba(45,27,105,0.16)] sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[var(--sj-text)]">{t("installApp")}</p>
          <p className="mt-1 text-sm leading-6 text-[var(--sj-muted)]">
            {iosHint ? t("iosInstallHint") : t("installAppHint")}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          {deferred ? (
            <button type="button" className="sj-btn" onClick={install}>
              {t("installApp")}
            </button>
          ) : null}
          <button type="button" className="sj-btn-ghost" onClick={dismiss}>
            {t("installDismiss")}
          </button>
        </div>
      </div>
    </div>
  );
}
