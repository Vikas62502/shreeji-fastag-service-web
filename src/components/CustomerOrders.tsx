"use client";

import { useEffect, useState } from "react";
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
  const [orders, setOrders] = useState<BuyOrder[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/buy", { credentials: "include" })
      .then(async (response) => {
        const data = (await response.json()) as { orders?: BuyOrder[]; message?: string };
        if (!response.ok) throw new Error(data.message || "Could not load orders.");
        setOrders(data.orders || []);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-[var(--sj-muted)]">Loading orders...</p>;
  if (error) {
    return <p className="sj-alert-error">{error}</p>;
  }
  if (orders.length === 0) {
    return (
      <p className="sj-card p-5 text-sm text-[var(--sj-muted)]">
        {masterView ? "No customer FASTag orders yet." : "You have not placed a FASTag order yet."}
      </p>
    );
  }

  return (
    <div className="sj-table-wrap">
      <table className="sj-table">
        <thead>
          <tr>
            <th>Order</th>
            {masterView ? <th>Customer</th> : null}
            <th>Bank</th>
            <th>Class / Qty</th>
            <th>Address</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Date</th>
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
                {vehicleClassLabel(order.vehicleClass)} · Qty {order.quantity || 1}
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
  );
}
