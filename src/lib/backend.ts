import { cookies } from "next/headers";

export const TOKEN_COOKIE = "shreeji_token";
export const REFRESH_COOKIE = "shreeji_refresh";
export const USER_COOKIE = "shreeji_user";

export type SessionUser = {
  id: number;
  name?: string;
  email_id?: string;
  mobile_number?: string;
  role?: string;
  master_id?: number | null;
};

export function getBackendUrl(): string {
  return (process.env.BACKEND_URL || "http://localhost:3001")
    .replace(/\/$/, "")
    .replace(/\/v1\/api$/i, "");
}

export function backendApiUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${getBackendUrl()}/v1/api${normalized}`;
}

export async function getSessionToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(TOKEN_COOKIE)?.value;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const raw = store.get(USER_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
}

export function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export function publicUser(user: Record<string, unknown> | null | undefined): SessionUser | null {
  const id = Number(user?.id);
  if (!user || !Number.isFinite(id)) return null;
  return {
    id,
    name: typeof user.name === "string" ? user.name : undefined,
    email_id: typeof user.email_id === "string" ? user.email_id : undefined,
    mobile_number:
      typeof user.mobile_number === "string" ? user.mobile_number : undefined,
    role: typeof user.role === "string" ? user.role : undefined,
    master_id:
      user.master_id === null
        ? null
        : Number.isFinite(Number(user.master_id))
          ? Number(user.master_id)
          : undefined,
  };
}
