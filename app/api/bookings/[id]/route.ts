import { NextResponse } from "next/server";
import { updateBookingStatus } from "@/lib/store";
import { verifyAdminSession } from "@/lib/auth";
import { getStudioConfig } from "@/lib/studioConfig";
import {
  getBookingApprovedMessage,
  getBookingRejectedMessage,
  getTelegramDirectUrl,
  sendTelegramBotMessage,
} from "@/lib/telegram";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const isAdmin = await verifyAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const { status, rejectionReason, adminNote, language } = body;

  if (!status) {
    return NextResponse.json({ error: "Missing status field" }, { status: 400 });
  }

  const updated = await updateBookingStatus(id, status, rejectionReason, adminNote);
  if (!updated) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const effectiveLang = language || updated.language || "dual";
  const studioConfig = getStudioConfig();
  let telegramMessage = "";
  let telegramUrl = "";

  if (status === "APPROVED") {
    telegramMessage = getBookingApprovedMessage(
      {
        id: updated.id,
        clientName: updated.clientName,
        phone: updated.phone,
        telegramUsername: updated.telegramUsername,
        packageName: updated.packageName,
        eventDate: updated.eventDate,
        timeSlot: updated.timeSlot,
        language: effectiveLang,
      },
      studioConfig
    );
    if (updated.telegramUsername) {
      telegramUrl = getTelegramDirectUrl(updated.telegramUsername, telegramMessage);
    }
    // Best-effort bot push
    sendTelegramBotMessage(
      `✅ <b>Booking Approved (#${updated.id})</b>\n\n` +
      `<b>Client:</b> ${updated.clientName}\n` +
      `<b>Telegram:</b> ${updated.telegramUsername ? `@${updated.telegramUsername}` : "N/A"}\n` +
      `<b>Package:</b> ${updated.packageName}\n` +
      `<b>Date:</b> ${updated.eventDate} @ ${updated.timeSlot}\n\n` +
      `<i>Payment instructions prepared.</i>`
    ).catch(() => {});
  } else if (status === "REJECTED") {
    telegramMessage = getBookingRejectedMessage(
      {
        id: updated.id,
        clientName: updated.clientName,
        phone: updated.phone,
        telegramUsername: updated.telegramUsername,
        packageName: updated.packageName,
        eventDate: updated.eventDate,
        timeSlot: updated.timeSlot,
        language: effectiveLang,
      },
      rejectionReason || "SCHEDULE_CLASH",
      adminNote,
      studioConfig
    );
    if (updated.telegramUsername) {
      telegramUrl = getTelegramDirectUrl(updated.telegramUsername, telegramMessage);
    }
    // Best-effort bot push
    sendTelegramBotMessage(
      `❌ <b>Booking Rejected (#${updated.id})</b>\n\n` +
      `<b>Client:</b> ${updated.clientName}\n` +
      `<b>Telegram:</b> ${updated.telegramUsername ? `@${updated.telegramUsername}` : "N/A"}\n` +
      `<b>Reason:</b> ${rejectionReason || "Schedule Clash"}\n` +
      `<b>Reschedule Link Dispatched:</b> Yes`
    ).catch(() => {});
  }

  return NextResponse.json({
    ...updated,
    telegramMessage,
    telegramUrl,
  });
}
