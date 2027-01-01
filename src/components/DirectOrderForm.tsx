"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { shop } from "@/lib/shop";

type Photo = { dataBase64: string; mimeType: string } | null;

function plusCode(lat: number, lng: number): string {
  const alphabet = "23456789CFGHJMPQRVWX";
  let latitude = Math.min(90, Math.max(-90, lat)) + 90;
  let longitude = ((lng + 540) % 360) - 180 + 180;
  let code = "";
  let latPlace = 20;
  let lngPlace = 20;
  for (let i = 0; i < 5; i++) {
    const latDigit = Math.min(19, Math.floor(latitude / latPlace));
    const lngDigit = Math.min(19, Math.floor(longitude / lngPlace));
    code += (alphabet[latDigit] ?? "2") + (alphabet[lngDigit] ?? "2");
    latitude -= latDigit * latPlace;
    longitude -= lngDigit * lngPlace;
    latPlace /= 20;
    lngPlace /= 20;
    if (i === 3) code += "+";
  }
  return code;
}

async function fileToPhoto(file: File): Promise<Photo> {
  const dataBase64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      resolve(result.split(",")[1] || "");
    };
    reader.onerror = () => reject(new Error("Could not read the photo."));
    reader.readAsDataURL(file);
  });
  return { dataBase64, mimeType: file.type || "image/jpeg" };
}

export function DirectOrderForm() {
  const { t, lang } = useLanguage();
  const [customerName, setCustomerName] = useState("");
  const [mobile, setMobile] = useState("");
  const [dob, setDob] = useState("");
  const [pan, setPan] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleType, setVehicleType] = useState<"private" | "commercial">("private");
  const [barcode, setBarcode] = useState("");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [deliveryOption, setDeliveryOption] = useState<"delivery" | "takeaway">("delivery");
  const [addHolder, setAddHolder] = useState(false);
  const [carPhoto, setCarPhoto] = useState<Photo>(null);
  const [preview, setPreview] = useState("");
  const [location, setLocation] = useState<{ code: string; lat: string; lng: string } | null>(null);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [doneCode, setDoneCode] = useState("");

  useEffect(() => {
    setError("");
  }, [lang]);

  const total = useMemo(
    () => shop.fastagPrice + (addHolder ? shop.holderPrice : 0),
    [addHolder],
  );

  function validate(): string {
    if (customerName.trim().length < 2) return t("errName");
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) return t("errMobile");
    if (!dob) return t("errDob");
    if (!/^[A-Za-z]{5}\d{4}[A-Za-z]$/.test(pan.trim())) return t("errPan");
    if (vehicleNumber.trim().length < 6) return t("errCar");
    if (deliveryOption === "delivery") {
      if (address.trim().length < 5) return t("errAddress");
      if (!/^\d{6}$/.test(pincode.trim())) return t("errPincode");
    } else if (pincode.trim() && !/^\d{6}$/.test(pincode.trim())) {
      return t("errPincode");
    }
    if (!consent) return t("errConsent");
    return "";
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setError(t("photoTooBig"));
      return;
    }
    setError("");
    setPreview(URL.createObjectURL(file));
    setCarPhoto(await fileToPhoto(file));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const message = validate();
    if (message) {
      setError(message);
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/buy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          mobile,
          dob,
          pan,
          vehicleNumber,
          vehicleType,
          barcode,
          address,
          pincode,
          addHolder,
          deliveryOption,
          locationCode: location?.code || "",
          latitude: location?.lat || "",
          longitude: location?.lng || "",
          consent,
          carPhoto,
        }),
      });
      const data = (await response.json()) as {
        message?: string;
        order?: { orderCode?: string; customerCode?: string };
      };
      if (!response.ok) {
        setError(data.message || t("orderFailed"));
        return;
      }
      setDoneCode(data.order?.orderCode || data.order?.customerCode || "");
    } catch {
      setError(t("serverUnreachable"));
    } finally {
      setSubmitting(false);
    }
  }

  if (doneCode) {
    const wa = encodeURIComponent(
      `Namaste, my Bajaj FASTag order is placed.\nOrder Code: ${doneCode}\nName: ${customerName}\nCar: ${vehicleNumber.toUpperCase()}\nAmount: ₹${total}`,
    );
    return (
      <div className="sj-card space-y-4 p-4 sm:p-6">
        <p className="sj-alert-success">{t("orderReceived")}</p>
        <p className="text-sm text-[var(--sj-muted)]">
          {t("orderCodeKeep", { code: doneCode })}
        </p>
        <p className="text-sm text-[var(--sj-text)]">{t("totalBill")}: ₹{total}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a
            href={`https://wa.me/91${shop.contact}?text=${wa}`}
            target="_blank"
            rel="noreferrer"
            className="sj-btn w-full sm:w-auto"
          >
            {t("confirmWhatsapp")}
          </a>
          <Link href="/orders" className="sj-btn-ghost w-full sm:w-auto">
            {t("trackOrder")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <section className="sj-card space-y-4 p-4 sm:p-6">
        <h2 className="sj-h2">{t("customerDetails")}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="sj-label">
            {t("customerName")}
            <input className="sj-input mt-2" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
          </label>
          <label className="sj-label">
            {t("mobileNumber")}
            <input className="sj-input mt-2" inputMode="numeric" maxLength={10} value={mobile} onChange={(e) => setMobile(e.target.value)} />
          </label>
          <label className="sj-label">
            {t("dob")}
            <input className="sj-input mt-2" type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
          </label>
          <label className="sj-label">
            {t("pan")}
            <input className="sj-input mt-2 uppercase" maxLength={10} value={pan} onChange={(e) => setPan(e.target.value)} />
          </label>
        </div>
        <p className="text-sm text-[var(--sj-muted)]">{t("kycNote")}</p>
      </section>

      <section className="sj-card space-y-4 p-4 sm:p-6">
        <h2 className="sj-h2">{t("carDetails")}</h2>
        <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
          {(["delivery", "takeaway"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setDeliveryOption(option)}
              className={deliveryOption === option ? "sj-btn" : "sj-btn-ghost"}
            >
              {option === "delivery" ? t("delivery") : t("takeaway")}
            </button>
          ))}
        </div>
        {deliveryOption === "takeaway" ? (
          <p className="text-sm text-[var(--sj-muted)]">
            {t("takeawayNote")}
          </p>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="sj-label">
            {t("carNumber")}
            <input className="sj-input mt-2 uppercase" value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} placeholder="GJ05AB1234" />
          </label>
          <label className="sj-label">
            {t("carType")}
            <select className="sj-input mt-2" value={vehicleType} onChange={(e) => setVehicleType(e.target.value as "private" | "commercial")}>
              <option value="private">{t("privateCar")}</option>
              <option value="commercial">{t("commercialCar")}</option>
            </select>
          </label>
          <label className="sj-label">
            {t("barcode")}
            <input className="sj-input mt-2" value={barcode} onChange={(e) => setBarcode(e.target.value)} />
          </label>
          <label className="sj-label">
            {t("deliveryAddress")}
            <input className="sj-input mt-2" value={address} onChange={(e) => setAddress(e.target.value)} />
          </label>
          <label className="sj-label">
            {t("pincode")}
            <input className="sj-input mt-2" inputMode="numeric" maxLength={6} value={pincode} onChange={(e) => setPincode(e.target.value)} />
          </label>
        </div>
        <label className="sj-label">
          {t("platePhoto")}
          <input
            className="sj-input mt-2"
            type="file"
            accept="image/*"
            onChange={(e) => void onPhoto(e.target.files?.[0])}
          />
        </label>
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt={t("selectedPlate")} className="h-24 w-24 rounded-xl object-cover" />
        ) : null}
        <figure className="w-40 overflow-hidden rounded-xl border border-[var(--sj-border)]">
          <Image
            src="/shop/car-plate-sample.jpg"
            alt={t("samplePlate")}
            width={160}
            height={120}
            className="h-28 w-40 object-cover"
          />
          <figcaption className="px-2 py-1 text-xs text-[var(--sj-muted)]">{t("samplePlateCaption")}</figcaption>
        </figure>
      </section>

      <section className="sj-card space-y-4 p-4 sm:p-6">
        <h2 className="sj-h2">{t("cartBill")}</h2>
        <div className="flex flex-col gap-3 rounded-2xl bg-[var(--sj-alt)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <Image src="/shop/bajaj-fastag.jpg" alt={t("fastag")} width={80} height={56} className="h-14 w-20 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0">
              <p className="font-semibold">{t("fastag")}</p>
              <p className="text-sm text-[var(--sj-muted)]">{t("privateCommercial")}</p>
            </div>
          </div>
          <p className="text-lg font-bold">₹{shop.fastagPrice}</p>
        </div>
        <div className="flex flex-col gap-3 rounded-2xl bg-[var(--sj-alt)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <Image src="/shop/fastag-holder.jpg" alt={t("holder")} width={80} height={56} className="h-14 w-20 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0">
              <p className="font-semibold">{t("holder")}</p>
              <p className="text-sm text-[var(--sj-muted)]">{t("holderNote")}</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 sm:block sm:text-right">
            <p className="text-lg font-bold">₹{shop.holderPrice}</p>
            <button type="button" className="sj-btn-ghost w-full sm:mt-2 sm:w-auto" onClick={() => setAddHolder((value) => !value)}>
              {addHolder ? t("removeFromCart") : t("addToCart")}
            </button>
          </div>
        </div>
        {deliveryOption === "delivery" ? (
          <div className="rounded-2xl bg-[var(--sj-alt)] p-4">
            <p className="font-semibold">{t("delivery")}</p>
            <p className="mt-1 text-sm text-[var(--sj-muted)]">{t("deliveryNote")}</p>
            <button
              type="button"
              className="sj-btn-ghost mt-3 w-full sm:w-auto"
              onClick={() => {
                if (!navigator.geolocation) {
                  setError(t("locationFail"));
                  return;
                }
                navigator.geolocation.getCurrentPosition(
                  (pos) => {
                    setLocation({
                      code: plusCode(pos.coords.latitude, pos.coords.longitude),
                      lat: pos.coords.latitude.toFixed(6),
                      lng: pos.coords.longitude.toFixed(6),
                    });
                  },
                  () => setError(t("locationFail")),
                  { timeout: 10000 },
                );
              }}
            >
              {t("useLocation")}
            </button>
            {location ? (
              <p className="mt-2 text-sm font-medium">{t("locationCode", { code: location.code })}</p>
            ) : null}
          </div>
        ) : null}
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between"><dt>{t("fastag")}</dt><dd>₹{shop.fastagPrice}</dd></div>
          {addHolder ? <div className="flex justify-between"><dt>{t("holder")}</dt><dd>₹{shop.holderPrice}</dd></div> : null}
          <div className="flex justify-between border-t border-[var(--sj-border)] pt-2 text-base font-semibold">
            <dt>{t("totalBill")}</dt><dd>₹{total}</dd>
          </div>
        </dl>
      </section>

      <section className="sj-card space-y-4 p-4 sm:p-6">
        <h2 className="sj-h2">{t("placeOrder")}</h2>
        <p className="text-sm text-[var(--sj-muted)]">{t("placeOrderNote")}</p>
        <label className="flex items-start gap-3 text-sm leading-6">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-5 w-5" />
          <span>
            {t("agreePrefix")}{" "}
            <Link href="/privacy-policy" className="sj-link underline">{t("privacyPolicy")}</Link>
            {" "}{t("agreeAnd")}{" "}
            <Link href="/terms" className="sj-link underline">{t("terms")}</Link>.
          </span>
        </label>
        {error ? <p className="sj-alert-error">{error}</p> : null}
        <button type="submit" disabled={submitting} className="sj-btn w-full">
          {submitting ? t("placingOrder") : t("createOrder")}
        </button>
      </section>
    </form>
  );
}
