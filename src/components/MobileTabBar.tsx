"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { isStaffRole } from "@/lib/master";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function TabIcon({ name }: { name: "home" | "order" | "track" | "agent" | "register" }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-5 w-5",
    "aria-hidden": true,
  };

  if (name === "home") {
    return (
      <svg {...common}>
        <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" />
      </svg>
    );
  }
  if (name === "order") {
    return (
      <svg {...common}>
        <path d="M12 5v14M5 12h14" />
      </svg>
    );
  }
  if (name === "track") {
    return (
      <svg {...common}>
        <circle cx="11" cy="11" r="6.5" />
        <path d="m16 16 4 4" />
      </svg>
    );
  }
  if (name === "register") {
    return (
      <svg {...common}>
        <rect x="4" y="6" width="16" height="12" rx="2" />
        <path d="M8 10h8M8 14h5" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5.5 19.2c1.4-3 4-4.5 6.5-4.5s5.1 1.5 6.5 4.5" />
    </svg>
  );
}

export function MobileTabBar() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [isMaster, setIsMaster] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) {
          setIsMaster(false);
          return;
        }
        const data = (await response.json()) as { user?: { role?: string } | null };
        setIsMaster(isStaffRole(data.user?.role));
      })
      .catch(() => setIsMaster(false));
  }, [pathname]);

  const items = [
    { href: "/", label: t("navHome"), icon: "home" as const },
    { href: "/buy", label: t("navCreateOrder"), icon: "order" as const },
    { href: "/orders", label: t("navTrackOrder"), icon: "track" as const },
    isMaster
      ? { href: "/bajaj/registration", label: t("navRegisterTag"), icon: "register" as const }
      : { href: "/agent", label: t("staffSignIn"), icon: "agent" as const },
  ];

  return (
    <nav aria-label={t("navMobile")} className="sj-tabbar lg:hidden">
      <ul className="mx-auto grid max-w-lg grid-cols-4 gap-1">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex min-h-[3.35rem] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-center text-[10px] font-semibold leading-3 ${
                  active
                    ? "bg-[var(--sj-alt)] text-[var(--sj-primary)]"
                    : "text-[var(--sj-muted)]"
                }`}
              >
                <TabIcon name={item.icon} />
                <span className="line-clamp-2 max-w-full">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
