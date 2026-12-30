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
