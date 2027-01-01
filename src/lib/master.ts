/**
 * This Shreeji FASTag site is scoped to one master account.
 * Customer registration, tag issue, wallet, and transactions all use this master.
 */
export const shreejiMaster = {
  id: 3097,
  code: "MAS000025",
  name: "Bhavesh Lakhani",
  mobile: "9879443673",
  email: "shreejipan@yahoo.com",
  city: "Surat",
  state: "GUJARAT",
} as const;

export function isShreejiMaster(
  user: { id?: number; role?: string } | null | undefined,
): boolean {
  return Number(user?.id) === shreejiMaster.id && user?.role === "master";
}

export function isStaffRole(role?: string | null): boolean {
  return role === "master" || role === "agent" || role === "sub-master";
}

export function isShreejiStaff(
  user:
    | { id?: number; role?: string; master_id?: number | null }
    | null
    | undefined,
): boolean {
  if (!user?.id || !isStaffRole(user.role)) return false;
  if (isShreejiMaster(user)) return true;
  return Number(user.master_id) === shreejiMaster.id;
}

export function resolveMasterLoginEmail(identifier: string): string | null {
  const value = identifier.trim();
  if (!value) return null;
  if (value.toLowerCase() === shreejiMaster.email.toLowerCase()) {
    return shreejiMaster.email;
  }
  const digits = value.replace(/\D/g, "");
  if (digits === shreejiMaster.mobile) {
    return shreejiMaster.email;
  }
  return null;
}
