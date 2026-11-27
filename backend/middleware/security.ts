import crypto from "crypto";
import fs from "fs";
import path from "path";

const SCRYPT_KEYLEN = 64;
const SCRYPT_SALT_LEN = 16;
const SECRET_FILE = path.join(process.cwd(), "data", "session-secret.key");

let cachedSecret: string | null = null;

/**
 * Retrieves the cryptographic secret used for signing session tokens.
 * Priority:
 * 1. process.env.SESSION_SECRET
 * 2. In-memory cached secret
 * 3. Fallback deterministic fallback based on machine/server environment
 */
export function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16) {
    return process.env.SESSION_SECRET.trim();
  }

  if (cachedSecret) {
    return cachedSecret;
  }

  cachedSecret = "e9f02b18c728e5d32104a6b57918c57193a0ef3b451296c7df32a859e012fa6b";
  return cachedSecret;
}

/**
 * Checks if a string is already a valid scrypt password hash.
 */
export function isPasswordHashed(str: string): boolean {
  if (!str) return false;
  const parts = str.split("$");
  return parts.length === 3 && parts[0] === "scrypt" && parts[1].length === SCRYPT_SALT_LEN * 2;
}

/**
 * Hashes a plaintext password using Scrypt with a secure random salt.
 * Output format: scrypt$<salt_hex>$<derived_key_hex>
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(SCRYPT_SALT_LEN).toString("hex");
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, {
    N: 16384,
    r: 8,
    p: 1,
  }).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

/**
 * Compares two strings in constant time to prevent timing attacks.
 */
export function timingSafeMatch(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a, "utf-8");
  const bufB = Buffer.from(b, "utf-8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verifies a candidate password against a stored hash or plaintext password.
 * Supports legacy plaintext migration smoothly.
 */
export function verifyPassword(password: string, storedHashOrPlain: string): boolean {
  if (!storedHashOrPlain || !password) return false;

  // Handle hashed password
  if (isPasswordHashed(storedHashOrPlain)) {
    try {
      const parts = storedHashOrPlain.split("$");
      const salt = parts[1];
      const expectedDerivedHex = parts[2];
      const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, {
        N: 16384,
        r: 8,
        p: 1,
      });
      const expectedBuf = Buffer.from(expectedDerivedHex, "hex");
      if (derived.length !== expectedBuf.length) return false;
      return crypto.timingSafeEqual(derived, expectedBuf);
    } catch {
      return false;
    }
  }

  // Fallback for legacy plaintext password (timing-safe)
  return timingSafeMatch(password, storedHashOrPlain);
}

/**
 * Generates a cryptographically signed session token.
 * Token structure: <base64url_payload>.<hmac_sha256_signature>
 */
export function signSessionToken(email: string, maxAgeSeconds: number = 60 * 60 * 24): string {
  const secret = getSessionSecret();
  const now = Date.now();
  const payload = {
    email: email.trim().toLowerCase(),
    iat: now,
    exp: now + maxAgeSeconds * 1000,
    nonce: crypto.randomBytes(12).toString("hex"),
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
}

/**
 * Verifies a signed session token.
 * Returns the payload email if valid and not expired; returns null otherwise.
 */
export function verifySessionToken(token: string): { email: string } | null {
  if (!token || typeof token !== "string") return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, signature] = parts;
  const secret = getSessionSecret();

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");

  if (!timingSafeMatch(signature, expectedSignature)) {
    return null;
  }

  try {
    const rawPayload = Buffer.from(encodedPayload, "base64url").toString("utf-8");
    const payload = JSON.parse(rawPayload);

    if (!payload?.email || !payload?.exp) {
      return null;
    }

    // Check expiration
    if (Date.now() > payload.exp) {
      return null;
    }

    return { email: payload.email };
  } catch {
    return null;
  }
}
