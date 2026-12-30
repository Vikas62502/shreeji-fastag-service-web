"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CustomerOrders } from "@/components/CustomerOrders";
import { useLanguage } from "@/components/LanguageProvider";
import { TrackOrderForm } from "@/components/TrackOrderForm";

export function OrdersGate() {
  const { t } = useLanguage();
  const [role, setRole] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) {
          setRole(null);
          return;
        }
        const data = (await response.json()) as { user: { role?: string } | null };
        setRole(data.user?.role || null);
      })
      .catch(() => setRole(null))
      .finally(() => setReady(true));
  }, []);

  if (!ready) {
    return <p className="text-sm text-[var(--sj-muted)]">{t("loadingOrders")}</p>;
  }

  if (role === "master") {
    return (
      <div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="sj-h1">{t("ordersTitle")}</h1>
            <p className="sj-lead">{t("ordersLead")}</p>
          </div>
          <Link href="/buy" className="sj-btn">
            {t("createOrder")}
          </Link>
        </div>
        <div className="mt-8">
          <CustomerOrders masterView />
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="sj-h1">{t("trackTitle")}</h1>
      <p className="sj-lead">{t("trackLead")}</p>
      <div className="mt-8">
        <TrackOrderForm />
      </div>
    </div>
  );
}
