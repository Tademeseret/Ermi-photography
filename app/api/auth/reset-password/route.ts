import { NextResponse } from "next/server";
import { resetAdminPasswordWithPin } from "@/lib/auth";
import { getClientIp, checkResetPasswordRateLimit, resetResetPasswordRateLimit } from "@/lib/rateLimit";

export async function POST(req: Request) {
  const ip = getClientIp(req);

  // 1. Rate Limiting: Max 5 attempts per 15 minutes per IP
  const rateLimit = checkResetPasswordRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `ደህንነትን ለመጠበቅ በጣም ብዙ ያልተሳኩ የፒን ሙከራዎች ተደርገዋል። እባክዎ ከ${rateLimit.retryAfterSeconds} ሰከንዶች በኋላ እንደገና ይሞክሩ።`,
        errorEn: `Too many failed PIN attempts. Temporarily locked for security. Please try again in ${rateLimit.retryAfterSeconds} seconds.`,
        retryAfterSeconds: rateLimit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  try {
    const body = await req.json();
    const { pin, newPassword, confirmPassword } = body;

    if (!pin || typeof pin !== "string" || !pin.trim()) {
      return NextResponse.json(
        {
          error: "እባክዎ ሚስጥራዊ የደህንነት ፒን (Security PIN) ያስገቡ።",
          errorEn: "Security PIN is required.",
        },
        { status: 400 }
      );
    }

    if (!newPassword || typeof newPassword !== "string" || newPassword.trim().length < 6) {
      return NextResponse.json(
        {
          error: "አዲሱ የይለፍ ቃል ቢያንስ 6 ፊደላት ወይም አሃዞች መሆን አለበት።",
          errorEn: "New password must be at least 6 characters long.",
        },
        { status: 400 }
      );
    }

    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return NextResponse.json(
        {
          error: "አዲሱ የይለፍ ቃል እና ማረጋገጫው አይመሳሰሉም።",
          errorEn: "Passwords do not match.",
        },
        { status: 400 }
      );
    }

    const result = await resetAdminPasswordWithPin({
      pin: pin.trim(),
      newPassword: newPassword.trim(),
    });

    if (!result.success) {
      return NextResponse.json(
        {
          error: result.error || "የተሳሳተ ሚስጥራዊ የደህንነት ፒን አስገብተዋል።",
          errorEn: result.errorEn || "Invalid Security PIN entered.",
          remainingAttempts: rateLimit.remaining,
        },
        { status: 401 }
      );
    }

    // Reset rate limit on success
    resetResetPasswordRateLimit(ip);

    return NextResponse.json({
      success: true,
      email: result.email,
      message: "የይለፍ ቃልዎ በተሳካ ሁኔታ ተቀይሯል! አሁን በአዲሱ የይለፍ ቃል መግባት ይችላሉ።",
      messageEn: "Your password has been successfully reset! You can now log in with your new password.",
    });
  } catch (err) {
    console.error("Password reset error:", err);
    return NextResponse.json(
      {
        error: "የይለፍ ቃል መቀየር አልተሳካም። እባክዎ እንደገና ይሞክሩ።",
        errorEn: "Failed to reset password. Please try again.",
      },
      { status: 500 }
    );
  }
}
