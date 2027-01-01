import { cookies } from "next/headers";
import {
  REFRESH_COOKIE,
  TOKEN_COOKIE,
  USER_COOKIE,
  backendApiUrl,
  getSessionToken,
  getSessionUser,
  type SessionUser,
} from "@/lib/backend";
import {
  findCustomerById,
  readCustomerSession,
  type PublicCustomer,
} from "@/lib/customers";
import { isShreejiStaff } from "@/lib/master";

export const CUSTOMER_COOKIE = "shreeji_customer";

export type AppSession =
  | { kind: "master"; user: SessionUser; token: string }
  | { kind: "customer"; user: PublicCustomer };

export function isJwtExpired(token: string | undefined, skewMs = 30_000): boolean {
  if (!token) return true;
  try {
    const payload = token.split(".")[1];
    if (!payload) return true;
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString()) as {
      exp?: number;
    };
    return !decoded.exp || decoded.exp * 1000 <= Date.now() + skewMs;
  } catch {
    return true;
  }
}

export async function getRefreshToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(REFRESH_COOKIE)?.value;
}

export async function refreshMasterAccessToken(): Promise<{
  token: string;
  refreshToken?: string;
} | null> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return null;

  const response = await fetch(backendApiUrl("/auth/refresh-token"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  if (!response.ok) return null;
  const data = (await response.json()) as {
    accessToken?: string;
    token?: string;
    refreshToken?: string;
  };
  const token = data.accessToken || data.token;
  if (!token) return null;
  return { token, refreshToken: data.refreshToken };
}

export async function getAppSession(): Promise<AppSession | null> {
  const token = await getSessionToken();
  const master = await getSessionUser();
  const refreshToken = await getRefreshToken();
  if (isShreejiStaff(master) && master && (token || refreshToken)) {
    return { kind: "master", user: master, token: token || "" };
  }

  const store = await cookies();
  const customerId = readCustomerSession(store.get(CUSTOMER_COOKIE)?.value);
  if (!customerId) return null;
  const customer = await findCustomerById(customerId);
  if (!customer) return null;
  return { kind: "customer", user: customer };
}

export function sessionPublicUser(session: AppSession) {
  if (session.kind === "master") {
    return {
      id: session.user.id,
      name: session.user.name,
      email_id: session.user.email_id,
      mobile_number: session.user.mobile_number,
      role: session.user.role || "master",
      master_id: session.user.master_id ?? null,
    };
  }
  return {
    id: session.user.id,
    name: session.user.name,
    email_id: session.user.email,
    mobile_number: session.user.mobile,
    role: "customer" as const,
    customerCode: session.user.customerCode,
    address: session.user.address,
    city: session.user.city,
    state: session.user.state,
    pincode: session.user.pincode,
  };
}

export { TOKEN_COOKIE, USER_COOKIE };
