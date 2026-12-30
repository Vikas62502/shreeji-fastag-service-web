"use client";

import { useEffect, useState } from "react";
import { apiFetch, extractApiError } from "@/lib/api";
import { shreejiMaster } from "@/lib/master";

type ReportRow = {
  id?: number;
  status?: string;
  BajajVehicleDetailsId?: string;
  createdAt?: string;
  customerName?: string;
  customerMobile?: string;
  customerDetail?: {
    customerName?: string;
    name?: string;
    customerMobile?: string;
    mobileNo?: string;
  };
};

function rowsFromPayload(data: unknown): ReportRow[] {
  if (Array.isArray(data)) return data as ReportRow[];
  if (data && typeof data === "object") {
    const payload = data as { data?: ReportRow[]; reports?: ReportRow[] };
    return payload.data || payload.reports || [];
  }
  return [];
}

function rowMobile(row: ReportRow): string {
  return (
    row.customerDetail?.customerMobile ||
    row.customerDetail?.mobileNo ||
    row.customerMobile ||
    ""
  ).replace(/\D/g, "");
}

export function OrdersList({ customerMobile }: { customerMobile?: string }) {
  const [rows, setRows] = useState<ReportRow[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      apiFetch<unknown>(`/reports/reports/agent/${shreejiMaster.id}`),
      apiFetch<unknown>("/reports/reports", {
        method: "POST",
        body: JSON.stringify({
          page: 1,
          pageSize: 100,
          masterId: shreejiMaster.id,
        }),
      }),
    ])
      .then((results) => {
        const merged = new Map<string, ReportRow>();
        const errors: string[] = [];

        for (const result of results) {
          if (result.status === "fulfilled") {
            for (const row of rowsFromPayload(result.value)) {
              merged.set(String(row.id ?? `${row.BajajVehicleDetailsId}-${row.createdAt}`), row);
            }
            continue;
          }
          const message = extractApiError(result.reason);
          if (!message.toLowerCase().includes("no reports")) {
            errors.push(message);
          }
        }

        const wantedMobile = customerMobile?.replace(/\D/g, "") || "";
        const nextRows = Array.from(merged.values())
          .filter((row) => !wantedMobile || rowMobile(row) === wantedMobile)
          .sort((a, b) => {
            const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return bTime - aTime;
          });
        setRows(nextRows);
        if (nextRows.length === 0 && errors.length === results.length) {
          setError(errors[0] || "Could not load registrations.");
        }
      })
      .catch((err) => setError(extractApiError(err)))
      .finally(() => setLoading(false));
  }, [customerMobile]);

  if (loading) {
    return <p className="text-sm text-[var(--sj-muted)]">Loading registrations...</p>;
  }

  if (error) {
    return <p className="sj-alert-error">{error}</p>;
  }

  if (rows.length === 0) {
    return (
      <p className="sj-card p-5 text-sm text-[var(--sj-muted)]">
        {customerMobile
          ? "No Bajaj registrations found for your customer account yet."
          : `No Bajaj registrations found for master ${shreejiMaster.code} yet.`}
      </p>
    );
  }

  return (
    <div className="sj-table-wrap">
      <table className="sj-table">
        <thead>
          <tr>
            <th>Vehicle</th>
            <th>Customer</th>
            <th>Mobile</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id ?? index}>
              <td className="font-mono uppercase">
                {row.BajajVehicleDetailsId || "—"}
              </td>
              <td>
                {row.customerDetail?.customerName ||
                  row.customerDetail?.name ||
                  row.customerName ||
                  "—"}
              </td>
              <td>
                {row.customerDetail?.customerMobile ||
                  row.customerDetail?.mobileNo ||
                  row.customerMobile ||
                  "—"}
              </td>
              <td>{row.status || "—"}</td>
              <td>
                {row.createdAt ? new Date(row.createdAt).toLocaleString() : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
