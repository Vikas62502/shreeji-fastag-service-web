"use client";

import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { loginPath } from "@/lib/auth-redirect";
import { isStaffRole } from "@/lib/master";

export function RequireOrderUser({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) {
          router.replace(loginPath(pathname || "/bajaj/registration"));
          return;
        }
        const data = (await response.json()) as { user: { role?: string } | null };
        if (data.user?.role !== "customer" && !isStaffRole(data.user?.role)) {
          router.replace(loginPath(pathname || "/bajaj/registration"));
          return;
        }
        setReady(true);
      })
      .catch(() => router.replace(loginPath(pathname || "/bajaj/registration")));
  }, [pathname, router]);

  if (!ready) {
    return <p className="px-4 py-12 text-sm text-[var(--sj-muted)]">Checking your account...</p>;
  }

  return <>{children}</>;
}
