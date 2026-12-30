import { NextResponse } from "next/server";
import { TOKEN_COOKIE, REFRESH_COOKIE, cookieOptions, getSessionToken } from "@/lib/backend";
import {
  getAppSession,
  isJwtExpired,
  refreshMasterAccessToken,
  sessionPublicUser,
} from "@/lib/session";

export async function GET() {
  let session = await getAppSession();
  let refreshed: { token: string; refreshToken?: string } | null = null;

  if (session?.kind === "master" && isJwtExpired(await getSessionToken())) {
    refreshed = await refreshMasterAccessToken();
    if (!refreshed) {
      return NextResponse.json({ user: null }, { status: 401 });
    }
    session = await getAppSession();
  }

  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  const result = NextResponse.json({ user: sessionPublicUser(session) });
  if (refreshed) {
    result.cookies.set(TOKEN_COOKIE, refreshed.token, cookieOptions(7 * 24 * 60 * 60));
    if (refreshed.refreshToken) {
      result.cookies.set(
        REFRESH_COOKIE,
        refreshed.refreshToken,
        cookieOptions(7 * 24 * 60 * 60),
      );
    }
  }
  return result;
}
