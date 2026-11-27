import { NextResponse } from "next/server";
import { verifyAdminSession, getAdminCredentials, updateAdminCredentials } from "@/lib/auth";

export async function GET() {
  try {
    const isAuthorized = await verifyAdminSession();
    if (!isAuthorized) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const creds = await getAdminCredentials();
    const isDefault = !creds.securityPin || creds.securityPin === "749201";
    return NextResponse.json({
      email: creds.email,
      role: "ADMIN",
      hasSecurityPin: Boolean(creds.securityPin),
      securityPin: creds.securityPin || "749201",
      isDefaultPin: isDefault,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const isAuthorized = await verifyAdminSession();
    if (!isAuthorized) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const body = await req.json();
    const { currentPassword, newEmail, newPassword, newSecurityPin } = body;

    if (!currentPassword) {
      return NextResponse.json(
        { error: "Current password is required to authorize changes." },
        { status: 400 }
      );
    }

    if (!newEmail && !newPassword && !newSecurityPin) {
      return NextResponse.json(
        { error: "Please provide a new email address, new password, or new security PIN." },
        { status: 400 }
      );
    }

    const result = await updateAdminCredentials({
      currentPassword,
      newEmail,
      newPassword,
      newSecurityPin,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error || "Failed to update credentials." }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      email: result.email,
      securityPin: (result as any).pin,
      message: "Admin credentials updated successfully.",
    });
  } catch {
    return NextResponse.json({ error: "An error occurred while updating credentials." }, { status: 500 });
  }
}
