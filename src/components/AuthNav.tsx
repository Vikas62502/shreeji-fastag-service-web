"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type SessionUser = {
  id: number;
  name?: string;
  role?: string;
};

export function AuthNav({ stacked = false }: { stacked?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<SessionUser | null>(null);
  const wrap = stacked
    ? "flex flex-col gap-2"
    : "flex flex-wrap items-center gap-2";
  const item = stacked
    ? "rounded-2xl bg-white/10 px-3 py-2 text-sm font-medium text-white"
    : "rounded-full px-3 py-2 text-sm font-medium text-[var(--sj-muted)] hover:bg-[var(--sj-alt)] hover:text-[var(--sj-text)]";
  const primary = stacked
    ? "rounded-2xl bg-white px-3 py-2 text-center text-sm font-medium text-[var(--sj-primary)]"
    : "rounded-full bg-gradient-to-r from-[#3B2F7E] to-[#14B8A6] px-3 py-2 text-sm font-medium text-white";

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) {
          setUser(null);
          return;
        }
        const data = (await response.json()) as { user: SessionUser | null };
        setUser(data.user);
      })
      .catch(() => setUser(null));
  }, [pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setUser(null);
    router.push("/login");
    router.refresh();
  }

  if (!user) {
    return (
      <div className={wrap}>
        <Link href="/bajaj/registration" className={item}>
          Register tag
        </Link>
        <Link href="/signup" className={item}>
          Create account
        </Link>
        <Link href="/login" className={primary}>
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className={wrap}>
      <Link href="/bajaj/registration" className={item}>
        Register tag
      </Link>
      <Link href="/orders" className={item}>
        My registrations
      </Link>
      {user.role === "master" ? (
        <Link href="/wallet" className={item}>
          Wallet
        </Link>
      ) : null}
      <button type="button" onClick={logout} className={primary}>
        Sign out
      </button>
    </div>
  );
}
