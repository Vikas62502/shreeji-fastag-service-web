"use client";

import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { loginPath } from "@/lib/auth-redirect";
import { isShreejiMaster } from "@/lib/master";

export function RequireMaster({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) {
          router.replace(loginPath(pathname));
          return;
        }
        const data = (await response.json()) as {
          user: { id?: number; role?: string } | null;
        };
        if (data.user?.role === "customer") {
          router.replace("/bajaj/registration");
          return;
        }
        if (!isShreejiMaster(data.user)) {
          router.replace(loginPath(pathname));
          return;
        }
        setReady(true);
      })
      .catch(() => router.replace(loginPath(pathname)));
  }, [pathname, router]);

  if (!ready) {
    return (
      <p className="px-4 py-12 text-sm text-[var(--sj-muted)]">Checking your session...</p>
    );
  }

  return <>{children}</>;
}
