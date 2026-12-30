export const BAJAJ_VEHICLE_CATEGORIES = [
  "VC4",
  "VC5",
  "VC6",
  "VC7",
  "VC8",
  "VC9",
  "VC10",
  "VC11",
  "VC12",
  "VC13",
  "VC15",
  "VC16",
  "VC17",
  "VC20",
] as const;

export const VEHICLE_TYPES = [
  { value: "LPV", label: "LPV (Passenger)" },
  { value: "LGV", label: "LGV (Goods)" },
] as const;

export const DOC_TYPES = [
  { value: 1, label: "PAN" },
  { value: 2, label: "Driving License" },
  { value: 3, label: "Voter ID" },
  { value: 4, label: "Passport" },
] as const;

export const IMAGE_KEYS = [
  "RCFRONT",
  "RCBACK",
  "VEHICLEFRONT",
  "VEHICLESIDE",
  "TAGAFFIX",
] as const;

export type ImageKey = (typeof IMAGE_KEYS)[number];

export const IMAGE_LABELS: Record<ImageKey, string> = {
  RCFRONT: "RC Front",
  RCBACK: "RC Back",
  VEHICLEFRONT: "Vehicle Front",
  VEHICLESIDE: "Vehicle Side",
  TAGAFFIX: "Tag Affixed",
};

export const TAG_PREFIX = "608268";

export type WizardStepId =
  | "mobile"
  | "otp"
  | "updateTagSerial"
  | "customerReg"
  | "imageGallery"
  | "tagRegistration"
  | "success";

export const STEP_LABELS: Record<WizardStepId, string> = {
  mobile: "Mobile Verification",
  otp: "OTP Verify",
  updateTagSerial: "Update Tag Serial",
  customerReg: "Customer Registration",
  imageGallery: "Image Gallery",
  tagRegistration: "Tag Registration",
  success: "Success",
};

export type SignStatusData = {
  isSignGSuccess?: boolean;
  isSignGFail?: boolean;
  isValidNpciVehicleClassID?: boolean;
  isValidRtoStatus?: boolean;
};

export type CustDetails = {
  name?: string;
  lastName?: string;
  mobileNo?: string;
  walletStatus?: string;
  walletId?: string;
  customerId?: string | number;
  dob?: string;
  [key: string]: unknown;
};

export type VrnDetails = {
  vrn?: string;
  chassis?: string;
  engine?: string;
  vehicleManuf?: string;
  model?: string;
  vehicleColour?: string;
  type?: string;
  isCommercial?: string | boolean;
  tagVehicleClassID?: string;
  npciVehicleClassID?: string;
  vehicleType?: string;
  rechargeAmount?: string | number;
  securityDeposit?: string | number;
  tagCost?: string | number;
  repTagCost?: string | number;
  vehicleDescriptor?: string;
  isNationalPermit?: string;
  permitExpiryDate?: string;
  stateOfRegistration?: string;
  [key: string]: unknown;
};

export type ValidateOtpResp = {
  sessionId?: string;
  vahanVehicleClassIDMatches?: boolean;
  npciVehicleClassIDMatchesMessage?: string;
  expectedVehicleClassID?: string;
  custDetails?: CustDetails;
  vrnDetails?: VrnDetails;
  [key: string]: unknown;
};

export function normalizeValidateOtpResp(raw: unknown): ValidateOtpResp {
  const source = (raw || {}) as Record<string, unknown>;
  const resp = {
    ...((source.validateOtpResp as ValidateOtpResp) || source),
  } as ValidateOtpResp;
  const nested = resp.vrnDetails?.custDetails as CustDetails | undefined;
  if (!resp.custDetails && nested) {
    resp.custDetails = nested;
  }
  return resp;
}

export function getRequiredImageKeys(signStatus?: SignStatusData | null): ImageKey[] {
  if (!signStatus) {
    return [...IMAGE_KEYS];
  }
  if (signStatus.isValidNpciVehicleClassID === false) {
    return [...IMAGE_KEYS];
  }
  if (signStatus.isSignGSuccess) {
    return ["VEHICLEFRONT"];
  }
  if (signStatus.isSignGFail) {
    return ["VEHICLEFRONT", "RCFRONT", "RCBACK"];
  }
  return [...IMAGE_KEYS];
}

export function isEmptyOrNA(value?: string | number | null) {
  if (value === undefined || value === null) return true;
  const text = String(value).trim();
  return !text || text.toUpperCase() === "NA";
}
