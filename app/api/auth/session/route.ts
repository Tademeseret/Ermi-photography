import { NextResponse } from "next/server";
import { verifyAdminSession, getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const isValid = await verifyAdminSession();
    if (!isValid) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }
    const session = await getAdminSession();
    return NextResponse.json({
      authenticated: true,
      email: session?.email || "admin",
      token: "studio_admin_valid_token_2026",
    });
  } catch {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
}
