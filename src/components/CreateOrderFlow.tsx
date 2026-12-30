"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  BAJAJ_BANK_NAME,
  ORDER_VEHICLE_CLASSES,
  vehicleClassLabel,
} from "@/lib/fastag-order";

type SessionProfile = {
  name?: string;
  mobile_number?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  customerCode?: string;
  role?: string;
};

type Step = "create" | "address" | "pay" | "done";

const fieldClass = "sj-input mt-2";

export function CreateOrderFlow() {
  const [profile, setProfile] = useState<SessionProfile | null>(null);
  const [step, setStep] = useState<Step>("create");
  const [vehicleClass, setVehicleClass] = useState("VC4");
  const [quantity, setQuantity] = useState("1");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [mobile, setMobile] = useState("");
  const [alternateMobile, setAlternateMobile] = useState("");
  const [unitCost, setUnitCost] = useState<number | null>(null);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const qty = Number(quantity);
  const amount = useMemo(() => {
    if (!Number.isInteger(qty) || qty < 1 || unitCost == null) return null;
    return Number((unitCost * qty).toFixed(2));
  }, [qty, unitCost]);

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) return;
        const data = (await response.json()) as { user: SessionProfile };
        setProfile(data.user);
        setAddress(data.user.address || "");
        setCity(data.user.city || "");
        setState(data.user.state || "");
        setPincode(data.user.pincode || "");
        setMobile(data.user.mobile_number || "");
        setAlternateMobile(data.user.mobile_number || "");
      })
      .catch(() => undefined);
  }, []);

  async function loadQuote(nextClass: string) {
    const response = await fetch(
      `/api/buy/quote?vehicleClass=${encodeURIComponent(nextClass)}`,
      { credentials: "include" },
    );
    const data = (await response.json()) as { unitCost?: number | null };
    setUnitCost(typeof data.unitCost === "number" ? data.unitCost : 0);
  }

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!Number.isInteger(qty) || qty < 1) {
      setError("Enter a quantity of at least 1.");
      return;
    }
    try {
      await loadQuote(vehicleClass);
      setStep("address");
    } catch {
      setError("Could not start the Bajaj order. Try again.");
    }
  }

  function handleAddress(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!address.trim() || !state.trim() || !/^\d{6}$/.test(pincode.trim())) {
      setError("Enter the delivery address, state, and a 6-digit pincode.");
      return;
    }
    if (!/^\d{10}$/.test(mobile.replace(/\D/g, ""))) {
      setError("Enter a 10-digit mobile number.");
      return;
    }
    setStep("pay");
  }

  async function handlePay(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!consent) {
      setError("You must agree to the Privacy Policy and Terms & Conditions before paying.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/buy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          vehicleClass,
          quantity: qty,
          address,
          city,
          state,
          pincode,
          mobile,
          alternateMobile: alternateMobile || mobile,
          consent,
        }),
      });
      const data = (await response.json()) as {
        message?: string;
        order?: { backendOrderId?: string; paymentRef?: string; amount?: number };
      };
      if (!response.ok) {
        setError(data.message || "Payment could not be completed.");
        return;
      }
      setSuccess(
        `Payment successful. Bajaj order ${data.order?.backendOrderId || ""} is placed.`,
      );
      setStep("done");
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const steps: { id: Step; label: string }[] = [
    { id: "create", label: "1. Create order" },
    { id: "address", label: "2. Address" },
    { id: "pay", label: "3. Pay" },
  ];

  return (
    <div className="sj-card space-y-5 p-5 sm:p-6">
      <ol className="flex flex-wrap gap-2">
        {steps.map((item) => {
          const active =
            step === item.id || (item.id === "pay" && step === "done");
          return (
            <li
              key={item.id}
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                active
                  ? "bg-gradient-to-r from-[#3B2F7E] to-[#14B8A6] text-white"
                  : "bg-[var(--sj-alt)] text-[var(--sj-muted)]"
              }`}
            >
              {item.label}
            </li>
          );
        })}
      </ol>

      {profile?.customerCode ? (
        <p className="text-sm text-[var(--sj-muted)]">
          Customer ID:{" "}
          <span className="font-semibold text-[var(--sj-text)]">{profile.customerCode}</span>
        </p>
      ) : null}

      {step === "create" ? (
        <form onSubmit={handleCreate} className="space-y-5">
          <div>
            <p className="sj-label">Bank</p>
            <p className="mt-2 rounded-[14px] border border-[var(--sj-border)] bg-[var(--sj-alt)] px-3 py-3 text-[var(--sj-text)]">
              {BAJAJ_BANK_NAME}
            </p>
          </div>
          <div>
            <label htmlFor="vehicleClass" className="sj-label">
              Select vehicle class
            </label>
            <select
              id="vehicleClass"
              value={vehicleClass}
              onChange={(event) => setVehicleClass(event.target.value)}
              className={fieldClass}
            >
              {ORDER_VEHICLE_CLASSES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="quantity" className="sj-label">
              Quantity
            </label>
            <input
              id="quantity"
              type="number"
              min={1}
              step={1}
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              className={fieldClass}
            />
          </div>
          {error ? <p className="sj-alert-error">{error}</p> : null}
          <button type="submit" className="sj-btn w-full">
            Create Order
          </button>
        </form>
      ) : null}

      {step === "address" ? (
        <form onSubmit={handleAddress} className="space-y-5">
          <p className="text-sm text-[var(--sj-muted)]">
            {BAJAJ_BANK_NAME} · {vehicleClassLabel(vehicleClass)} · Qty {qty}
          </p>
          <div>
            <label htmlFor="address" className="sj-label">
              Delivery address
            </label>
            <textarea id="address" value={address} onChange={(event) => setAddress(event.target.value)} className={fieldClass} rows={3} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="city" className="sj-label">City</label>
              <input id="city" value={city} onChange={(event) => setCity(event.target.value)} className={fieldClass} />
            </div>
            <div>
              <label htmlFor="state" className="sj-label">State</label>
              <input id="state" value={state} onChange={(event) => setState(event.target.value)} className={fieldClass} />
            </div>
            <div>
              <label htmlFor="pincode" className="sj-label">Pincode</label>
              <input id="pincode" value={pincode} onChange={(event) => setPincode(event.target.value)} className={fieldClass} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mobile" className="sj-label">Mobile number</label>
              <input id="mobile" value={mobile} onChange={(event) => setMobile(event.target.value)} className={fieldClass} />
            </div>
            <div>
              <label htmlFor="alternateMobile" className="sj-label">
                Alternate mobile
              </label>
              <input id="alternateMobile" value={alternateMobile} onChange={(event) => setAlternateMobile(event.target.value)} className={fieldClass} />
            </div>
          </div>
          {error ? <p className="sj-alert-error">{error}</p> : null}
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => setStep("create")} className="sj-btn-ghost">
              Back
            </button>
            <button type="submit" className="sj-btn flex-1">
              Continue to pay
            </button>
          </div>
        </form>
      ) : null}

      {step === "pay" ? (
        <form onSubmit={handlePay} className="space-y-5">
          <div className="rounded-[18px] border border-[var(--sj-border)] bg-[var(--sj-service)] p-4 text-sm text-[var(--sj-muted)]">
            <p><span className="font-medium text-[var(--sj-text)]">Bank:</span> {BAJAJ_BANK_NAME}</p>
            <p><span className="font-medium text-[var(--sj-text)]">Vehicle class:</span> {vehicleClassLabel(vehicleClass)}</p>
            <p><span className="font-medium text-[var(--sj-text)]">Quantity:</span> {qty}</p>
            <p><span className="font-medium text-[var(--sj-text)]">Delivery:</span> {address}{city ? `, ${city}` : ""}, {state} {pincode}</p>
            <p className="mt-2 text-base font-semibold text-[var(--sj-text)]">
              Amount: {amount == null ? "—" : `₹${amount.toFixed(2)}`}
            </p>
            {unitCost === 0 ? (
              <p className="mt-2">
                Bajaj tag cost is not set for this master, so the payable amount is ₹0.00 until a cost is configured.
              </p>
            ) : null}
          </div>
          <div className="rounded-[18px] border border-[var(--sj-border)] bg-[var(--sj-alt)] p-4">
            <label className="flex items-start gap-3 text-sm leading-6 text-[var(--sj-text)]">
              <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 h-4 w-4" />
              <span>
                I have read and agree to the{" "}
                <Link href="/privacy-policy" className="sj-link underline">Privacy Policy</Link>
                {" "}and{" "}
                <Link href="/terms" className="sj-link underline">Terms & Conditions</Link>.
              </span>
            </label>
          </div>
          {error ? <p className="sj-alert-error">{error}</p> : null}
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => setStep("address")} className="sj-btn-ghost">
              Back
            </button>
            <button type="submit" disabled={submitting} className="sj-btn flex-1">
              {submitting ? "Paying..." : "Pay"}
            </button>
          </div>
        </form>
      ) : null}

      {step === "done" ? (
        <div className="space-y-4">
          <p className="sj-alert-success">{success}</p>
          <Link href="/orders" className="sj-btn">
            View orders
          </Link>
        </div>
      ) : null}
    </div>
  );
}
