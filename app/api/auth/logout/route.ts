import { NextResponse } from "next/server";
import { clearAdminSession, ADMIN_SESSION_COOKIE } from "@/lib/auth";

export async function POST() {
  await clearAdminSession();
  const res = NextResponse.json({ success: true });
  res.cookies.delete(ADMIN_SESSION_COOKIE);
  res.cookies.delete("studio_admin_session");
  return res;
}
