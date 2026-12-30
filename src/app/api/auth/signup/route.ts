import { NextResponse } from "next/server";
import { cookieOptions } from "@/lib/backend";
import { createCustomer, signCustomerSession } from "@/lib/customers";
import { CUSTOMER_COOKIE, sessionPublicUser } from "@/lib/session";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    name?: string;
    email?: string;
    mobile?: string;
    password?: string;
    confirmPassword?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    consent?: boolean;
  };

  if (!body.consent) {
    return NextResponse.json(
      {
        message:
          "You must agree to the Privacy Policy and Terms & Conditions before creating an account.",
      },
      { status: 400 },
    );
  }

  const name = body.name?.trim() || "";
  const email = body.email?.trim() || "";
  const mobile = body.mobile?.replace(/\D/g, "") || "";
  const password = body.password || "";
  const address = body.address?.trim() || "";
  const city = body.city?.trim() || "";
  const state = body.state?.trim() || "";
  const pincode = body.pincode?.trim() || "";

  if (!name || !email || !mobile || !password || !address || !city || !state || !pincode) {
    return NextResponse.json(
      { message: "Name, email, mobile, password, and full address are required." },
      { status: 400 },
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });
  }
  if (!/^\d{10}$/.test(mobile)) {
    return NextResponse.json(
      { message: "Enter a valid 10-digit mobile number." },
      { status: 400 },
    );
  }
  if (password.length < 8) {
    return NextResponse.json(
      { message: "Password must be at least 8 characters." },
      { status: 400 },
    );
  }
  if (password !== body.confirmPassword) {
    return NextResponse.json({ message: "Passwords do not match." }, { status: 400 });
  }
  if (!/^\d{6}$/.test(pincode)) {
    return NextResponse.json({ message: "Enter a valid 6-digit pincode." }, { status: 400 });
  }

  try {
    const customer = await createCustomer({
      name,
      email,
      mobile,
      password,
      address,
      city,
      state,
      pincode,
    });
    const result = NextResponse.json({
      message: "Account created",
      user: sessionPublicUser({ kind: "customer", user: customer }),
    });
    result.cookies.set(
      CUSTOMER_COOKIE,
      signCustomerSession(customer.id),
      cookieOptions(7 * 24 * 60 * 60),
    );
    return result;
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Could not create the account.",
      },
      { status: 409 },
    );
  }
}
