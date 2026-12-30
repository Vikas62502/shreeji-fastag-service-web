import { NextResponse } from "next/server";
import { backendApiUrl } from "@/lib/backend";
import { getMasterBackendToken } from "@/lib/master-token";

export async function POST(request: Request) {
  const body = (await request.json()) as { serialNo?: string; vrn?: string };
  const serialNo = body.serialNo?.trim() || "";
  const vrn = body.vrn?.trim().toUpperCase() || "";
  if (!serialNo || !vrn) {
    return NextResponse.json(
      { success: false, message: "Enter both tag serial number and VRN." },
      { status: 400 },
    );
  }

  const token = await getMasterBackendToken();
  if (!token) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Tag status check is not configured. Sign in as the master or set MASTER_PASSWORD.",
      },
      { status: 503 },
    );
  }

  try {
    const response = await fetch(backendApiUrl("/bajaj/tagStatusCheck"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        "X-App-Name": "Shreeji Master",
      },
      body: JSON.stringify({ serialNo, vrn }),
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message:
          "Could not reach the FASTag backend. Start the CBPL backend and try again.",
      },
      { status: 502 },
    );
  }
}
