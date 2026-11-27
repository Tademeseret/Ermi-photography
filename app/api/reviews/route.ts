import { NextResponse } from "next/server";
import { getReviews } from "@/lib/store";

export async function GET() {
  const reviews = await getReviews();
  return NextResponse.json(reviews, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
