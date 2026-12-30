"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AuthNav } from "@/components/AuthNav";
import { company } from "@/lib/company";
import { shreejiMaster } from "@/lib/master";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/bajaj/registration", label: "Register tag" },
  { href: "/tag-status", label: "Tag status" },
  { href: "/orders", label: "My registrations" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--sj-border)] bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)}>
          <Image
            src="/shreeji-mark.png"
            alt=""
            width={56}
            height={56}
            className="h-12 w-12 rounded-2xl object-contain sm:h-14 sm:w-14"
            priority
          />
          <span className="min-w-0">
            <span className="block text-[13px] font-bold leading-tight tracking-tight text-[var(--sj-text)] sm:text-base">
              {company.brandName}
            </span>
            <span className="mt-0.5 hidden text-xs text-[var(--sj-muted)] sm:block">
              Bajaj FASTag · Master {shreejiMaster.code}
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-2 lg:flex">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3 py-2 text-sm font-medium ${
                  active
                    ? "bg-gradient-to-r from-[#3B2F7E] to-[#14B8A6] text-white"
                    : "text-[var(--sj-muted)] hover:bg-[var(--sj-alt)] hover:text-[var(--sj-text)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <AuthNav />
        </nav>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--sj-border)] text-[var(--sj-icon)] lg:hidden"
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
            <p className="text-xs text-white/80">Create an ID, register a Bajaj tag, and check status.</p>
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
            <div className="rounded-2xl bg-white/15 px-4 py-3" onClick={() => setOpen(false)}>
              <AuthNav stacked />
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
