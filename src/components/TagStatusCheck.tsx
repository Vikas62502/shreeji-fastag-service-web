"use client";

import { FormEvent, useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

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
  const { t, lang } = useLanguage();
  const [serialNo, setSerialNo] = useState("");
  const [vrn, setVrn] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<TagStatusResult | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setError("");
  }, [lang]);

  async function checkTagStatus(event: FormEvent) {
    event.preventDefault();
    const trimmedSerial = serialNo.trim();
    const trimmedVrn = vrn.trim().toUpperCase();
    if (!trimmedSerial || !trimmedVrn) {
      setError(t("enterSerialVrn"));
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
        setError(data.message || t("tagCheckFailed"));
      }
    } catch {
      setError(t("tagCheckRetry"));
    } finally {
      setLoading(false);
    }
  }

  const bankStatus = pickStatus(result);
  const ok = Boolean(result?.success);

  return (
    <section className="sj-card p-4 sm:p-6">
      <h1 className="sj-h1">{t("tagTitle")}</h1>
      <p className="sj-lead">{t("tagLead")}</p>
      <form onSubmit={checkTagStatus} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="tag-serial">
          {t("tagSerial")}
        </label>
        <input
          id="tag-serial"
          value={serialNo}
          onChange={(event) => setSerialNo(event.target.value)}
          placeholder={t("tagSerial")}
          className="sj-input flex-1"
        />
        <label className="sr-only" htmlFor="tag-vrn">
          {t("vehicleNumber")}
        </label>
        <input
          id="tag-vrn"
          value={vrn}
          onChange={(event) => setVrn(event.target.value.toUpperCase())}
          placeholder={t("vehicleNumber")}
          className="sj-input flex-1"
        />
        <button
          type="submit"
          disabled={loading || !serialNo.trim() || !vrn.trim()}
          className="sj-btn w-full sm:min-w-44 sm:w-auto"
        >
          {loading ? t("checking") : t("checkTagStatusBtn")}
        </button>
      </form>

      {error ? <p className="sj-alert-error mt-4">{error}</p> : null}

      {result ? (
        <div className={`mt-4 rounded-[18px] p-4 ${ok ? "sj-alert-success" : "sj-alert-error"}`}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <p className="font-medium">
              {result.message || (ok ? t("tagChecked") : t("tagCheckFailed"))}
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
              {copied ? t("copied") : t("copy")}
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
