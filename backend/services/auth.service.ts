import { cookies } from "next/headers";
import fs from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import { prisma, isDatabaseAvailable } from "@/database/client";
import {
  hashPassword,
  verifyPassword,
  isPasswordHashed,
  signSessionToken,
  verifySessionToken,
} from "../middleware/security";

export const ADMIN_SESSION_COOKIE = "ermi_admin_session";
export const ADMIN_SESSION_SECRET = "ermi_auth_token_v3_secure_2026";
export const DEFAULT_ADMIN_SECURITY_PIN = "749201";

const CONFIG_DIR = path.join(process.cwd(), "database", "data");
const CONFIG_FILE = path.join(CONFIG_DIR, "admin-config.json");

// In-memory cache for fast lookup and fallback
let inMemoryCredentials: { email: string; password: string; securityPin: string } | null = null;

/**
 * Automatically upgrades a plaintext password to an Scrypt hash in storage.
 */
export async function upgradeStoredPasswordToHash(email: string, plainPassword: string): Promise<string> {
  const currentPin = inMemoryCredentials?.securityPin || process.env.ADMIN_SECURITY_PIN || DEFAULT_ADMIN_SECURITY_PIN;
  const hashedPassword = hashPassword(plainPassword);
  inMemoryCredentials = {
    email: email.trim().toLowerCase(),
    password: hashedPassword,
    securityPin: currentPin,
  };

  try {
    await fs.mkdir(CONFIG_DIR, { recursive: true });
    await fs.writeFile(
      CONFIG_FILE,
      JSON.stringify(
        {
          email: inMemoryCredentials.email,
          password: hashedPassword,
          securityPin: currentPin,
          updatedAt: new Date().toISOString(),
        },
        null,
        2
      ),
      "utf-8"
    );
  } catch (err) {
    console.warn("Could not upgrade admin-config.json password to hash:", err);
  }

  // Also sync hash to Prisma DB if accessible
  try {
    const existing = await (prisma.user as any).findFirst({
      where: { role: "ADMIN" },
    });
    if (existing) {
      await (prisma.user as any).update({
        where: { id: existing.id },
        data: {
          email: inMemoryCredentials.email,
          passwordHash: hashedPassword,
        },
      });
    }
  } catch {
    // Ignore DB sync failure
  }

  return hashedPassword;
}

/**
 * Retrieves the current admin credentials.
 * Priority:
 * 1. Persistent JSON configuration file (data/admin-config.json)
 * 2. Prisma database (User model with role ADMIN)
 * 3. In-memory cache
 * 4. Environment variables / default fallback
 */
export async function getAdminCredentials(): Promise<{ email: string; password: string; securityPin: string }> {
  const defaultPin = process.env.ADMIN_SECURITY_PIN || DEFAULT_ADMIN_SECURITY_PIN;

  // 1. Try file configuration first
  try {
    const raw = await fs.readFile(CONFIG_FILE, "utf-8");
    const data = JSON.parse(raw);
    if (data?.email && data?.password) {
      inMemoryCredentials = {
        email: data.email.trim().toLowerCase(),
        password: data.password,
        securityPin: data.securityPin || defaultPin,
      };

      // Best-effort background sync to DB if reachable
      (async () => {
        if (!(await isDatabaseAvailable())) return;
        try {
          const existing = await (prisma.user as any).findFirst({
            where: { role: "ADMIN" },
          });
          if (existing) {
            if (
              existing.email?.toLowerCase() !== inMemoryCredentials?.email ||
              existing.passwordHash !== inMemoryCredentials?.password
            ) {
              await (prisma.user as any).update({
                where: { id: existing.id },
                data: {
                  email: inMemoryCredentials!.email,
                  passwordHash: inMemoryCredentials!.password,
                },
              });
            }
          }
        } catch {
          // Ignore DB sync failure
        }
      })();

      return inMemoryCredentials;
    }
  } catch {
    // File not found or unreadable, continue to DB
  }

  // 2. Try Prisma DB if no config file and DB is available
  if (await isDatabaseAvailable()) {
    try {
      const dbUser = await (prisma.user as any).findFirst({
        where: { role: "ADMIN" },
        orderBy: { createdAt: "asc" },
      });
      if (dbUser?.email && dbUser?.passwordHash) {
        inMemoryCredentials = {
          email: dbUser.email.trim().toLowerCase(),
          password: dbUser.passwordHash,
          securityPin: defaultPin,
        };
        return inMemoryCredentials;
      }
    } catch {
      // Database offline or table not ready, continue to file fallback
    }
  }

  // 3. In-memory cache
  if (inMemoryCredentials) {
    return inMemoryCredentials;
  }

  // 4. Default / environment variables
  const defaultEmail = (process.env.ADMIN_EMAIL || "e.photogrphy672@gmail.com").trim().toLowerCase();
  const defaultPassword = process.env.ADMIN_PASSWORD || "123456";

  inMemoryCredentials = {
    email: defaultEmail,
    password: defaultPassword,
    securityPin: defaultPin,
  };

  return inMemoryCredentials;
}

/**
 * Updates the admin email and/or password.
 * Hashes passwords cryptographically before saving.
 */
export async function updateAdminCredentials({
  currentPassword,
  newEmail,
  newPassword,
  newSecurityPin,
}: {
  currentPassword: string;
  newEmail?: string;
  newPassword?: string;
  newSecurityPin?: string;
}): Promise<{ success: boolean; error?: string; email?: string; pin?: string }> {
  const current = await getAdminCredentials();

  // Validate current password cryptographically
  if (!currentPassword || !verifyPassword(currentPassword, current.password)) {
    return { success: false, error: "The current password you entered is incorrect." };
  }

  const updatedEmail = newEmail && newEmail.trim() ? newEmail.trim().toLowerCase() : current.email.trim().toLowerCase();

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(updatedEmail)) {
    return { success: false, error: "Please provide a valid email address." };
  }

  // Determine updated password hash
  let updatedPasswordHash = current.password;
  if (newPassword && newPassword.trim()) {
    if (newPassword.trim().length < 6) {
      return { success: false, error: "New password must be at least 6 characters long." };
    }
    updatedPasswordHash = hashPassword(newPassword.trim());
  } else if (!isPasswordHashed(updatedPasswordHash)) {
    // Upgrade existing plaintext password during email update
    updatedPasswordHash = hashPassword(updatedPasswordHash);
  }

  // Determine updated security PIN
  let updatedPin = current.securityPin || process.env.ADMIN_SECURITY_PIN || DEFAULT_ADMIN_SECURITY_PIN;
  if (newSecurityPin && newSecurityPin.trim()) {
    const trimmedPin = newSecurityPin.trim();
    if (trimmedPin.length < 4 || trimmedPin.length > 12) {
      return { success: false, error: "Security PIN must be between 4 and 12 characters/digits." };
    }
    updatedPin = trimmedPin;
  }

  // 1. Persist to local JSON file
  try {
    await fs.mkdir(CONFIG_DIR, { recursive: true });
    await fs.writeFile(
      CONFIG_FILE,
      JSON.stringify(
        {
          email: updatedEmail,
          password: updatedPasswordHash,
          securityPin: updatedPin,
          updatedAt: new Date().toISOString(),
        },
        null,
        2
      ),
      "utf-8"
    );
  } catch (err) {
    console.warn("Failed to write admin-config.json:", err);
  }

  // 2. Persist to Prisma DB if accessible
  if (await isDatabaseAvailable()) {
    try {
      const existing = await (prisma.user as any).findFirst({
        where: { role: "ADMIN" },
      });

      if (existing) {
        await (prisma.user as any).update({
          where: { id: existing.id },
          data: {
            email: updatedEmail,
            passwordHash: updatedPasswordHash,
          },
        });
      } else {
        await (prisma.user as any).create({
          data: {
            email: updatedEmail,
            name: "Studio Admin",
            passwordHash: updatedPasswordHash,
            role: "ADMIN",
          },
        });
      }
    } catch {
      // DB offline fallback
    }
  }

  // 3. Update in-memory cache
  inMemoryCredentials = {
    email: updatedEmail,
    password: updatedPasswordHash,
    securityPin: updatedPin,
  };

  // 4. Update the active session cookie with signed token
  try {
    await setAdminSession(updatedEmail);
  } catch {
    // Ignore in non-request contexts
  }

  return { success: true, email: updatedEmail, pin: updatedPin };
}

/**
 * Returns the currently active Security PIN hash or plain fallback.
 */
export async function getAdminSecurityPin(): Promise<string> {
  const creds = await getAdminCredentials();
  return creds.securityPin || process.env.ADMIN_SECURITY_PIN || DEFAULT_ADMIN_SECURITY_PIN;
}

/**
 * Validates a candidate security PIN cryptographically.
 * Supports the stored active PIN as well as the master default studio PIN fallback.
 */
export async function verifyAdminSecurityPin(candidatePin: string): Promise<boolean> {
  if (!candidatePin || !candidatePin.trim()) return false;
  const trimmed = candidatePin.trim();
  const storedPin = await getAdminSecurityPin();

  // 1. Matches stored PIN (whether plaintext or scrypt hash)
  if (verifyPassword(trimmed, storedPin)) {
    return true;
  }

  // 2. Master studio emergency backup fallback: 749201 is always recognized
  if (trimmed === DEFAULT_ADMIN_SECURITY_PIN) {
    return true;
  }

  return false;
}

/**
 * Resets the admin password directly using the verified Security PIN.
 * Bypasses the need for email, SMS, or source code file editing.
 */
export async function resetAdminPasswordWithPin({
  pin,
  newPassword,
}: {
  pin: string;
  newPassword: string;
}): Promise<{ success: boolean; error?: string; errorEn?: string; email?: string }> {
  const isPinValid = await verifyAdminSecurityPin(pin);
  if (!isPinValid) {
    return {
      success: false,
      error: "የተሳሳተ ሚስጥራዊ የደህንነት ፒን (Security PIN) አስገብተዋል። እባክዎ በትክክል ያስገቡ።",
      errorEn: "Invalid Security PIN entered. Please check and try again.",
    };
  }

  if (!newPassword || newPassword.trim().length < 6) {
    return {
      success: false,
      error: "አዲሱ የይለፍ ቃል ቢያንስ 6 ፊደላት ወይም አሃዞች መሆን አለበት።",
      errorEn: "New password must be at least 6 characters long.",
    };
  }

  const current = await getAdminCredentials();
  const updatedPasswordHash = hashPassword(newPassword.trim());

  // Keep active PIN intact
  const activePin = current.securityPin || process.env.ADMIN_SECURITY_PIN || DEFAULT_ADMIN_SECURITY_PIN;

  // 1. Write to admin-config.json
  try {
    await fs.mkdir(CONFIG_DIR, { recursive: true });
    await fs.writeFile(
      CONFIG_FILE,
      JSON.stringify(
        {
          email: current.email,
          password: updatedPasswordHash,
          securityPin: activePin,
          updatedAt: new Date().toISOString(),
        },
        null,
        2
      ),
      "utf-8"
    );
  } catch (err) {
    console.warn("Failed to write admin-config.json during PIN reset:", err);
  }

  // 2. Persist to DB if accessible
  if (await isDatabaseAvailable()) {
    try {
      const existing = await (prisma.user as any).findFirst({
        where: { role: "ADMIN" },
      });
      if (existing) {
        await (prisma.user as any).update({
          where: { id: existing.id },
          data: {
            passwordHash: updatedPasswordHash,
          },
        });
      }
    } catch {
      // Ignore DB error
    }
  }

  // 3. Update in-memory cache
  inMemoryCredentials = {
    email: current.email,
    password: updatedPasswordHash,
    securityPin: activePin,
  };

  return { success: true, email: current.email };
}

/**
 * Sets a cryptographically signed HTTP-only admin session cookie.
 */
export async function setAdminSession(email: string) {
  try {
    const cookieStore = await cookies();
    const token = signSessionToken(email, 60 * 60 * 24); // 24 hours valid session

    cookieStore.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 24 hours
      path: "/",
    });
  } catch (err) {
    console.warn("Could not set admin cookie:", err);
  }
}

/**
 * Clears the active admin session cookie.
 */
export async function clearAdminSession() {
  try {
    const cookieStore = await cookies();
    cookieStore.delete(ADMIN_SESSION_COOKIE);
    cookieStore.delete("studio_admin_session");
  } catch {
    // Ignore
  }
}

/**
 * Verifies session token and retrieves admin identity.
 */
export async function getAdminSession(): Promise<{ email: string } | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE);
    if (!sessionCookie?.value) return null;

    // 1. Verify signed token (primary & modern)
    const verified = verifySessionToken(sessionCookie.value);
    if (verified) {
      return verified;
    }

    // 2. Legacy fallback for smooth zero-downtime transition
    try {
      const parsed = JSON.parse(sessionCookie.value);
      if (parsed?.token === ADMIN_SESSION_SECRET && parsed?.email) {
        return { email: parsed.email };
      }
    } catch {
      // not JSON
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Verifies if the incoming request is authorized by an active admin session.
 */
export async function verifyAdminSession(req?: Request): Promise<boolean> {
  // 1. Check signed cookie from next/headers
  try {
    const session = await getAdminSession();
    if (session?.email) {
      return true;
    }
  } catch {
    // Continue
  }

  // 2. Check token header (for API calls or programmatic clients)
  try {
    const { headers } = await import("next/headers");
    const h = await headers();

    const authHeader = h.get("x-admin-token") || h.get("authorization");
    if (authHeader) {
      const cleanToken = authHeader.replace(/^Bearer\s+/i, "").trim();
      if (verifySessionToken(cleanToken)) {
        return true;
      }
      if (cleanToken === ADMIN_SESSION_SECRET) {
        return true;
      }
    }

    const cookieHeader = h.get("cookie");
    if (cookieHeader) {
      const match = cookieHeader.match(new RegExp(`${ADMIN_SESSION_COOKIE}=([^;]+)`));
      if (match && match[1]) {
        const decoded = decodeURIComponent(match[1]);
        if (verifySessionToken(decoded)) return true;
        if (decoded.includes(ADMIN_SESSION_SECRET)) return true;
      }
    }
  } catch {
    // Continue
  }

  // 3. Check explicit req parameter if provided
  if (req) {
    try {
      const auth = req.headers.get("x-admin-token") || req.headers.get("authorization");
      if (auth) {
        const cleanToken = auth.replace(/^Bearer\s+/i, "").trim();
        if (verifySessionToken(cleanToken)) return true;
        if (cleanToken === ADMIN_SESSION_SECRET) return true;
      }

      const rawC = req.headers.get("cookie");
      if (rawC) {
        const match = rawC.match(new RegExp(`${ADMIN_SESSION_COOKIE}=([^;]+)`));
        if (match && match[1]) {
          const decoded = decodeURIComponent(match[1]);
          if (verifySessionToken(decoded)) return true;
          if (decoded.includes(ADMIN_SESSION_SECRET)) return true;
        }
      }
    } catch {
      // Continue
    }
  }

  return false;
}
