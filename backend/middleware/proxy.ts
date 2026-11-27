import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_SECRET =
  process.env.SESSION_SECRET || "e9f02b18c728e5d32104a6b57918c57193a0ef3b451296c7df32a859e012fa6b";
const LEGACY_SECRET = "ermi_auth_token_v3_secure_2026";

/**
 * Universal cryptographic session verifier using Web Crypto API.
 * Runs in Edge runtime and Node runtime without fs dependencies.
 */
async function verifySignedSession(token: string): Promise<boolean> {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [encodedPayload, signature] = parts;

  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(SESSION_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );

    const signatureBytes = Buffer.from(signature, "base64url");
    const payloadBytes = encoder.encode(encodedPayload);

    const isValid = await crypto.subtle.verify("HMAC", key, signatureBytes, payloadBytes);
    if (!isValid) return false;

    const rawPayload = Buffer.from(encodedPayload, "base64url").toString("utf-8");
    const payload = JSON.parse(rawPayload);

    if (!payload?.email || !payload?.exp) return false;
    return Date.now() < payload.exp;
  } catch {
    return false;
  }
}

/**
 * Applies HTTP Security Headers (OWASP recommendations)
 */
function applySecurityHeaders(res: NextResponse): NextResponse {
  // Prevent clickjacking: cannot be embedded in iframes
  res.headers.set("X-Frame-Options", "DENY");

  // Prevent MIME-type sniffing
  res.headers.set("X-Content-Type-Options", "nosniff");

  // Modern referrer policy
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  // Disable sensitive hardware/browser features
  res.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), browsing-topics=()"
  );

  // Force HTTPS in production
  if (process.env.NODE_ENV === "production") {
    res.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  }

  // Cross-site scripting protection for older browsers
  res.headers.set("X-XSS-Protection", "1; mode=block");

  return res;
}

/**
 * Next.js 16 Proxy handler (migrated from deprecated middleware convention)
 */
export async function proxyHandler(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Intercept all /admin routes except /admin/login
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const sessionCookie = request.cookies.get("ermi_admin_session");
    let isAuthenticated = false;

    if (sessionCookie?.value) {
      // 1. Check cryptographically signed token
      if (await verifySignedSession(sessionCookie.value)) {
        isAuthenticated = true;
      } else {
        // 2. Legacy fallback during zero-downtime transition
        try {
          const parsed = JSON.parse(sessionCookie.value);
          if (parsed?.token === LEGACY_SECRET && parsed?.email) {
            isAuthenticated = true;
          }
        } catch {
          // not JSON
        }
      }
    }

    if (!isAuthenticated) {
      const loginUrl = new URL("/admin/login", request.url);
      const response = NextResponse.redirect(loginUrl);
      return applySecurityHeaders(response);
    }
  }

  const response = NextResponse.next();
  return applySecurityHeaders(response);
}

export const proxy = proxyHandler;
export default proxyHandler;
