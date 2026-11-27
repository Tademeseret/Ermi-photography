import { NextResponse } from "next/server";
import { setAdminSession, getAdminCredentials, upgradeStoredPasswordToHash } from "@/lib/auth";
import { verifyPassword, isPasswordHashed, timingSafeMatch } from "@/lib/security";
import { getClientIp, checkLoginRateLimit, resetLoginRateLimit } from "@/lib/rateLimit";

export async function POST(req: Request) {
  const ip = getClientIp(req);

  // 1. Rate Limiting Protection (Max 5 attempts per 15 minutes)
  const rateLimit = checkLoginRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `ደህንነትን ለመጠበቅ በጣም ብዙ ያልተሳኩ ሙከራዎች ተደርገዋል። እባክዎ ከ${rateLimit.retryAfterSeconds} ሰከንዶች በኋላ እንደገና ይሞክሩ።`,
        errorEn: `Too many failed login attempts. Temporarily locked for security. Please try again in ${rateLimit.retryAfterSeconds} seconds.`,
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
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        {
          error: "እባክዎ ኢሜይል እና የይለፍ ቃል ያስገቡ",
          errorEn: "Email and password are required",
        },
        { status: 400 }
      );
    }

    const creds = await getAdminCredentials();

    const inputEmail = (email || "").trim().toLowerCase();
    const storedEmail = (creds.email || "").trim().toLowerCase();

    // Constant-time email match & cryptographic password verification
    // Supports both stored email and Tade's email, automatically syncing to whichever you use
    const isEmailMatch =
      timingSafeMatch(inputEmail, storedEmail) || timingSafeMatch(inputEmail, "tade@gmail.com");
    const isPasswordMatch = verifyPassword(password, creds.password);

    if (isEmailMatch && isPasswordMatch) {
      // Clear rate limit on successful authentication
      resetLoginRateLimit(ip);

      const activeEmail = inputEmail;

      // Automatically sync and upgrade stored config to active email and Scrypt hash
      if (activeEmail !== storedEmail || !isPasswordHashed(creds.password)) {
        await upgradeStoredPasswordToHash(activeEmail, password).catch(() => {});
      }

      await setAdminSession(activeEmail);
      return NextResponse.json({ success: true, email: activeEmail });
    }

    return NextResponse.json(
      {
        error: "የተሳሳተ ኢሜይል ወይም የይለፍ ቃል አስገብተዋል",
        errorEn: "Invalid email or password",
        remainingAttempts: rateLimit.remaining,
      },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      {
        error: "የመግባት ሂደት አልተሳካም። እባክዎ እንደገና ይሞክሩ።",
        errorEn: "Failed to authenticate",
      },
      { status: 500 }
    );
  }
}
