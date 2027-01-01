"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { company } from "@/lib/company";

export function Footer() {
  const { t } = useLanguage();

  function contactValue(value: string | null, labelKey: "privacyEmail" | "phone" | "address") {
    return value?.trim() ? value : t("pendingContact", { label: t(labelKey) });
  }

  return (
    <footer className="mt-auto bg-gradient-to-br from-[#241552] via-[#3B2F7E] to-[#146B80] text-white">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <Image
              src="/shreeji-mark.png"
              alt=""
              width={52}
              height={52}
              className="h-12 w-12 rounded-2xl bg-white object-contain p-1"
            />
            <p className="text-lg font-semibold">{company.brandName}</p>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-6 text-white/80">{t("footerLead")}</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide">{t("legal")}</h2>
          <ul className="mt-3 space-y-2 text-sm text-white/85">
            <li>
              <Link href="/privacy-policy" className="hover:text-white">
                {t("privacyPolicy")}
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-white">
                {t("terms")}
              </Link>
            </li>
            <li>
              <Link href="/agent" className="hover:text-white">
                {t("staffSignIn")}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide">{t("contact")}</h2>
          <ul className="mt-3 space-y-2 text-sm text-white/85">
            <li>{contactValue(company.privacyEmail, "privacyEmail")}</li>
            <li>{contactValue(company.phone, "phone")}</li>
            <li>{contactValue(company.address, "address")}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <p className="mx-auto max-w-6xl px-4 py-4 text-sm text-white/70 sm:px-6">
          © {company.lastUpdatedIso.slice(0, 4)} {company.brandName}. {t("rightsReserved")}
        </p>
      </div>
    </footer>
  );
}
