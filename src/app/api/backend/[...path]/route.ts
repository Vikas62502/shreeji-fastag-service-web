import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import {
  REFRESH_COOKIE,
  TOKEN_COOKIE,
  backendApiUrl,
  cookieOptions,
  getSessionUser,
} from "@/lib/backend";
import { isShreejiStaff, shreejiMaster } from "@/lib/master";
import { getMasterBackendToken } from "@/lib/master-token";
import { getAppSession, isJwtExpired } from "@/lib/session";

async function refreshAccessToken(): Promise<{
  token: string;
  refreshToken?: string;
} | null> {
  const store = await cookies();
  const refreshToken = store.get(REFRESH_COOKIE)?.value;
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

function rewriteMasterPath(path: string[], staffId: number): string[] {
  const joined = path.join("/");
  if (/^reports\/reports\/agent\/\d+$/.test(joined)) {
    return ["reports", "reports", "agent", String(staffId)];
  }
  if (/^wallet\/agent\/walletBalance\/\d+$/.test(joined)) {
    return ["wallet", "agent", "walletBalance", String(staffId)];
  }
  if (/^wallet\/transactions\/agent\/\d+$/.test(joined)) {
    return ["wallet", "transactions", "agent", String(staffId)];
  }
  if (/^wallet\/transactions\/master-get\/\d+$/.test(joined)) {
    return ["wallet", "transactions", "master-get", String(shreejiMaster.id)];
  }
  return path;
}

function rewriteMasterBody(
  path: string[],
  body: ArrayBuffer | undefined,
  contentType: string | null,
  staffId: number,
  staffName?: string,
): ArrayBuffer | string | undefined {
  if (!body || body.byteLength === 0) return body;
  if (!contentType?.includes("application/json")) return body;

  try {
    const parsed = JSON.parse(new TextDecoder().decode(body)) as Record<
      string,
      unknown
    >;
    const joined = path.join("/");
    if (joined.startsWith("bajaj/")) {
      parsed.agentId = staffId;
      parsed.masterId = shreejiMaster.id;
      if ("agentName" in parsed) parsed.agentName = staffName || shreejiMaster.name;
    }
    if (joined === "reports/reports") {
      parsed.masterId = shreejiMaster.id;
    }
    return JSON.stringify(parsed);
  } catch {
    return body;
  }
}

function customerMayCall(path: string[]): boolean {
  const joined = path.join("/");
  return joined.startsWith("bajaj/") || joined.startsWith("reports/");
}

async function proxy(request: NextRequest, path: string[]) {
  const store = await cookies();
  let token = store.get(TOKEN_COOKIE)?.value;
  let nextRefreshToken: string | undefined;
  const session = await getAppSession();
  if (!session) {
    return NextResponse.json(
      { message: "Sign in to continue." },
      { status: 401 },
    );
  }

  if (session.kind === "customer") {
    if (!customerMayCall(path)) {
      return NextResponse.json(
        { message: "This action is not available on a customer account." },
        { status: 403 },
      );
    }
    const masterToken = await getMasterBackendToken();
    if (!masterToken) {
      return NextResponse.json(
        { message: "Could not reach the FASTag backend for this master account." },
        { status: 502 },
      );
    }
    token = masterToken;
  } else {
    const user = await getSessionUser();
    if (!isShreejiStaff(user)) {
      return NextResponse.json(
        { message: "Sign in to continue." },
        { status: 401 },
      );
    }
    if (!token || isJwtExpired(token)) {
      const refreshed = await refreshAccessToken();
      if (!refreshed) {
        return NextResponse.json(
          { message: "Sign in to continue." },
          { status: 401 },
        );
      }
      token = refreshed.token;
      nextRefreshToken = refreshed.refreshToken;
    }
  }

  if (!token) {
    return NextResponse.json(
      { message: "Sign in to continue." },
      { status: 401 },
    );
  }

  const staffId =
    session.kind === "master" ? session.user.id : shreejiMaster.id;
  const staffName =
    session.kind === "master" ? session.user.name : shreejiMaster.name;
  const scopedPath = rewriteMasterPath(path, staffId);
  const search = request.nextUrl.search;
  const target = `${backendApiUrl(`/${scopedPath.join("/")}`)}${search}`;

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);
  headers.set("X-App-Name", "Shreeji Master");
  headers.set("Authorization", `Bearer ${token}`);

  const rawBody =
    request.method === "GET" || request.method === "HEAD"
      ? undefined
      : await request.arrayBuffer();
  const body = rewriteMasterBody(
    scopedPath,
    rawBody,
    contentType,
    staffId,
    staffName,
  );

  const send = (accessToken?: string) => {
    const nextHeaders = new Headers(headers);
    if (accessToken) nextHeaders.set("Authorization", `Bearer ${accessToken}`);
    return fetch(target, {
      method: request.method,
      headers: nextHeaders,
      body,
    });
  };

  let response: Response;
  try {
    response = await send(token);
    if (response.status === 401 && session.kind === "master") {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        token = refreshed.token;
        nextRefreshToken = refreshed.refreshToken;
        response = await send(refreshed.token);
      }
    }
  } catch {
    return NextResponse.json(
      {
        message:
          "Could not reach the FASTag backend. Start the CBPL backend and try again.",
      },
      { status: 502 },
    );
  }

  const responseHeaders = new Headers();
  const responseType = response.headers.get("content-type");
  if (responseType) responseHeaders.set("Content-Type", responseType);

  const result = new NextResponse(response.body, {
    status: response.status,
    headers: responseHeaders,
  });

  if (session.kind === "master" && token && token !== store.get(TOKEN_COOKIE)?.value) {
    result.cookies.set(TOKEN_COOKIE, token, cookieOptions(7 * 24 * 60 * 60));
  }
  if (session.kind === "master" && nextRefreshToken) {
    result.cookies.set(
      REFRESH_COOKIE,
      nextRefreshToken,
      cookieOptions(7 * 24 * 60 * 60),
    );
  }

  return result;
}

type RouteContext = { params: Promise<{ path: string[] }> };

export async function GET(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxy(request, path);
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxy(request, path);
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxy(request, path);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxy(request, path);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxy(request, path);
}
