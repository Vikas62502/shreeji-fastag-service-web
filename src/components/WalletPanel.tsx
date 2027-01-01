"use client";

import { useEffect, useState } from "react";
import { apiFetch, extractApiError } from "@/lib/api";
import { shreejiMaster } from "@/lib/master";

type WalletInfo = {
  balance?: string | number;
  currency?: string;
};

type TransactionRow = {
  transactionId?: number;
  id?: number;
  type?: string;
  amount?: string | number;
  reason?: string;
  createdAt?: string;
  closingBalance?: string | number | null;
};

function formatAmount(value: string | number | undefined): string {
  const amount = Number(value ?? 0);
  if (!Number.isFinite(amount)) return "₹0.00";
  return `₹${amount.toFixed(2)}`;
}

export function WalletPanel() {
  const [balance, setBalance] = useState<string>("₹0.00");
  const [rows, setRows] = useState<TransactionRow[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    fetch("/api/auth/me", { credentials: "include" })
      .then(async (response) => {
        const session = (await response.json()) as { user?: { id?: number } | null };
        const staffId = session.user?.id || shreejiMaster.id;
        return Promise.all([
          apiFetch<{ wallet?: WalletInfo }>(
            `/wallet/agent/walletBalance/${staffId}`,
          ),
          apiFetch<{ transactions?: TransactionRow[] }>(
            `/wallet/transactions/agent/${staffId}?startDate=2020-01-01&endDate=${today}`,
          ),
        ]);
      })
      .then(([walletRes, txnRes]) => {
        setBalance(formatAmount(walletRes.wallet?.balance));
        setRows([...(txnRes.transactions || [])].reverse());
      })
      .catch((err) => setError(extractApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-sm text-[var(--sj-muted)]">Loading wallet...</p>;
  }

  if (error) {
    return <p className="sj-alert-error">{error}</p>;
  }

  return (
    <div className="space-y-6">
      <div className="sj-wallet-stage">
        <div className="sj-wallet">
          <span className="sj-pill">Master wallet</span>
          <p className="mt-3 text-sm text-white/85">
            Master {shreejiMaster.code} · {shreejiMaster.name}
          </p>
          <p className="mt-2 text-[28px] font-bold tracking-tight text-white sm:text-3xl">
            {balance}
          </p>
          <p className="mt-2 text-sm text-white/85">
            Bajaj registration and tag issue debit this master wallet.
          </p>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="sj-card p-5 text-sm text-[var(--sj-muted)]">
          No wallet transactions found for this master yet.
        </p>
      ) : (
        <>
        <div className="space-y-3 md:hidden">
          {rows.map((row, index) => (
            <article key={row.transactionId ?? row.id ?? index} className="sj-mobile-card">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-semibold capitalize">{row.type || "—"}</p>
                <p className="text-sm font-semibold">{formatAmount(row.amount)}</p>
              </div>
              <p className="mt-2 text-sm text-[var(--sj-muted)]">{row.reason || "—"}</p>
              <p className="mt-2 text-xs text-[var(--sj-muted)]">
                {row.createdAt ? new Date(row.createdAt).toLocaleString() : "—"}
              </p>
              <p className="mt-1 text-xs text-[var(--sj-muted)]">
                {row.closingBalance == null ? "—" : formatAmount(row.closingBalance)}
              </p>
            </article>
          ))}
        </div>
        <div className="sj-table-wrap hidden md:block">
          <table className="sj-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Reason</th>
                <th>Closing balance</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.transactionId ?? row.id ?? index}>
                  <td>
                    {row.createdAt ? new Date(row.createdAt).toLocaleString() : "—"}
                  </td>
                  <td className="capitalize">{row.type || "—"}</td>
                  <td>{formatAmount(row.amount)}</td>
                  <td>{row.reason || "—"}</td>
                  <td>
                    {row.closingBalance == null
                      ? "—"
                      : formatAmount(row.closingBalance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </div>
  );
}
