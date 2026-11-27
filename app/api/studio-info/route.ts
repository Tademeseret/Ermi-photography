import { NextResponse } from "next/server";
import { getStudioConfig } from "@/lib/studioConfig";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = getStudioConfig();
  return NextResponse.json(config, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
    },
  });
}
