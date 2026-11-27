import { NextResponse } from "next/server";
import { getBookedSlotsForDate } from "@/lib/store";
import { generateSlotsForDate } from "@/lib/slots";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");

  if (!date) {
    return NextResponse.json({ error: "Missing date parameter" }, { status: 400 });
  }

  const bookedSlots = await getBookedSlotsForDate(date);
  const slots = generateSlotsForDate(bookedSlots);

  return NextResponse.json({ date, slots, bookedSlots });
}
