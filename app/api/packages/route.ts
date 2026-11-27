import { NextResponse } from "next/server";
import { getPackages, savePackage } from "@/lib/store";
import { verifyAdminSession } from "@/lib/auth";

export async function GET() {
  const packages = await getPackages();
  return NextResponse.json(packages);
}

export async function POST(req: Request) {
  const isAdmin = await verifyAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const pkg = await savePackage(body);
    return NextResponse.json(pkg, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create package" }, { status: 500 });
  }
}
