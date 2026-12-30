"use client";

import { FormEvent, useState } from "react";

type TrackResult = {
  found: boolean;
  orderCode?: string;
  vehicleNumber?: string;
  status?: string;
  paymentStatus?: string;
  amount?: number;
  deliveryOption?: string;
};

export function TrackOrderForm() {
  const [orderCode, setOrderCode] = useState("");
  const [mobile, setMobile] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<TrackResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const response = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderCode, mobile }),
      });
      const data = (await response.json()) as TrackResult & { message?: string };
      if (!response.ok) {
        setError(data.message || "Could not track the order.");
        return;
      }
      setResult(data);
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="sj-card p-5 sm:p-6">
      <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
        <label className="sj-label">
          Order code
          <input className="sj-input mt-2 uppercase" value={orderCode} onChange={(e) => setOrderCode(e.target.value)} />
        </label>
        <label className="sj-label">
          Mobile number
          <input className="sj-input mt-2" inputMode="numeric" maxLength={10} value={mobile} onChange={(e) => setMobile(e.target.value)} />
        </label>
        <button type="submit" disabled={loading} className="sj-btn sm:col-span-2">
          {loading ? "Checking..." : "Check status"}
        </button>
      </form>
      {error ? <p className="sj-alert-error mt-4">{error}</p> : null}
      {result && !result.found ? (
        <p className="mt-4 text-sm text-[var(--sj-muted)]">No order matched that code and mobile number.</p>
      ) : null}
      {result?.found ? (
        <div className="mt-4 rounded-2xl bg-[var(--sj-alt)] p-4 text-sm">
          <p><span className="font-semibold">{result.orderCode}</span> · Car {result.vehicleNumber}</p>
          <p className="mt-1">Status: <span className="font-semibold capitalize">{result.status}</span></p>
          <p>Payment: <span className="font-semibold capitalize">{result.paymentStatus}</span></p>
          <p>Amount: ₹{Number(result.amount || 0).toFixed(2)}</p>
          <p>Fulfilment: {result.deliveryOption === "takeaway" ? "Takeaway" : "Delivery"}</p>
        </div>
      ) : null}
    </div>
  );
}
