"use client";

import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { loginPath } from "@/lib/auth-redirect";
import { isStaffRole } from "@/lib/master";

export function RequireCustomer({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) {
          router.replace(loginPath(pathname || "/orders"));
          return;
        }
        const data = (await response.json()) as { user: { role?: string } | null };
        if (isStaffRole(data.user?.role)) {
          router.replace("/orders");
          return;
        }
        if (data.user?.role !== "customer") {
          router.replace(loginPath(pathname || "/orders"));
          return;
        }
        setReady(true);
      })
      .catch(() => router.replace(loginPath(pathname || "/orders")));
  }, [pathname, router]);

  if (!ready) {
    return <p className="px-4 py-12 text-sm text-[var(--sj-muted)]">Checking your account...</p>;
  }

  return <>{children}</>;
}
