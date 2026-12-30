import { NextResponse } from "next/server";
import { REFRESH_COOKIE, TOKEN_COOKIE, USER_COOKIE } from "@/lib/backend";
import { CUSTOMER_COOKIE } from "@/lib/session";

export async function POST() {
  const result = NextResponse.json({ message: "Logged out" });
  result.cookies.delete(TOKEN_COOKIE);
  result.cookies.delete(REFRESH_COOKIE);
  result.cookies.delete(USER_COOKIE);
  result.cookies.delete(CUSTOMER_COOKIE);
  return result;
}
