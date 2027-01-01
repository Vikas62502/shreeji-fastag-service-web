"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { vehicleClassLabel } from "@/lib/fastag-order";




type BuyOrder = {
  id: number;
  vehicleNo?: string;
  vehicleClass: string;
  quantity?: number;
  bank?: string;
  amount?: number;
  status: string;
  paymentStatus?: string;
  backendOrderId?: string;
  orderCode?: string;
  address: string;
  city: string;
  createdAt: string;
  customerCode?: string;
  name?: string;
};

export function CustomerOrders({ masterView = false }: { masterView?: boolean }) {
  const { t } = useLanguage();
  const [orders, setOrders] = useState<BuyOrder[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/buy", { credentials: "include" })
      .then(async (response) => {
        const data = (await response.json()) as { orders?: BuyOrder[]; message?: string };
        if (!response.ok) throw new Error(data.message || t("couldNotLoadOrders"));
        setOrders(data.orders || []);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-[var(--sj-muted)]">{t("loadingOrders")}</p>;
  if (error) {
    return <p className="sj-alert-error">{error}</p>;
  }
  if (orders.length === 0) {
    return (
      <p className="sj-card p-5 text-sm text-[var(--sj-muted)]">
        {masterView ? t("noOrdersMaster") : t("noOrdersCustomer")}
      </p>
    );
  }

  return (
    <>
    <div className="space-y-3 md:hidden">
      {orders.map((order) => (
        <article key={order.id} className="sj-mobile-card">
          <p className="font-mono text-sm font-semibold">
            {order.orderCode || order.backendOrderId || `#${order.id}`}
          </p>
          {masterView ? (
            <p className="mt-1 text-sm text-[var(--sj-muted)]">
              {order.customerCode} · {order.name}
            </p>
          ) : null}
          <p className="mt-2 text-sm">
            {vehicleClassLabel(order.vehicleClass)} · {t("qty")} {order.quantity || 1}
            {order.vehicleNo ? ` · ${order.vehicleNo}` : ""}
          </p>
          <p className="mt-1 text-sm text-[var(--sj-muted)]">
            {order.address}
            {order.city ? `, ${order.city}` : ""}
          </p>
          <div className="mt-3 flex items-center justify-between gap-3 text-sm">
            <span className="font-semibold">₹{Number(order.amount || 0).toFixed(2)}</span>
            <span className="capitalize">{order.paymentStatus || order.status}</span>
          </div>
          <p className="mt-2 text-xs text-[var(--sj-muted)]">
            {new Date(order.createdAt).toLocaleString()}
          </p>
        </article>
      ))}
    </div>
    <div className="sj-table-wrap hidden md:block">
      <table className="sj-table">
        <thead>
          <tr>
            <th>{t("tableOrder")}</th>
            {masterView ? <th>{t("tableCustomer")}</th> : null}
            <th>{t("tableBank")}</th>
            <th>{t("tableClassQty")}</th>
            <th>{t("tableAddress")}</th>
            <th>{t("tableAmount")}</th>
            <th>{t("tableStatus")}</th>
            <th>{t("tableDate")}</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td className="font-mono">
                {order.orderCode || order.backendOrderId || `#${order.id}`}
              </td>
              {masterView ? (
                <td>
                  {order.customerCode} · {order.name}
                </td>
              ) : null}
              <td>{order.bank || "Bajaj"}</td>
              <td>
                {vehicleClassLabel(order.vehicleClass)} · {t("qty")} {order.quantity || 1}
                {order.vehicleNo ? ` · ${order.vehicleNo}` : ""}
              </td>
              <td>
                {order.address}
                {order.city ? `, ${order.city}` : ""}
              </td>
              <td>₹{Number(order.amount || 0).toFixed(2)}</td>
              <td className="capitalize">{order.paymentStatus || order.status}</td>
              <td>{new Date(order.createdAt).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </>
  );
}
