"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { OrdersList } from "@/components/OrdersList";
import { RequireOrderUser } from "@/components/RequireOrderUser";

export function OrdersGate() {
  const [role, setRole] = useState<string | null>(null);
  const [mobile, setMobile] = useState("");

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) return;
        const data = (await response.json()) as {
          user: { role?: string; mobile_number?: string } | null;
        };
        setRole(data.user?.role || null);
        setMobile(data.user?.mobile_number || "");
      })
      .catch(() => undefined);
  }, []);

  return (
    <RequireOrderUser>
      {!role ? (
        <p className="text-sm text-[var(--sj-muted)]">Loading registrations...</p>
      ) : null}

      {role === "customer" ? (
        <div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="sj-h1">My registrations</h1>
              <p className="sj-lead">
                Bajaj FASTag registrations made with your customer mobile number.
              </p>
            </div>
            <Link href="/bajaj/registration" className="sj-btn">
              Register tag
            </Link>
          </div>
          <div className="mt-8">
            {mobile ? (
              <OrdersList customerMobile={mobile} />
            ) : (
              <p className="text-sm text-[var(--sj-muted)]">Loading registrations...</p>
            )}
          </div>
        </div>
      ) : null}

      {role === "master" ? (
        <div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="sj-h1">Registrations</h1>
              <p className="sj-lead">
                Bajaj FASTag registrations from the FASTag backend.
              </p>
            </div>
            <Link href="/bajaj/registration" className="sj-btn">
              Register tag
            </Link>
          </div>
          <div className="mt-8">
            <OrdersList />
          </div>
        </div>
      ) : null}
    </RequireOrderUser>
  );
}
