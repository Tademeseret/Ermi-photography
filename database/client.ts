import { PrismaClient } from "@prisma/client";
import net from "net";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  isDbConnected?: boolean;
  lastDbCheck?: number;
  isCheckingDb?: Promise<boolean>;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ["warn"], // Suppress noisy connection error dumps during graceful fallback
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

/**
 * Fast, non-blocking TCP socket check to verify if the database server is listening.
 * Prevents requests from hanging for 5 seconds when MySQL is stopped.
 * Uses an in-memory cache (30s TTL) so overhead is virtually 0ms.
 */
export async function isDatabaseAvailable(): Promise<boolean> {
  const now = Date.now();
  // Return cached result if checked within the last 30 seconds
  if (
    globalForPrisma.lastDbCheck &&
    now - globalForPrisma.lastDbCheck < 30_000 &&
    globalForPrisma.isDbConnected !== undefined
  ) {
    return globalForPrisma.isDbConnected;
  }

  if (globalForPrisma.isCheckingDb) {
    return globalForPrisma.isCheckingDb;
  }

  globalForPrisma.isCheckingDb = (async () => {
    try {
      const dbUrl = process.env.DATABASE_URL;
      if (!dbUrl) {
        globalForPrisma.isDbConnected = false;
        globalForPrisma.lastDbCheck = Date.now();
        return false;
      }

      // Extract host & port from connection string (e.g. mysql://user:pass@localhost:3306/db)
      const match = dbUrl.match(/@([^:/]+)(?::(\d+))?/);
      const host = match?.[1] || "localhost";
      const port = match?.[2] ? parseInt(match[2], 10) : 3306;

      const isReachable = await new Promise<boolean>((resolve) => {
        const socket = new net.Socket();
        let resolved = false;

        socket.setTimeout(500); // 500ms max timeout

        socket.on("connect", () => {
          if (!resolved) {
            resolved = true;
            socket.destroy();
            resolve(true);
          }
        });

        socket.on("timeout", () => {
          if (!resolved) {
            resolved = true;
            socket.destroy();
            resolve(false);
          }
        });

        socket.on("error", () => {
          if (!resolved) {
            resolved = true;
            socket.destroy();
            resolve(false);
          }
        });

        try {
          socket.connect(port, host);
        } catch {
          resolve(false);
        }
      });

      globalForPrisma.isDbConnected = isReachable;
      globalForPrisma.lastDbCheck = Date.now();
      return isReachable;
    } catch {
      globalForPrisma.isDbConnected = false;
      globalForPrisma.lastDbCheck = Date.now();
      return false;
    } finally {
      globalForPrisma.isCheckingDb = undefined;
    }
  })();

  return globalForPrisma.isCheckingDb;
}
