"use client";

import { FormEvent, useState } from "react";

type TagStatusResult = {
  success?: boolean;
  message?: string;
  data?: unknown;
};

function pickStatus(payload: TagStatusResult | null): string {
  const body = (payload?.data || payload) as {
    response?: { status?: string };
    tagStatusResp?: { status?: string };
    status?: string;
  } | null;
  return body?.response?.status || body?.tagStatusResp?.status || body?.status || "";
}

export function TagStatusCheck() {
  const [serialNo, setSerialNo] = useState("");
  const [vrn, setVrn] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<TagStatusResult | null>(null);
  const [copied, setCopied] = useState(false);

  async function checkTagStatus(event: FormEvent) {
    event.preventDefault();
    const trimmedSerial = serialNo.trim();
    const trimmedVrn = vrn.trim().toUpperCase();
    if (!trimmedSerial || !trimmedVrn) {
      setError("Enter both tag serial number and VRN.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setCopied(false);
    try {
      const response = await fetch("/api/tag-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serialNo: trimmedSerial, vrn: trimmedVrn }),
      });
      const data = (await response.json()) as TagStatusResult;
      setResult(data);
      if (!response.ok || data.success === false) {
        setError(data.message || "Tag status check failed.");
      }
    } catch {
      setError("Could not check tag status. Try again.");
    } finally {
      setLoading(false);
    }
  }

  const bankStatus = pickStatus(result);
  const ok = Boolean(result?.success);

  return (
    <section className="sj-card p-5 sm:p-6">
      <h1 className="sj-h1">Check Bajaj tag status</h1>
      <p className="sj-lead">
        Enter the tag serial number and vehicle number to check Bajaj FASTag status.
      </p>
      <form onSubmit={checkTagStatus} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="tag-serial">
          Tag serial number
        </label>
        <input
          id="tag-serial"
          value={serialNo}
          onChange={(event) => setSerialNo(event.target.value)}
          placeholder="Tag serial number"
          className="sj-input flex-1"
        />
        <label className="sr-only" htmlFor="tag-vrn">
          VRN
        </label>
        <input
          id="tag-vrn"
          value={vrn}
          onChange={(event) => setVrn(event.target.value.toUpperCase())}
          placeholder="Vehicle number"
          className="sj-input flex-1"
        />
        <button
          type="submit"
          disabled={loading || !serialNo.trim() || !vrn.trim()}
          className="sj-btn sm:min-w-44"
        >
          {loading ? "Checking..." : "Check Tag Status"}
        </button>
      </form>

      {error ? <p className="sj-alert-error mt-4">{error}</p> : null}

      {result ? (
        <div className={`mt-4 rounded-[18px] p-4 ${ok ? "sj-alert-success" : "sj-alert-error"}`}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <p className="font-medium">
              {result.message || (ok ? "Tag status checked" : "Tag status check failed")}
              {bankStatus ? ` (${bankStatus})` : ""}
            </p>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(
                  JSON.stringify(result.data || result, null, 2),
                );
                setCopied(true);
              }}
              className={`self-start rounded-full px-3 py-1 text-xs text-white ${
                ok ? "bg-[var(--sj-success)]" : "bg-[var(--sj-error)]"
              }`}
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all text-sm">
            {JSON.stringify(result.data || result, null, 2)}
          </pre>
        </div>
      ) : null}
    </section>
  );
}
