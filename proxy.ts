import type { NextRequest } from "next/server";
import { proxyHandler } from "@/backend/middleware/proxy";

export async function proxy(request: NextRequest) {
  return proxyHandler(request);
}

export default proxy;

export const config = {
  matcher: [
    // Apply security headers to all pages and API routes except static assets
    "/((?!_next/static|_next/image|favicon.ico|uploads).*)",
  ],
};
