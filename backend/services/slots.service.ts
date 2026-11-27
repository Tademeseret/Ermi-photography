export const DAILY_SLOTS = [
  "09:00 AM",
  "10:30 AM",
  "12:00 PM",
  "01:30 PM",
  "03:00 PM",
  "04:30 PM",
  "06:00 PM",
];

export function generateSlotsForDate(bookedSlots: string[]): { time: string; available: boolean }[] {
  const bookedSet = new Set(bookedSlots.map((s) => s.trim().toUpperCase()));
  return DAILY_SLOTS.map((slot) => ({
    time: slot,
    available: !bookedSet.has(slot.toUpperCase()),
  }));
}
