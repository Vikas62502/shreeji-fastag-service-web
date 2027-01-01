"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { apiFetch, extractApiError } from "@/lib/api";
import {
  BAJAJ_VEHICLE_CATEGORIES,
  DOC_TYPES,
  IMAGE_LABELS,
  STEP_LABELS,
  TAG_PREFIX,
  VEHICLE_TYPES,
  getRequiredImageKeys,
  isEmptyOrNA,
  normalizeValidateOtpResp,
  type ImageKey,
  type SignStatusData,
  type ValidateOtpResp,
  type WizardStepId,
} from "@/lib/bajaj";
import { shreejiMaster } from "@/lib/master";

type SessionUser = {
  id: number;
  name?: string;
  mobile_number?: string;
  role?: string;
  master_id?: number | null;
};

const VISIBLE_STEPS: WizardStepId[] = [
  "mobile",
  "otp",
  "customerReg",
  "imageGallery",
  "tagRegistration",
  "success",
];

const fieldClass = "sj-input mt-2";

export function BajajRegistrationWizard() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [step, setStep] = useState<WizardStepId>("mobile");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [mobileNo, setMobileNo] = useState("");
  const [isChassis, setIsChassis] = useState<0 | 1>(0);
  const [vehicleNo, setVehicleNo] = useState("");
  const [chassisNo, setChassisNo] = useState("");
  const [engineNo, setEngineNo] = useState("");
  const [vehicleCategory, setVehicleCategory] = useState("VC4");
  const [vehicleType, setVehicleType] = useState("LPV");
  const [agentCodes, setAgentCodes] = useState<string[]>([]);
  const [agentCode, setAgentCode] = useState("");
  const [tagSerialSuffix, setTagSerialSuffix] = useState("");
  const [tagSerialNo, setTagSerialNo] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [otp, setOtp] = useState("");
  const [validateOtpResp, setValidateOtpResp] = useState<ValidateOtpResp | null>(null);
  const [customerId, setCustomerId] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dob, setDob] = useState("");
  const [docType, setDocType] = useState(1);
  const [docNo, setDocNo] = useState("");
  const [expiryDate, setExpiryDate] = useState("");

  const [signStatus, setSignStatus] = useState<SignStatusData | null>(null);
  const [images, setImages] = useState<Partial<Record<ImageKey, File | null>>>({});

  const [chassis, setChassis] = useState("");
  const [engine, setEngine] = useState("");
  const [vehicleManuf, setVehicleManuf] = useState("");
  const [model, setModel] = useState("");
  const [color, setColor] = useState("");
  const [fuel, setFuel] = useState("");
  const [stateOfReg, setStateOfReg] = useState("");
  const [makers, setMakers] = useState<string[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState("");

  const progressIndex = useMemo(() => {
    if (step === "updateTagSerial") return 1;
    const idx = VISIBLE_STEPS.indexOf(step);
    return idx >= 0 ? idx : 0;
  }, [step]);

  const vehicleId = (isChassis === 0 ? vehicleNo : vehicleNo || chassisNo).toUpperCase();
  const requiredKeys = useMemo(() => getRequiredImageKeys(signStatus), [signStatus]);
  const vrn = useMemo(() => validateOtpResp?.vrnDetails || {}, [validateOtpResp]);
  const cust = validateOtpResp?.custDetails || {};
  const needsExpiry = docType === 2 || docType === 4;

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) return;
        const data = (await response.json()) as { user: SessionUser };
        setUser(data.user);
        if (data.user.mobile_number) {
          setMobileNo(data.user.mobile_number.replace(/\D/g, "").slice(-10));
        }
      })
      .catch(() => undefined);

    apiFetch<{ data?: Array<string | number> }>("/bajaj/getAgentList")
      .then((res) => {
        const codes = (res.data || []).map(String);
        setAgentCodes(codes);
        if (codes[0]) setAgentCode(codes[0]);
      })
      .catch((err) => setError(extractApiError(err)));
  }, []);

  function listFromResponse(res: Record<string, unknown>, keys: string[]) {
    const raw = keys.map((key) => res[key]).find((value) => Array.isArray(value)) || [];
    return (raw as unknown[]).map((item) =>
      typeof item === "string"
        ? item
        : String(
            (item as { name?: string; vehicleMake?: string; vehicleModel?: string }).name ||
              (item as { vehicleMake?: string }).vehicleMake ||
              (item as { vehicleModel?: string }).vehicleModel ||
              item,
          ),
    );
  }

  async function loadSignStatus(nextVehicleId: string) {
    try {
      const res = await apiFetch<{ data?: SignStatusData }>(
        `/bajaj/sign-status?vrn=${encodeURIComponent(nextVehicleId)}`,
      );
      setSignStatus(res.data || null);
    } catch (err) {
      setError(extractApiError(err));
    }
  }

  async function prepareTagRegistration(nextSessionId: string, details: typeof vrn) {
    setChassis(String(details.chassis || chassisNo || ""));
    setEngine(String(details.engine || engineNo || ""));
    setVehicleManuf(String(details.vehicleManuf || ""));
    setModel(String(details.model || ""));
    setColor(String(details.vehicleColour || ""));
    setFuel(String(details.vehicleDescriptor || ""));
    setStateOfReg(String(details.stateOfRegistration || ""));

    if (isEmptyOrNA(details.vehicleManuf) && nextSessionId) {
      try {
        const res = await apiFetch<Record<string, unknown>>("/bajaj/vehicleMakerList", {
          method: "POST",
          body: JSON.stringify({ sessionId: nextSessionId, isWithRSA: false }),
        });
        setMakers(listFromResponse(res, ["data", "vehicleMakerList", "makers"]));
      } catch (err) {
        setError(extractApiError(err));
      }
    }

    if (isEmptyOrNA(details.model) && details.vehicleManuf && nextSessionId) {
      await loadModels(String(details.vehicleManuf));
    }
  }

  async function loadModels(make: string) {
    if (!isEmptyOrNA(vrn.model) || !make || !sessionId) return;
    try {
      const res = await apiFetch<Record<string, unknown>>("/bajaj/vehicleModelList", {
        method: "POST",
        body: JSON.stringify({ sessionId, vehicleMake: make, isWithRSA: false }),
      });
      setModels(listFromResponse(res, ["data", "vehicleModelList", "models"]));
    } catch (err) {
      setError(extractApiError(err));
    }
  }

  function resetFlow() {
    setStep("mobile");
    setError("");
    setMobileNo("");
    setIsChassis(0);
    setVehicleNo("");
    setChassisNo("");
    setEngineNo("");
    setTagSerialSuffix("");
    setTagSerialNo("");
    setSessionId("");
    setOtp("");
    setValidateOtpResp(null);
    setCustomerId("");
    setImages({});
    setSuccessMessage("");
  }

  async function sendOtp(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!user?.id) {
      setError("Sign in again to register a FASTag.");
      return;
    }
    if (!/^\d{10}$/.test(mobileNo)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    if (isChassis === 0 && !vehicleNo.trim()) {
      setError("Enter vehicle number.");
      return;
    }
    if (isChassis === 1 && !chassisNo.trim()) {
      setError("Enter chassis number.");
      return;
    }
    if (engineNo.trim().length < 5) {
      setError("Enter last 5 digits of engine number.");
      return;
    }
    if (!agentCode) {
      setError("Select barcode middle.");
      return;
    }
    if (tagSerialSuffix.replace(/\D/g, "").length !== 7) {
      setError("Tag serial suffix must be 7 digits.");
      return;
    }

    const serial = `${TAG_PREFIX}-${agentCode}-${tagSerialSuffix.replace(/\D/g, "")}`;
    setBusy(true);
    try {
      const res = await apiFetch<Record<string, unknown>>("/bajaj/sendOtp", {
        method: "POST",
        body: JSON.stringify({
          requestId: "",
          channel: "",
          agentId: user?.id || shreejiMaster.id,
          vehicleNo: isChassis === 0 ? vehicleNo.trim().toUpperCase() : "",
          chassisNo: isChassis === 1 ? chassisNo.trim().toUpperCase() : "",
          engineNo: engineNo.trim().toUpperCase(),
          mobileNo,
          tagSerialNo: serial,
          reqType: "REG",
          resend: 0,
          isChassis,
          isWithRSA: false,
          udf1: "",
          udf2: "",
          udf3: "",
          udf4: "",
          udf5: "",
          vehicleCategory,
        }),
      });

      const code = res.code ?? (res.error as { code?: string | number } | undefined)?.code;
      if (code === 167 || code === "167") {
        setError(String(res.message || res.msg || "Order / tag inventory error (167)"));
        return;
      }
      if (code === 166 || code === "166") {
        setError(String(res.message || res.msg || "Wallet top-up may be required (166)"));
        return;
      }

      const nextSession =
        (res.validateCustResp as { sessionId?: string } | undefined)?.sessionId ||
        (res.sessionId as string | undefined) ||
        ((res.data as { validateCustResp?: { sessionId?: string }; sessionId?: string } | undefined)
          ?.validateCustResp?.sessionId) ||
        ((res.data as { sessionId?: string } | undefined)?.sessionId);

      if (!nextSession) {
        setError(String(res.message || res.msg || "sessionId missing in sendOtp response"));
        return;
      }

      setTagSerialNo(serial);
      setSessionId(String(nextSession));
      setStep("otp");
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!/^\d{6}$/.test(otp)) {
      setError("Enter a valid 6-digit OTP.");
      return;
    }
    setBusy(true);
    try {
      const res = await apiFetch<Record<string, unknown>>("/bajaj/validateOtp", {
        method: "POST",
        body: JSON.stringify({
          otp,
          sessionId,
          isWithRSA: false,
          vehicleNumber: (isChassis === 0 ? vehicleNo : chassisNo || vehicleNo).toUpperCase(),
          tagSerialNo,
        }),
      });
      const normalized = normalizeValidateOtpResp(res);
      setValidateOtpResp(normalized);
      setCustomerId(
        String(
          normalized.custDetails?.customerId ||
            (normalized.custDetails as { id?: string | number } | undefined)?.id ||
            res.customerId ||
            "",
        ),
      );
      setFirstName(String(normalized.custDetails?.name || "").toUpperCase());
      setLastName(String(normalized.custDetails?.lastName || "").toUpperCase());
      if (normalized.vahanVehicleClassIDMatches === false) {
        setStep("updateTagSerial");
      } else if (normalized.custDetails?.walletStatus === "Active") {
        setStep("imageGallery");
        await loadSignStatus(
          (isChassis === 0 ? vehicleNo : vehicleNo || chassisNo).toUpperCase(),
        );
      } else {
        setStep("customerReg");
      }
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setBusy(false);
    }
  }

  function continueAfterSerial(event: FormEvent) {
    event.preventDefault();
    if (!tagSerialNo.trim()) {
      setError("Enter updated tag serial number.");
      return;
    }
    setError("");
    const nextStep =
      validateOtpResp?.custDetails?.walletStatus === "Active" ? "imageGallery" : "customerReg";
    setStep(nextStep);
    if (nextStep === "imageGallery") {
      void loadSignStatus(vehicleId);
    }
  }

  async function createWallet(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!firstName.trim() || !lastName.trim()) {
      setError("Enter first and last name.");
      return;
    }
    if (!/^\d{2}-\d{2}-\d{4}$/.test(dob)) {
      setError("DOB must be DD-MM-YYYY.");
      return;
    }
    if (!docNo.trim()) {
      setError("Enter document number.");
      return;
    }
    if (needsExpiry && !/^\d{2}-\d{2}-\d{4}$/.test(expiryDate)) {
      setError("Expiry date must be DD-MM-YYYY.");
      return;
    }
    setBusy(true);
    try {
      await apiFetch("/bajaj/createWallet", {
        method: "POST",
        body: JSON.stringify({
          isWithRSA: false,
          sessionId,
          custDetails: {
            name: firstName.trim().toUpperCase(),
            lastName: lastName.trim().toUpperCase(),
            mobileNo,
            dob,
            doc: [
              {
                docType,
                docNo: docNo.trim().toUpperCase(),
                expiryDate: needsExpiry ? expiryDate : "",
              },
            ],
            udf1: "",
            udf2: "",
            udf3: "",
            udf4: "",
            udf5: "",
          },
        }),
      });
      setStep("imageGallery");
      await loadSignStatus(vehicleId);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setBusy(false);
    }
  }

  async function uploadDocuments(event: FormEvent) {
    event.preventDefault();
    setError("");
    for (const key of requiredKeys) {
      if (!images[key]) {
        setError(`Please upload ${IMAGE_LABELS[key]}.`);
        return;
      }
    }
    const resolvedCustomerId =
      customerId ||
      String(cust.customerId || "") ||
      String(cust.walletId || "");
    if (!resolvedCustomerId) {
      setError("customerId missing.");
      return;
    }
    const formData = new FormData();
    requiredKeys.forEach((key) => {
      const file = images[key];
      if (file) formData.append(key, file);
    });
    formData.append("sessionId", sessionId);
    formData.append("customerId", resolvedCustomerId);
    formData.append("vehicleId", vehicleId);
    formData.append("isWithRSA", "false");
    formData.append("requiredImageTypes", JSON.stringify(requiredKeys));

    setBusy(true);
    try {
      await apiFetch("/bajaj/uploadAllDocuments", {
        method: "POST",
        body: formData,
      });
      await prepareTagRegistration(sessionId, vrn);
      setStep("tagRegistration");
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setBusy(false);
    }
  }

  async function registerTag(event: FormEvent) {
    event.preventDefault();
    if (!user?.id) {
      setError("Sign in again to register a FASTag.");
      return;
    }
    setError("");
    const toNum = (value: unknown) => {
      const n = Number(value);
      return Number.isFinite(n) ? n : 0;
    };
    const rechargeAmount = String(vrn.rechargeAmount ?? "0");
    const securityDeposit = String(vrn.securityDeposit ?? "0");
    const tagCost = String(vrn.tagCost ?? "0");
    const repTagCost = String(vrn.repTagCost ?? "0");
    const debitAmt = String(
      toNum(rechargeAmount) + toNum(repTagCost) + toNum(securityDeposit) + toNum(tagCost),
    );

    setBusy(true);
    try {
      const res = await apiFetch<Record<string, unknown>>("/bajaj/registerFastag", {
        method: "POST",
        body: JSON.stringify({
          regDetails: { sessionId },
          isWithRSA: false,
          agentId: user?.id || shreejiMaster.id,
          masterId: shreejiMaster.id,
          agentName: user?.name || shreejiMaster.name,
          vrnDetails: {
            vrn: (isChassis === 0 ? vehicleNo : vehicleNo || "").toUpperCase(),
            chassis: chassis.toUpperCase(),
            engine: engine.toUpperCase(),
            vehicleManuf,
            model,
            vehicleColour: color,
            type: String(vrn.type || (vehicleType === "LGV" ? "LGV" : "LMV")),
            status: "Active",
            npciStatus: "Active",
            isCommercial: String(vrn.isCommercial ?? (vehicleType === "LGV" ? "true" : "false")),
            tagVehicleClassID: String(vrn.tagVehicleClassID || vehicleCategory),
            npciVehicleClassID: String(vrn.npciVehicleClassID || ""),
            vehicleType: String(
              vrn.vehicleType || (vehicleType === "LGV" ? "Goods Carrier" : "Motor Car"),
            ),
            rechargeAmount,
            securityDeposit,
            tagCost,
            debitAmt,
            vehicleDescriptor: fuel,
            isNationalPermit: String(vrn.isNationalPermit ?? "2"),
            permitExpiryDate: String(vrn.permitExpiryDate || ""),
            stateOfRegistration: stateOfReg,
          },
          custDetails: {
            name: String(cust.name || firstName || ""),
            mobileNo,
            walletId: String(cust.walletId || ""),
          },
          fasTagDetails: {
            serialNo: tagSerialNo,
            tid: "",
            udf1: isChassis === 1 ? "2" : String(user?.id || shreejiMaster.id),
            udf2: "",
            udf3: "",
            udf4: "",
            udf5: "",
          },
        }),
      });
      setSuccessMessage(String(res.message || res.msg || "FASTag registered successfully"));
      setStep("success");
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="sj-card p-3 sm:p-5">
        <div className="-mx-1 flex max-w-full gap-2 overflow-x-auto px-1 pb-1">
          {VISIBLE_STEPS.map((id, index) => (
            <div key={id} className="flex shrink-0 items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm ${
                  index <= progressIndex
                    ? "bg-gradient-to-r from-[#3B2F7E] to-[#14B8A6] text-white"
                    : "bg-[var(--sj-alt)] text-[var(--sj-muted)]"
                }`}
              >
                {index + 1}
              </div>
              <span className={`text-sm ${index === progressIndex ? "font-semibold text-[var(--sj-text)]" : "hidden text-[var(--sj-muted)] sm:inline"}`}>
                {STEP_LABELS[id]}
              </span>
            </div>
          ))}
        </div>
        {step === "updateTagSerial" ? (
          <p className="sj-alert-warning mt-3">
            NPCI class mismatch — update tag serial before continuing.
          </p>
        ) : null}
      </div>

      <div className="sj-card p-4 md:p-6">
        {error ? (
          <p className="sj-alert-error mb-4">
            {error}
          </p>
        ) : null}

        {step === "mobile" ? (
          <form onSubmit={sendOtp} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <h2 className="sj-h2 md:col-span-2">Mobile Verification</h2>
            <p className="text-sm text-[var(--sj-muted)] md:col-span-2">
              Enter customer and Bajaj tag details to send OTP. The tag must be in your inventory.
            </p>
            <label className="text-sm font-medium">
              Customer Mobile Number
              <input className={fieldClass} value={mobileNo} onChange={(e) => setMobileNo(e.target.value.replace(/\D/g, "").slice(0, 10))} />
            </label>
            <div>
              <p className="text-sm font-medium">Register By</p>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <button type="button" onClick={() => setIsChassis(0)} className={`min-h-11 flex-1 rounded-full px-3 py-2 text-sm ${isChassis === 0 ? "bg-gradient-to-r from-[#3B2F7E] to-[#14B8A6] text-white" : "border border-[var(--sj-border)]"}`}>
                  Vehicle Number
                </button>
                <button type="button" onClick={() => setIsChassis(1)} className={`min-h-11 flex-1 rounded-full px-3 py-2 text-sm ${isChassis === 1 ? "bg-gradient-to-r from-[#3B2F7E] to-[#14B8A6] text-white" : "border border-[var(--sj-border)]"}`}>
                  Chassis Number
                </button>
              </div>
            </div>
            {isChassis === 0 ? (
              <label className="text-sm font-medium">
                Vehicle Number
                <input className={`${fieldClass} uppercase`} value={vehicleNo} onChange={(e) => setVehicleNo(e.target.value.toUpperCase())} />
              </label>
            ) : (
              <label className="text-sm font-medium">
                Chassis Number
                <input className={`${fieldClass} uppercase`} value={chassisNo} onChange={(e) => setChassisNo(e.target.value.toUpperCase())} />
              </label>
            )}
            <label className="text-sm font-medium">
              Engine Number (last 5)
              <input className={`${fieldClass} uppercase`} value={engineNo} maxLength={5} onChange={(e) => setEngineNo(e.target.value.toUpperCase().slice(0, 5))} />
            </label>
            <label className="text-sm font-medium">
              Vehicle Class
              <select className={fieldClass} value={vehicleCategory} onChange={(e) => setVehicleCategory(e.target.value)}>
                {BAJAJ_VEHICLE_CATEGORIES.map((vc) => (
                  <option key={vc} value={vc}>{vc}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Vehicle Type
              <select className={fieldClass} value={vehicleType} onChange={(e) => setVehicleType(e.target.value)}>
                {VEHICLE_TYPES.map((vt) => (
                  <option key={vt.value} value={vt.value}>{vt.label}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Barcode middle
              <select className={fieldClass} value={agentCode} onChange={(e) => setAgentCode(e.target.value)}>
                <option value="">Select Barcode middle</option>
                {agentCodes.map((code) => (
                  <option key={code} value={code}>{code}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Tag Serial (last 7 digits)
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="text-sm text-[var(--sj-muted)]">{TAG_PREFIX}-{agentCode || "XXX"}-</span>
                <input className={`${fieldClass.replace("mt-2 ", "")} min-w-0 flex-1`} value={tagSerialSuffix} maxLength={7} onChange={(e) => setTagSerialSuffix(e.target.value.replace(/\D/g, "").slice(0, 7))} />
              </div>
            </label>
            <div className="md:col-span-2 flex justify-end">
              <button type="submit" disabled={busy} className="sj-btn w-full sm:w-auto">
                {busy ? "Sending OTP..." : "Send OTP"}
              </button>
            </div>
          </form>
        ) : null}

        {step === "otp" ? (
          <form onSubmit={verifyOtp} className="max-w-md space-y-4">
            <h2 className="sj-h2">Verify OTP</h2>
            <p className="text-sm text-[var(--sj-muted)]">OTP sent to {mobileNo}.</p>
            <label className="text-sm font-medium">
              6-digit OTP
              <input className={`${fieldClass} text-center tracking-widest`} value={otp} maxLength={6} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} />
            </label>
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <button type="button" onClick={() => setStep("mobile")} className="sj-btn-ghost w-full sm:w-auto">Back</button>
              <button type="submit" disabled={busy} className="sj-btn w-full sm:w-auto">
                {busy ? "Verifying..." : "Verify OTP"}
              </button>
            </div>
          </form>
        ) : null}

        {step === "updateTagSerial" ? (
          <form onSubmit={continueAfterSerial} className="max-w-xl space-y-4">
            <h2 className="sj-h2">Update Tag Serial</h2>
            <p className="sj-alert-warning">
              {validateOtpResp?.npciVehicleClassIDMatchesMessage || "NPCI vehicle class does not match. Update tag serial before continuing."}
            </p>
            <label className="text-sm font-medium">
              Tag Serial Number
              <input className={`${fieldClass} uppercase`} value={tagSerialNo} onChange={(e) => setTagSerialNo(e.target.value.toUpperCase())} />
            </label>
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <button type="button" onClick={() => setStep("otp")} className="sj-btn-ghost w-full sm:w-auto">Back</button>
              <button type="submit" className="sj-btn w-full sm:w-auto">Continue</button>
            </div>
          </form>
        ) : null}

        {step === "customerReg" ? (
          <form onSubmit={createWallet} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <h2 className="sj-h2 md:col-span-2">Customer Registration</h2>
            <p className="text-sm text-[var(--sj-muted)] md:col-span-2">Wallet is not Active. Create wallet before uploading images.</p>
            <label className="text-sm font-medium">Mobile<input className={fieldClass} value={mobileNo} readOnly /></label>
            <label className="text-sm font-medium">First Name<input className={`${fieldClass} uppercase`} value={firstName} onChange={(e) => setFirstName(e.target.value.toUpperCase())} /></label>
            <label className="text-sm font-medium">Last Name<input className={`${fieldClass} uppercase`} value={lastName} onChange={(e) => setLastName(e.target.value.toUpperCase())} /></label>
            <label className="text-sm font-medium">DOB (DD-MM-YYYY)<input className={fieldClass} value={dob} onChange={(e) => setDob(e.target.value)} placeholder="DD-MM-YYYY" /></label>
            <label className="text-sm font-medium">
              Document Type
              <select className={fieldClass} value={docType} onChange={(e) => setDocType(Number(e.target.value))}>
                {DOC_TYPES.map((doc) => (
                  <option key={doc.value} value={doc.value}>{doc.label}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">Document Number<input className={`${fieldClass} uppercase`} value={docNo} onChange={(e) => setDocNo(e.target.value.toUpperCase())} /></label>
            {needsExpiry ? (
              <label className="text-sm font-medium">Expiry Date (DD-MM-YYYY)<input className={fieldClass} value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} /></label>
            ) : null}
            <div className="md:col-span-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <button type="button" onClick={() => setStep("otp")} className="sj-btn-ghost w-full sm:w-auto">Back</button>
              <button type="submit" disabled={busy} className="sj-btn w-full sm:w-auto">
                {busy ? "Creating wallet..." : "Create Wallet"}
              </button>
            </div>
          </form>
        ) : null}

        {step === "imageGallery" ? (
          <form onSubmit={uploadDocuments} className="space-y-4">
            <h2 className="sj-h2">Image Gallery</h2>
            <p className="text-sm text-[var(--sj-muted)]">Upload required documents for {vehicleId}.</p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {requiredKeys.map((key) => (
                <label key={key} className="rounded-[18px] border border-[var(--sj-border)] bg-[var(--sj-service)] p-4 text-sm font-medium">
                  {IMAGE_LABELS[key]}
                  <input
                    type="file"
                    accept="image/*"
                    className="mt-2 block w-full text-sm"
                    onChange={(e) => setImages((current) => ({ ...current, [key]: e.target.files?.[0] || null }))}
                  />
                  {images[key] ? <p className="mt-2 text-xs text-[var(--sj-accent-teal)]">{images[key]?.name}</p> : null}
                </label>
              ))}
            </div>
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <button type="button" onClick={() => setStep(cust.walletStatus === "Active" ? "otp" : "customerReg")} className="sj-btn-ghost w-full sm:w-auto">Back</button>
              <button type="submit" disabled={busy} className="sj-btn w-full sm:w-auto">
                {busy ? "Uploading..." : "Upload & Continue"}
              </button>
            </div>
          </form>
        ) : null}

        {step === "tagRegistration" ? (
          <form onSubmit={registerTag} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <h2 className="sj-h2 md:col-span-2">Tag Registration</h2>
            <label className="text-sm font-medium">VRN<input className={fieldClass} value={vehicleId} readOnly /></label>
            <label className="text-sm font-medium">Tag Serial<input className={fieldClass} value={tagSerialNo} readOnly /></label>
            <label className="text-sm font-medium">Chassis<input className={`${fieldClass} uppercase`} value={chassis} onChange={(e) => setChassis(e.target.value.toUpperCase())} /></label>
            <label className="text-sm font-medium">Engine<input className={`${fieldClass} uppercase`} value={engine} onChange={(e) => setEngine(e.target.value.toUpperCase())} /></label>
            <label className="text-sm font-medium">
              Manufacturer
              {makers.length > 0 ? (
                <select
                  className={fieldClass}
                  value={vehicleManuf}
                  onChange={(e) => {
                    setVehicleManuf(e.target.value);
                    void loadModels(e.target.value);
                  }}
                >
                  <option value="">Select maker</option>
                  {makers.map((maker) => <option key={maker} value={maker}>{maker}</option>)}
                </select>
              ) : (
                <input
                  className={fieldClass}
                  value={vehicleManuf}
                  onChange={(e) => {
                    setVehicleManuf(e.target.value);
                    void loadModels(e.target.value);
                  }}
                />
              )}
            </label>
            <label className="text-sm font-medium">
              Model
              {models.length > 0 ? (
                <select className={fieldClass} value={model} onChange={(e) => setModel(e.target.value)}>
                  <option value="">Select model</option>
                  {models.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              ) : (
                <input className={fieldClass} value={model} onChange={(e) => setModel(e.target.value)} />
              )}
            </label>
            <label className="text-sm font-medium">Colour<input className={fieldClass} value={color} onChange={(e) => setColor(e.target.value)} /></label>
            <label className="text-sm font-medium">Fuel / Descriptor<input className={fieldClass} value={fuel} onChange={(e) => setFuel(e.target.value)} /></label>
            <label className="text-sm font-medium">State of Registration<input className={fieldClass} value={stateOfReg} onChange={(e) => setStateOfReg(e.target.value)} /></label>
            <label className="text-sm font-medium">Customer<input className={fieldClass} value={`${cust.name || firstName} / ${mobileNo}`} readOnly /></label>
            <div className="md:col-span-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <button type="button" onClick={() => setStep("imageGallery")} className="sj-btn-ghost w-full sm:w-auto">Back to Gallery</button>
              <button type="submit" disabled={busy} className="sj-btn w-full sm:w-auto">
                {busy ? "Registering..." : "Register FASTag"}
              </button>
            </div>
          </form>
        ) : null}

        {step === "success" ? (
          <div className="py-10 text-center">
            <h2 className="sj-h1">Registration Successful</h2>
            <p className="mt-3 text-[var(--sj-muted)]">{successMessage}</p>
            <p className="mt-4 text-sm text-[var(--sj-muted)]">Tag: {tagSerialNo}</p>
            <p className="text-sm text-[var(--sj-muted)]">Mobile: {mobileNo}</p>
            <p className="text-sm text-[var(--sj-muted)]">VRN: {vehicleNo || chassisNo}</p>
            <button type="button" onClick={resetFlow} className="sj-btn mt-6">
              Start New Registration
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
