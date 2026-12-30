"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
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

  const total = useMemo(
    () => shop.fastagPrice + (addHolder ? shop.holderPrice : 0),
    [addHolder],
  );

  function validate(): string {
    if (customerName.trim().length < 2) return "Enter the customer name.";
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) return "Enter a valid 10-digit mobile number.";
    if (!dob) return "Select the date of birth.";
    if (!/^[A-Za-z]{5}\d{4}[A-Za-z]$/.test(pan.trim())) return "Enter a valid PAN number.";
    if (vehicleNumber.trim().length < 6) return "Enter the car number.";
    if (deliveryOption === "delivery") {
      if (address.trim().length < 5) return "Enter the delivery address.";
      if (!/^\d{6}$/.test(pincode.trim())) return "Enter a 6-digit pincode.";
    } else if (pincode.trim() && !/^\d{6}$/.test(pincode.trim())) {
      return "Enter a 6-digit pincode.";
    }
    if (!consent) return "Agree to the Privacy Policy and Terms & Conditions to place the order.";
    return "";
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setError("Keep the photo under 8 MB.");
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
        setError(data.message || "Could not place the order.");
        return;
      }
      setDoneCode(data.order?.orderCode || data.order?.customerCode || "");
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (doneCode) {
    const wa = encodeURIComponent(
      `Namaste, my Bajaj FASTag order is placed.\nOrder Code: ${doneCode}\nName: ${customerName}\nCar: ${vehicleNumber.toUpperCase()}\nAmount: ₹${total}`,
    );
    return (
      <div className="sj-card space-y-4 p-5 sm:p-6">
        <p className="sj-alert-success">Order received.</p>
        <p className="text-sm text-[var(--sj-muted)]">
          Order code: <span className="font-semibold text-[var(--sj-text)]">{doneCode}</span>. Keep this code to track the order.
        </p>
        <p className="text-sm text-[var(--sj-text)]">Total bill: ₹{total}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a
            href={`https://wa.me/91${shop.contact}?text=${wa}`}
            target="_blank"
            rel="noreferrer"
            className="sj-btn"
          >
            Confirm on WhatsApp
          </a>
          <Link href="/orders" className="sj-btn-ghost">
            Track order
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <section className="sj-card space-y-4 p-5 sm:p-6">
        <h2 className="sj-h2">1. Customer details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="sj-label">
            Customer name
            <input className="sj-input mt-2" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
          </label>
          <label className="sj-label">
            Mobile number
            <input className="sj-input mt-2" inputMode="numeric" maxLength={10} value={mobile} onChange={(e) => setMobile(e.target.value)} />
          </label>
          <label className="sj-label">
            Date of birth
            <input className="sj-input mt-2" type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
          </label>
          <label className="sj-label">
            PAN card number
            <input className="sj-input mt-2 uppercase" maxLength={10} value={pan} onChange={(e) => setPan(e.target.value)} />
          </label>
        </div>
        <p className="text-sm text-[var(--sj-muted)]">PAN and date of birth are saved only for KYC on this order.</p>
      </section>

      <section className="sj-card space-y-4 p-5 sm:p-6">
        <h2 className="sj-h2">2. Car details</h2>
        <div className="grid grid-cols-2 gap-2">
          {(["delivery", "takeaway"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setDeliveryOption(option)}
              className={deliveryOption === option ? "sj-btn" : "sj-btn-ghost"}
            >
              {option === "delivery" ? "Delivery" : "Takeaway"}
            </button>
          ))}
        </div>
        {deliveryOption === "takeaway" ? (
          <p className="text-sm text-[var(--sj-muted)]">
            Takeaway has no delivery charge. Collect the FASTag from the shop. Address and pincode are optional.
          </p>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="sj-label">
            Car number
            <input className="sj-input mt-2 uppercase" value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} placeholder="GJ05AB1234" />
          </label>
          <label className="sj-label">
            Car type
            <select className="sj-input mt-2" value={vehicleType} onChange={(e) => setVehicleType(e.target.value as "private" | "commercial")}>
              <option value="private">Private car</option>
              <option value="commercial">Commercial car</option>
            </select>
          </label>
          <label className="sj-label">
            FASTag barcode number (if any)
            <input className="sj-input mt-2" value={barcode} onChange={(e) => setBarcode(e.target.value)} />
          </label>
          <label className="sj-label">
            Delivery address
            <input className="sj-input mt-2" value={address} onChange={(e) => setAddress(e.target.value)} />
          </label>
          <label className="sj-label">
            Pincode
            <input className="sj-input mt-2" inputMode="numeric" maxLength={6} value={pincode} onChange={(e) => setPincode(e.target.value)} />
          </label>
        </div>
        <label className="sj-label">
          Car front number plate photo
          <input
            className="sj-input mt-2"
            type="file"
            accept="image/*"
            onChange={(e) => void onPhoto(e.target.files?.[0])}
          />
        </label>
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Selected number plate" className="h-24 w-24 rounded-xl object-cover" />
        ) : null}
        <figure className="w-40 overflow-hidden rounded-xl border border-[var(--sj-border)]">
          <Image
            src="/shop/car-plate-sample.jpg"
            alt="Sample front number plate photo"
            width={160}
            height={120}
            className="h-28 w-40 object-cover"
          />
          <figcaption className="px-2 py-1 text-xs text-[var(--sj-muted)]">Sample plate photo</figcaption>
        </figure>
      </section>

      <section className="sj-card space-y-4 p-5 sm:p-6">
        <h2 className="sj-h2">3. Cart and bill</h2>
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--sj-alt)] p-4">
          <div className="flex items-center gap-3">
            <Image src="/shop/bajaj-fastag.jpg" alt="Bajaj FASTag" width={80} height={56} className="h-14 w-20 rounded-lg object-cover" />
            <div>
              <p className="font-semibold">Bajaj FASTag</p>
              <p className="text-sm text-[var(--sj-muted)]">Private / Commercial car</p>
            </div>
          </div>
          <p className="text-lg font-bold">₹{shop.fastagPrice}</p>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--sj-alt)] p-4">
          <div className="flex items-center gap-3">
            <Image src="/shop/fastag-holder.jpg" alt="FASTag holder" width={80} height={56} className="h-14 w-20 rounded-lg object-cover" />
            <div>
              <p className="font-semibold">FASTag holder</p>
              <p className="text-sm text-[var(--sj-muted)]">Optional separate product</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold">₹{shop.holderPrice}</p>
            <button type="button" className="sj-btn-ghost mt-2" onClick={() => setAddHolder((value) => !value)}>
              {addHolder ? "Remove from cart" : "Add to cart"}
            </button>
          </div>
        </div>
        {deliveryOption === "delivery" ? (
          <div className="rounded-2xl bg-[var(--sj-alt)] p-4">
            <p className="font-semibold">Delivery</p>
            <p className="mt-1 text-sm text-[var(--sj-muted)]">
              In Surat, delivery is by Porter/Rapido. Outside Surat, courier tracking is shared after dispatch. Delivery charge is collected at delivery time.
            </p>
            <button
              type="button"
              className="sj-btn-ghost mt-3"
              onClick={() => {
                if (!navigator.geolocation) {
                  setError("Location was not found. Type the address and place the order.");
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
                  () => setError("Location was not found. Type the address and place the order."),
                  { timeout: 10000 },
                );
              }}
            >
              Use current location
            </button>
            {location ? (
              <p className="mt-2 text-sm font-medium">Location code: {location.code}</p>
            ) : null}
          </div>
        ) : null}
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between"><dt>Bajaj FASTag</dt><dd>₹{shop.fastagPrice}</dd></div>
          {addHolder ? <div className="flex justify-between"><dt>FASTag holder</dt><dd>₹{shop.holderPrice}</dd></div> : null}
          <div className="flex justify-between border-t border-[var(--sj-border)] pt-2 text-base font-semibold">
            <dt>Total bill</dt><dd>₹{total}</dd>
          </div>
        </dl>
      </section>

      <section className="sj-card space-y-4 p-5 sm:p-6">
        <h2 className="sj-h2">4. Place order</h2>
        <p className="text-sm text-[var(--sj-muted)]">
          Submit the order now. Payment can be confirmed by the shop. No customer ID is required.
        </p>
        <label className="flex items-start gap-3 text-sm leading-6">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4" />
          <span>
            I have read and agree to the{" "}
            <Link href="/privacy-policy" className="sj-link underline">Privacy Policy</Link>
            {" "}and{" "}
            <Link href="/terms" className="sj-link underline">Terms & Conditions</Link>.
          </span>
        </label>
        {error ? <p className="sj-alert-error">{error}</p> : null}
        <button type="submit" disabled={submitting} className="sj-btn w-full">
          {submitting ? "Placing order..." : "Create order"}
        </button>
      </section>
    </form>
  );
}
