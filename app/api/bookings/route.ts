import { NextResponse } from "next/server";
import { getBookings, createBooking } from "@/lib/store";
import { verifyAdminSession } from "@/lib/auth";
import { getStudioConfig } from "@/lib/studioConfig";
import {
  getBookingReceivedMessage,
  getStudioTelegramUrl,
  sendTelegramBotMessage,
  cleanTelegramUsername,
} from "@/lib/telegram";
import {
  validateFullName,
  validatePhone,
  validateEmail,
  validateTelegramUsername,
} from "@/lib/validation";
import { getClientIp, checkBookingRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

export async function GET() {
  const isAdmin = await verifyAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bookings = await getBookings();
  return NextResponse.json(bookings);
}

export async function POST(req: Request) {
  const ip = getClientIp(req);

  // 1. Rate Limiting Protection (Max 10 bookings per hour per IP)
  const rateLimit = checkBookingRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: "በጣም ብዙ የቦታ ማስያዣ ጥያቄዎች ተልከዋል። እባክዎ ከጥቂት ደቂቃዎች በኋላ እንደገና ይሞክሩ።",
        errorEn: "Too many booking requests from this network. Please try again later.",
        retryAfterSeconds: rateLimit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  try {
    const body = await req.json();

    // 2. Anti-Spam Bot Honeypot: If bot fills the hidden field, immediately reject
    if (body.website_secondary || body.honeypot || body.hp_contact_secondary) {
      console.warn(`[Anti-Spam Bot Blocked]: IP ${ip} filled honeypot`);
      return NextResponse.json(
        { error: "Spam submission detected", errorAm: "የተሳሳተ ጥያቄ ተገኝቷል" },
        { status: 400 }
      );
    }

    const { clientName, phone, email, packageId, eventDate, timeSlot, telegramUsername, language } = body;

    if (!clientName || !phone || !email || !packageId || !eventDate || !timeSlot) {
      return NextResponse.json({ error: "Missing required booking details" }, { status: 400 });
    }

    const nameVal = validateFullName(clientName);
    if (!nameVal.isValid) {
      return NextResponse.json(
        { error: nameVal.errorEn, errorAm: nameVal.errorAm, field: "clientName" },
        { status: 400 }
      );
    }

    const phoneVal = validatePhone(phone);
    if (!phoneVal.isValid) {
      return NextResponse.json(
        { error: phoneVal.errorEn, errorAm: phoneVal.errorAm, field: "phone" },
        { status: 400 }
      );
    }

    const emailVal = validateEmail(email);
    if (!emailVal.isValid) {
      return NextResponse.json(
        { error: emailVal.errorEn, errorAm: emailVal.errorAm, field: "email" },
        { status: 400 }
      );
    }

    const tgVal = validateTelegramUsername(telegramUsername, false);
    if (!tgVal.isValid) {
      return NextResponse.json(
        { error: tgVal.errorEn, errorAm: tgVal.errorAm, field: "telegramUsername" },
        { status: 400 }
      );
    }

    const cleanUsername = cleanTelegramUsername(telegramUsername);
    const bookingLang = language === "en" ? "en" : language === "am" ? "am" : "dual";

    const booking = await createBooking({
      clientName,
      phone,
      email,
      telegramUsername: cleanUsername || undefined,
      language: bookingLang,
      location: body.location,
      notes: body.notes,
      packageId,
      eventDate,
      timeSlot,
      paymentProofUrl: body.paymentProofUrl,
      paymentMethod: body.paymentMethod || "TELEBIRR",
    });

    const studioConfig = getStudioConfig();

    // Format auto-notification message with dynamic studio configuration
    const message = getBookingReceivedMessage(
      {
        id: booking.id,
        clientName: booking.clientName,
        phone: booking.phone,
        telegramUsername: booking.telegramUsername,
        packageName: booking.packageName,
        eventDate: booking.eventDate,
        timeSlot: booking.timeSlot,
        language: booking.language,
      },
      studioConfig
    );

    const telegramUrl = getStudioTelegramUrl(message, studioConfig);

    // Best-effort auto-dispatch to studio admin bot if configured
    sendTelegramBotMessage(
      `🔔 <b>New Booking Received (#${booking.id})</b>\n\n` +
      `<b>Client:</b> ${booking.clientName}\n` +
      `<b>Phone:</b> ${booking.phone}\n` +
      `<b>Telegram:</b> ${booking.telegramUsername ? `@${booking.telegramUsername}` : "N/A"}\n` +
      `<b>Package:</b> ${booking.packageName}\n` +
      `<b>Date/Slot:</b> ${booking.eventDate} @ ${booking.timeSlot}\n` +
      `<b>Language:</b> ${booking.language === "am" ? "Amharic" : "English"}`
    ).catch(() => {});

    return NextResponse.json(
      {
        ...booking,
        telegramMessage: message,
        telegramUrl,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}
