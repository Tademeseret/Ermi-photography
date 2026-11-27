import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/auth";
import { getStudioConfig, saveStudioConfig } from "@/lib/studioConfig";

export const dynamic = "force-dynamic";

export async function GET() {
  const isAdmin = await verifyAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
  }

  const config = getStudioConfig();
  return NextResponse.json(config);
}

export async function PATCH(req: Request) {
  const isAdmin = await verifyAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const updated = saveStudioConfig(body);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed to update studio config" }, { status: 500 });
  }
}
