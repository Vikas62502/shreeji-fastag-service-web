"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthNav } from "@/components/AuthNav";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLanguage } from "@/components/LanguageProvider";
import { company } from "@/lib/company";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const navItems = [
    { href: "/", label: t("navHome") },
    { href: "/buy", label: t("navCreateOrder") },
    { href: "/orders", label: t("navTrackOrder") },
    { href: "/tag-status", label: t("navTagStatus") },
    { href: "/bajaj/registration", label: t("navRegisterTag") },
  ];

  const legalItems = [
    { href: "/privacy-policy", label: t("privacyPolicy") },
    { href: "/terms", label: t("terms") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--sj-border)] bg-white/95 pt-[env(safe-area-inset-top)] shadow-[0_8px_24px_rgba(45,27,105,0.04)] backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-2 px-3 sm:h-16 sm:gap-3 sm:px-6">
        <Link
          href="/"
          className="flex min-w-0 flex-1 items-center gap-2.5 lg:flex-none"
          onClick={() => setOpen(false)}
        >
          <Image
            src="/shreeji-mark.png"
            alt=""
            width={40}
            height={40}
            className="h-8 w-8 shrink-0 rounded-xl object-contain sm:h-10 sm:w-10"
            priority
          />
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-bold leading-tight tracking-tight text-[var(--sj-text)] sm:text-[15px]">
              {company.brandName}
            </span>
            <span className="mt-0.5 hidden text-xs text-[var(--sj-muted)] sm:block">
              Bajaj FASTag
            </span>
          </span>
        </Link>

        <nav
          aria-label={t("navPrimary")}
          className="ml-auto hidden items-center gap-1 lg:flex"
        >
          {navItems.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium ${
                  active
                    ? "bg-[var(--sj-alt)] text-[var(--sj-primary)]"
                    : "text-[var(--sj-muted)] hover:bg-[var(--sj-alt)] hover:text-[var(--sj-text)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <LanguageSwitcher />
          <AuthNav />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2 lg:hidden">
          <LanguageSwitcher />
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--sj-border)] text-[var(--sj-icon)]"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">{open ? t("closeMenu") : t("openMenu")}</span>
            <span aria-hidden="true" className="text-xl leading-none">
              {open ? "×" : "☰"}
            </span>
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-menu"
          className="max-h-[min(78vh,36rem)] overflow-y-auto border-t border-white/20 bg-gradient-to-br from-[#14B8A6] to-[#3B2F7E] px-4 py-4 text-white lg:hidden"
        >
          <div className="mb-4 rounded-2xl bg-gradient-to-r from-[#2D1B69] via-[#3B2F7E] to-[#0D9488] px-4 py-3">
            <p className="text-sm font-semibold">{company.brandName}</p>
            <p className="text-xs text-white/80">{t("mobileLead")}</p>
          </div>
          <nav aria-label={t("navMobile")} className="flex flex-col gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-2xl bg-white/15 px-4 py-3 text-sm font-medium"
              >
                {item.label}
              </Link>
            ))}
            {legalItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-2xl bg-white/10 px-4 py-3 text-sm font-medium text-white/90"
              >
                {item.label}
              </Link>
            ))}
            <div className="rounded-2xl bg-white/15 px-4 py-3">
              <LanguageSwitcher compact />
            </div>
            <div className="rounded-2xl bg-white/15 px-4 py-3" onClick={() => setOpen(false)}>
              <AuthNav stacked />
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
