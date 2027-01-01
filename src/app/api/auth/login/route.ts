import { NextResponse } from "next/server";
import {
  REFRESH_COOKIE,
  TOKEN_COOKIE,
  USER_COOKIE,
  backendApiUrl,
  cookieOptions,
  publicUser,
} from "@/lib/backend";
import {
  findCustomerByLogin,
  publicCustomer,
  signCustomerSession,
  verifyPassword,
} from "@/lib/customers";
import {
  isShreejiMaster,
  resolveMasterLoginEmail,
} from "@/lib/master";
import { CUSTOMER_COOKIE, sessionPublicUser } from "@/lib/session";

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
  if (body.agent && !masterEmail) {
    return NextResponse.json(
      { message: "Invalid email or password" },
      { status: 401 },
    );
  }
  if (masterEmail) {
    try {
      const response = await fetch(backendApiUrl("/login/adminMasterLogin"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-App-Name": "Shreeji Master",
        },
        body: JSON.stringify({ email: masterEmail, password }),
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

      const result = NextResponse.json({
        message: "Login success",
        user: sessionPublicUser({ kind: "master", user, token: data.token }),
      });
      result.cookies.set(TOKEN_COOKIE, data.token, cookieOptions(7 * 24 * 60 * 60));
      if (data.refreshToken) {
        result.cookies.set(
          REFRESH_COOKIE,
          data.refreshToken,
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
