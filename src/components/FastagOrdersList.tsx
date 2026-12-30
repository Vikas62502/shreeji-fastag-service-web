"use client";

import { useEffect, useState } from "react";

type FastagOrder = {
  orderId: string;
  status: string;
  tagsOrdered: number;
  totalAmount: number;
  createdAt: string;
};

export function FastagOrdersList() {
  const [orders, setOrders] = useState<FastagOrder[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/fastag-orders", { credentials: "include" })
      .then(async (response) => {
        const data = (await response.json()) as { orders?: FastagOrder[]; message?: string };
        if (!response.ok) throw new Error(data.message || "Could not load orders.");
        setOrders(data.orders || []);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-[var(--sj-muted)]">Loading Bajaj orders...</p>;
  if (error) {
    return <p className="sj-alert-error">{error}</p>;
  }
  if (orders.length === 0) {
    return (
      <p className="sj-card p-5 text-sm text-[var(--sj-muted)]">
        No Bajaj FASTag orders yet.
      </p>
    );
  }

  return (
    <div className="sj-table-wrap">
      <table className="sj-table">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Bank</th>
            <th>Quantity</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.orderId}>
              <td className="font-mono">{order.orderId}</td>
              <td>Bajaj</td>
              <td>{order.tagsOrdered}</td>
              <td>₹{order.totalAmount.toFixed(2)}</td>
              <td>{order.status}</td>
              <td>
                {order.createdAt ? new Date(order.createdAt).toLocaleString() : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
