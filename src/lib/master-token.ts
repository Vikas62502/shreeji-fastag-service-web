import { backendApiUrl, getSessionToken, getSessionUser } from "@/lib/backend";
import { isShreejiMaster, shreejiMaster } from "@/lib/master";
import { isJwtExpired } from "@/lib/session";

let cachedToken: { value: string; expiresAt: number } | null = null;

export async function getMasterBackendToken(): Promise<string | null> {
  const sessionToken = await getSessionToken();
  const sessionUser = await getSessionUser();
  if (sessionToken && isShreejiMaster(sessionUser) && !isJwtExpired(sessionToken)) {
    return sessionToken;
  }

  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.value;
  }

  const password = process.env.MASTER_PASSWORD;
  if (!password) return null;

  const response = await fetch(backendApiUrl("/login/adminMasterLogin"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-App-Name": "Shreeji Master",
    },
    body: JSON.stringify({
      email: shreejiMaster.email,
      password,
    }),
  });
  if (!response.ok) return null;
  const data = (await response.json()) as { token?: string };
  if (!data.token) return null;
  cachedToken = {
    value: data.token,
    expiresAt: Date.now() + 10 * 60 * 1000,
  };
  return data.token;
}
