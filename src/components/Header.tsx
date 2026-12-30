"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AuthNav } from "@/components/AuthNav";
import { company } from "@/lib/company";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/bajaj/registration", label: "Register tag" },
  { href: "/tag-status", label: "Tag status" },
  { href: "/orders", label: "My registrations" },
];

const legalItems = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--sj-border)] bg-white/95 shadow-[0_8px_24px_rgba(45,27,105,0.04)] backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex min-w-0 shrink-0 items-center gap-2.5"
          onClick={() => setOpen(false)}
        >
          <Image
            src="/shreeji-mark.png"
            alt=""
            width={40}
            height={40}
            className="h-10 w-10 rounded-xl object-contain"
            priority
          />
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-bold leading-tight tracking-tight text-[var(--sj-text)]">
              {company.brandName}
            </span>
            <span className="mt-0.5 hidden text-xs text-[var(--sj-muted)] sm:block">
              Bajaj FASTag
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary"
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

        <div className="hidden shrink-0 lg:block">
          <AuthNav />
        </div>

        <button
          type="button"
          className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--sj-border)] text-[var(--sj-icon)] lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <span aria-hidden="true" className="text-xl leading-none">
            {open ? "×" : "☰"}
          </span>
        </button>
      </div>

      {open ? (
        <div
          id="mobile-menu"
          className="border-t border-white/20 bg-gradient-to-br from-[#14B8A6] to-[#3B2F7E] px-4 py-4 text-white lg:hidden"
        >
          <div className="mb-4 rounded-2xl bg-gradient-to-r from-[#2D1B69] via-[#3B2F7E] to-[#0D9488] px-4 py-3">
            <p className="text-sm font-semibold">{company.brandName}</p>
            <p className="text-xs text-white/80">
              Create an ID, register a Bajaj tag, and check status.
            </p>
          </div>
          <nav aria-label="Mobile" className="flex flex-col gap-2">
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
            <div className="rounded-2xl bg-white/15 px-4 py-3" onClick={() => setOpen(false)}>
              <AuthNav stacked />
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
