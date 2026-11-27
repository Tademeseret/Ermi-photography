import { NextResponse } from "next/server";
import { getCloudinaryUploadSignature } from "@/lib/cloudinary";
import { verifyAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const isAdmin = await verifyAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const folder = searchParams.get("folder") || "studio/photos";

  const signatureData = getCloudinaryUploadSignature(folder);
  return NextResponse.json(signatureData);
}
