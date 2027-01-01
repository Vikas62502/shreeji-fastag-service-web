import { NextResponse } from "next/server";
import {
  REFRESH_COOKIE,
  TOKEN_COOKIE,
  USER_COOKIE,
  backendApiUrl,
  cookieOptions,
  publicUser,
} from "@/lib/backend";
import { encryptBackendValue } from "@/lib/backend-crypto";
import {
  findCustomerByLogin,
  publicCustomer,
  signCustomerSession,
  verifyPassword,
} from "@/lib/customers";
import {
  isShreejiMaster,
  isShreejiStaff,
  resolveMasterLoginEmail,
  shreejiMaster,
} from "@/lib/master";
import { CUSTOMER_COOKIE, sessionPublicUser } from "@/lib/session";

function staffLoginResponse(
  user: NonNullable<ReturnType<typeof publicUser>>,
  token: string,
  refreshToken?: string,
) {
  const result = NextResponse.json({
    message: "Login success",
    user: sessionPublicUser({ kind: "master", user, token }),
  });
  result.cookies.set(TOKEN_COOKIE, token, cookieOptions(7 * 24 * 60 * 60));
  if (refreshToken) {
    result.cookies.set(
      REFRESH_COOKIE,
      refreshToken,
      cookieOptions(7 * 24 * 60 * 60),
    );
  }
  result.cookies.set(
    USER_COOKIE,
    JSON.stringify(user),
    cookieOptions(7 * 24 * 60 * 60),
  );
  result.cookies.delete(CUSTOMER_COOKIE);
  return result;
}

async function loginMaster(email: string, password: string) {
  const response = await fetch(backendApiUrl("/login/adminMasterLogin"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-App-Name": "Shreeji Master",
    },
    body: JSON.stringify({ email, password }),
  });

  const data = (await response.json()) as {
    message?: string;
    token?: string;
    refreshToken?: string;
    user?: Record<string, unknown>;
  };

  if (!response.ok || !data.token) {
    return NextResponse.json(
      { message: data.message || "Invalid email or password" },
      { status: response.status || 401 },
    );
  }

  const user = publicUser(data.user);
  if (!isShreejiMaster(user) || !user) {
    return NextResponse.json(
      { message: "This master account cannot sign in here." },
      { status: 403 },
    );
  }

  return staffLoginResponse(user, data.token, data.refreshToken);
}

async function loginAgent(identifier: string, password: string) {
  const response = await fetch(backendApiUrl("/login/agent"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-App-Name": "Shreeji Master",
    },
    body: JSON.stringify({
      email: encryptBackendValue(identifier),
      password: encryptBackendValue(password),
      master_id: shreejiMaster.id,
    }),
  });

  const data = (await response.json()) as {
    message?: string;
    token?: string;
    refreshToken?: string;
    user?: Record<string, unknown>;
  };

  if (!response.ok || !data.token) {
    return NextResponse.json(
      { message: data.message || "Invalid email or password" },
      { status: response.status || 401 },
    );
  }

  const user = publicUser(data.user);
  if (!isShreejiStaff(user) || !user) {
    return NextResponse.json(
      { message: "This agent account cannot sign in here." },
      { status: 403 },
    );
  }

  return staffLoginResponse(user, data.token, data.refreshToken);
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    email?: string;
    password?: string;
    consent?: boolean;
    agent?: boolean;
  };

  if (!body.consent) {
    return NextResponse.json(
      {
        message:
          "You must agree to the Privacy Policy and Terms & Conditions before signing in.",
      },
      { status: 400 },
    );
  }

  const identifier = body.email?.trim();
  const password = body.password ?? "";
  if (!identifier || !password) {
    return NextResponse.json(
      { message: "Email or mobile number and password are required." },
      { status: 400 },
    );
  }

  const masterEmail = resolveMasterLoginEmail(identifier);
  if (masterEmail) {
    try {
      return await loginMaster(masterEmail, password);
    } catch {
      return NextResponse.json(
        {
          message:
            "Could not reach the FASTag backend. Start the CBPL backend and try again.",
        },
        { status: 502 },
      );
    }
  }

  if (body.agent) {
    try {
      return await loginAgent(identifier, password);
    } catch {
      return NextResponse.json(
        {
          message:
            "Could not reach the FASTag backend. Start the CBPL backend and try again.",
        },
        { status: 502 },
      );
    }
  }

  const customer = await findCustomerByLogin(identifier);
  if (!customer || !verifyPassword(password, customer.passwordHash)) {
    return NextResponse.json(
      { message: "Invalid email or password" },
      { status: 401 },
    );
  }

  const publicRow = publicCustomer(customer);
  const result = NextResponse.json({
    message: "Login success",
    user: sessionPublicUser({ kind: "customer", user: publicRow }),
  });
  result.cookies.set(
    CUSTOMER_COOKIE,
    signCustomerSession(publicRow.id),
    cookieOptions(7 * 24 * 60 * 60),
  );
  result.cookies.delete(TOKEN_COOKIE);
  result.cookies.delete(REFRESH_COOKIE);
  result.cookies.delete(USER_COOKIE);
  return result;
}
