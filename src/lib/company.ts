/**
 * Company and grievance details for the published website.
 *
 * Leave a field as `null` until the business team confirms it.
 * Do not copy details from another brand unless the legal entity is confirmed
 * to be the same operator of Shreeji FASTag.
 */
export const company = {
  brandName: "Shreeji FASTag Service",
  legalName: null as string | null,
  address: null as string | null,
  privacyEmail: null as string | null,
  phone: null as string | null,
  grievanceOfficerName: null as string | null,
  grievanceOfficerEmail: null as string | null,
  grievanceOfficerPhone: null as string | null,
  lastUpdated: "30 December 2026",
  lastUpdatedIso: "2026-12-30",
} as const;

export function displayOrPending(value: string | null, label: string): string {
  return value?.trim() ? value : `${label} — to be confirmed by the business team`;
}

export function isPending(value: string | null): boolean {
  return !value?.trim();
}
