"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Calendar as CalendarIcon,
  ListFilter,
  XCircle,
  Phone,
  Mail,
  MapPin,
  Eye,
  Check,
  ChevronLeft,
  ChevronRight,
  Filter,
  Send,
  Copy,
  ExternalLink,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  CreditCard,
  X,
  Layers,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";
import { StudioConfig } from "@/types/studio";
import {
  getBookingApprovedMessage,
  getBookingRejectedMessage,
  getTelegramDirectUrl,
  getStudioTelegramUrl,
  cleanTelegramUsername,
  REJECTION_REASONS,
  STUDIO_INFO,
  RejectionReasonType,
} from "@/lib/telegram";

interface Booking {
  id: string;
  clientName: string;
  phone: string;
  email: string;
  telegramUsername?: string;
  language?: "en" | "am" | "dual";
  location?: string;
  notes?: string;
  packageName?: string;
  eventDate: string;
  timeSlot: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "COMPLETED" | "CANCELLED";
  paymentProofUrl?: string;
  paymentMethod?: string;
  rejectionReason?: string;
  adminNote?: string;
  createdAt: string;
}

export default function AdminBookingManager() {
  const { t, language } = useLanguage();
  const isAm = language === "am";

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"LIST" | "CALENDAR">("LIST");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  // Modals for Telegram workflows
  const [bookingToApprove, setBookingToApprove] = useState<Booking | null>(null);
  const [bookingToReject, setBookingToReject] = useState<Booking | null>(null);
  const [selectedReason, setSelectedReason] = useState<RejectionReasonType>("SCHEDULE_CLASH");
  const [customReasonNote, setCustomReasonNote] = useState("");
  const [actionLanguage, setActionLanguage] = useState<"am" | "en" | "dual">("dual");
  const [studioConfig, setStudioConfig] = useState<StudioConfig | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Calendar month state
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());

  const fetchBookings = () => {
    setLoading(true);
    fetch("/api/bookings")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setBookings(data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBookings();
    fetch("/api/studio-info")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setStudioConfig(data);
      })
      .catch(() => {});
  }, []);

  const handleCopyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleUpdateStatus = async (
    id: string,
    status: Booking["status"],
    rejectionReason?: string,
    adminNote?: string,
    openTelegramUrl?: string
  ) => {
    setIsUpdatingStatus(true);
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, rejectionReason, adminNote, language: actionLanguage }),
      });
      if (res.ok) {
        const updated = await res.json();
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status, rejectionReason, adminNote } : b))
        );
        if (selectedBooking?.id === id) {
          setSelectedBooking({ ...selectedBooking, status, rejectionReason, adminNote });
        }

        // Close action modals
        setBookingToApprove(null);
        setBookingToReject(null);
        setCustomReasonNote("");

        // Open Telegram if deep link requested
        if (openTelegramUrl) {
          window.open(openTelegramUrl, "_blank");
        }
      } else {
        alert("Failed to update booking status.");
      }
    } catch {
      alert("Error updating status.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const filteredBookings =
    statusFilter === "ALL"
      ? bookings
      : bookings.filter((b) => b.status === statusFilter);

  // Calendar helpers
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const STATUS_KEYS = ["ALL", "PENDING", "APPROVED", "COMPLETED", "REJECTED", "CANCELLED"] as const;

  return (
    <div className="space-y-8">
      {/* Header & View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-blue-900 dark:text-blue-300 font-[family-name:var(--font-display)]">
            {t("admin.bookingsManager")}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {isAm
              ? "የደንበኞች የቦታ ማስያዣ ጥያቄዎችን፣ የቴሌግራም ማሳወቂያዎችን እና ክፍያዎችን ያስተዳድሩ"
              : "Manage customer bookings, Telegram approval/rejection updates, and payment receipts."}
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-sm rounded-xl p-1">
          <button
            onClick={() => setViewMode("LIST")}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
              viewMode === "LIST"
                ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 shadow-sm border border-blue-200 dark:border-blue-800"
                : "text-slate-500 dark:text-zinc-400 hover:text-blue-900 dark:hover:text-white"
            }`}
          >
            <ListFilter size={16} /> {t("admin.listView")}
          </button>
          <button
            onClick={() => setViewMode("CALENDAR")}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
              viewMode === "CALENDAR"
                ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 shadow-sm border border-blue-200 dark:border-blue-800"
                : "text-slate-500 dark:text-zinc-400 hover:text-blue-900 dark:hover:text-white"
            }`}
          >
            <CalendarIcon size={16} /> {t("admin.calendarView")}
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none max-w-full border-b border-slate-200 dark:border-zinc-800">
        <span className="text-xs text-slate-500 dark:text-slate-400 mr-2 flex items-center gap-1 font-bold tracking-wider uppercase shrink-0">
          <Filter size={14} className="text-blue-600 dark:text-blue-400" /> {t("admin.statusFilter")}:
        </span>
        {STATUS_KEYS.map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold border transition shrink-0 whitespace-nowrap ${
              statusFilter === st
                ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 shadow-sm border-blue-200 dark:border-blue-800"
                : "bg-slate-50 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 border-slate-200 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-700 hover:text-blue-900 dark:hover:text-white"
            }`}
          >
            {t(`admin.${st.toLowerCase()}`)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-500 dark:text-slate-400">{t("admin.uploading")}</div>
      ) : viewMode === "LIST" ? (
        /* LIST VIEW */
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 dark:text-zinc-300">
              <thead className="border-b border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800/60 text-xs font-bold uppercase text-slate-500 dark:text-zinc-400">
                <tr>
                  <th className="px-5 py-4">{t("admin.client")}</th>
                  <th className="px-5 py-4">{t("admin.package")}</th>
                  <th className="px-5 py-4">{t("admin.dateAndSlot")}</th>
                  <th className="px-5 py-4">{t("admin.contactHeader")} / Telegram</th>
                  <th className="px-5 py-4">{t("admin.statusHeader")}</th>
                  <th className="px-5 py-4 text-right">{t("admin.actionsHeader")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                {filteredBookings.map((b) => {
                  const cleanTg = cleanTelegramUsername(b.telegramUsername);
                  return (
                    <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-zinc-800/40 transition">
                      <td className="px-5 py-4">
                        <div className="font-bold text-blue-900 dark:text-blue-300">{b.clientName}</div>
                        {b.paymentProofUrl && (
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-0.5 font-bold">
                            <Check size={12} /> {t("admin.receiptUploaded")}
                          </span>
                        )}
                        <span className="text-[10px] font-mono text-slate-400 dark:text-zinc-500">#{b.id}</span>
                      </td>
                      <td className="px-5 py-4 text-slate-600 dark:text-zinc-300 font-medium">
                        {b.packageName || t("admin.navPackages")}
                      </td>
                      <td className="px-5 py-4">
                        <span className="font-mono text-xs text-slate-700 dark:text-zinc-300 font-bold">{b.eventDate}</span>
                        <div className="text-xs text-blue-700 dark:text-blue-400 font-bold">{b.timeSlot}</div>
                      </td>
                      <td className="px-5 py-4 text-xs space-y-1">
                        <div className="text-slate-700 dark:text-zinc-200 font-medium">{b.phone}</div>
                        {cleanTg ? (
                          <a
                            href={`https://t.me/${cleanTg}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline font-bold"
                          >
                            <Send size={12} />
                            <span>@{cleanTg}</span>
                            <ExternalLink size={10} />
                          </a>
                        ) : (
                          <div className="text-[11px] text-slate-400 dark:text-zinc-500 italic">No Telegram</div>
                        )}
                        <div className="flex items-center gap-1.5 pt-0.5">
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700">
                            {b.language === "am" ? "🇪🇹 AM" : b.language === "en" ? "🇺🇸 EN" : "🌐 DUAL"}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                            b.status === "APPROVED"
                              ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40"
                              : b.status === "PENDING"
                              ? "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40"
                              : b.status === "REJECTED" || b.status === "CANCELLED"
                              ? "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/40"
                              : "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/40"
                          }`}
                        >
                          {t(`admin.${b.status.toLowerCase()}`)}
                        </span>
                        {b.rejectionReason && (
                          <div className="text-[10px] text-red-500 dark:text-red-400 font-medium mt-1 truncate max-w-[150px]">
                            {b.rejectionReason}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedBooking(b)}
                            className="rounded-lg p-2 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 transition cursor-pointer"
                            title={t("admin.viewDetails")}
                          >
                            <Eye size={16} />
                          </button>
                          {b.status === "PENDING" && (
                            <>
                              <button
                                onClick={() => {
                                  setBookingToApprove(b);
                                  setActionLanguage("dual");
                                }}
                                className="rounded-lg px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition flex items-center gap-1 shadow-xs cursor-pointer"
                                title="Approve & Send Payment Request via Telegram"
                              >
                                <Check size={13} />
                                <span>{t("admin.approve")}</span>
                              </button>
                              <button
                                onClick={() => {
                                  setBookingToReject(b);
                                  setSelectedReason("SCHEDULE_CLASH");
                                  setCustomReasonNote("");
                                  setActionLanguage("dual");
                                }}
                                className="rounded-lg px-2.5 py-1.5 bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300 font-bold text-xs hover:bg-red-200 dark:hover:bg-red-900 transition border border-red-200 dark:border-red-800 flex items-center gap-1 cursor-pointer"
                                title="Reject & Send Reschedule Link via Telegram"
                              >
                                <X size={13} />
                                <span>{t("admin.reject")}</span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* CALENDAR VIEW */
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-blue-900 dark:text-blue-300">
              {currentMonth.toLocaleString("default", { month: "long", year: "numeric" })}
            </h2>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
                className="p-2 rounded-lg bg-slate-50 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-700 border border-slate-200 dark:border-zinc-700 cursor-pointer"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
                className="p-2 rounded-lg bg-slate-50 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-700 border border-slate-200 dark:border-zinc-700 cursor-pointer"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto pb-2">
            <div className="min-w-[700px] space-y-4">
              <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-500 dark:text-zinc-400 border-b border-slate-200 dark:border-zinc-800 pb-2">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                  <div key={d}>{d}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: firstDay }).map((_, i) => (
                  <div key={`empty-${i}`} className="h-28 rounded-xl bg-slate-50/50 dark:bg-zinc-800/20" />
                ))}

                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const dayNum = i + 1;
                  const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
                  const dayBookings = filteredBookings.filter((b) => b.eventDate === dateStr);

                  return (
                    <div
                      key={dayNum}
                      className="h-28 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm p-2 overflow-y-auto space-y-1"
                    >
                      <span className="text-xs font-bold text-slate-400 dark:text-zinc-500">{dayNum}</span>
                      {dayBookings.map((b) => (
                        <div
                          key={b.id}
                          onClick={() => setSelectedBooking(b)}
                          className={`cursor-pointer rounded p-1 text-[10px] font-bold truncate transition ${
                            b.status === "APPROVED"
                              ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40"
                              : b.status === "PENDING"
                              ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40"
                              : "bg-slate-50 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700"
                          }`}
                        >
                          {b.timeSlot} - {b.clientName}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* APPROVAL & PAYMENT REQUEST MODAL */}
      {bookingToApprove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-7 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                  <Check size={18} strokeWidth={2.5} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-blue-900 dark:text-blue-300">
                    {isAm ? "የቦታ ማስያዣ ማረጋገጫ እና የቅድመ ክፍያ ጥሪ" : "Approve Booking & Request Advance Payment"}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    #{bookingToApprove.id} • {bookingToApprove.clientName}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setBookingToApprove(null)}
                className="text-slate-400 hover:text-blue-900 dark:hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* Client summary */}
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700 text-xs">
              <div>
                <span className="text-slate-500 dark:text-zinc-400 font-bold block">{t("admin.package")}:</span>
                <span className="font-bold text-blue-900 dark:text-blue-300">{bookingToApprove.packageName}</span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-zinc-400 font-bold block">{t("admin.dateAndSlot")}:</span>
                <span className="font-bold text-blue-700 dark:text-blue-400">
                  {bookingToApprove.eventDate} @ {bookingToApprove.timeSlot}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-zinc-400 font-bold block">Telegram:</span>
                <span className="font-bold text-sky-600 dark:text-sky-400">
                  {bookingToApprove.telegramUsername ? `@${cleanTelegramUsername(bookingToApprove.telegramUsername)}` : (isAm ? "ያልተሞላ (ስልክ ብቻ)" : "None (Phone only)")}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-zinc-400 font-bold block">{isAm ? "የደንበኛው ቋንቋ:" : "Language:"}</span>
                <span className="font-bold text-slate-700 dark:text-zinc-300">
                  {bookingToApprove.language === "am" ? "🇪🇹 Amharic" : bookingToApprove.language === "en" ? "🇺🇸 English" : "🌐 Dual"}
                </span>
              </div>
            </div>

            {/* Notice if client has no Telegram */}
            {!bookingToApprove.telegramUsername && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300">
                <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                <p>
                  {isAm
                    ? `ይህ ደንበኛ የቴሌግራም ዩዘርኔም አላስገባም። በስልክ (${bookingToApprove.phone}) ደውለው ካረጋገጡ በኋላ "በሲስተሙ ብቻ አረጋግጥ" የሚለውን መጫን ይችላሉ።`
                    : `This client did not provide a Telegram handle. If you verified them via phone (${bookingToApprove.phone}), click "Approve in System".`}
                </p>
              </div>
            )}

            {/* Pre-formatted Telegram Payment Message Preview */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
                    <Send size={13} className="text-sky-500" />
                    <span>{isAm ? "የቴሌግራም መልእክት ቅድመ-ዕይታ" : "Telegram Message Preview"}</span>
                  </label>
                  {/* Language Switcher */}
                  <div className="inline-flex rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 p-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setActionLanguage("dual")}
                      className={`px-2 py-0.5 rounded-md transition ${
                        actionLanguage === "dual"
                          ? "bg-white dark:bg-zinc-700 text-blue-700 dark:text-blue-300 shadow-xs"
                          : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                      }`}
                    >
                      🌐 {isAm ? "ሁለቱም (Dual)" : "Dual"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActionLanguage("am")}
                      className={`px-2 py-0.5 rounded-md transition ${
                        actionLanguage === "am"
                          ? "bg-white dark:bg-zinc-700 text-blue-700 dark:text-blue-300 shadow-xs"
                          : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                      }`}
                    >
                      🇪🇹 አማርኛ
                    </button>
                    <button
                      type="button"
                      onClick={() => setActionLanguage("en")}
                      className={`px-2 py-0.5 rounded-md transition ${
                        actionLanguage === "en"
                          ? "bg-white dark:bg-zinc-700 text-blue-700 dark:text-blue-300 shadow-xs"
                          : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                      }`}
                    >
                      🇺🇸 English
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      getBookingApprovedMessage(
                        {
                          id: bookingToApprove.id,
                          clientName: bookingToApprove.clientName,
                          phone: bookingToApprove.phone,
                          packageName: bookingToApprove.packageName,
                          eventDate: bookingToApprove.eventDate,
                          timeSlot: bookingToApprove.timeSlot,
                          language: actionLanguage,
                        },
                        studioConfig
                      ),
                      "approved-msg"
                    )
                  }
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-bold cursor-pointer"
                >
                  <Copy size={13} />
                  <span>{copiedKey === "approved-msg" ? (isAm ? "ተቀድቷል!" : "Copied!") : (isAm ? "መልእክቱን ቅዳ" : "Copy Text")}</span>
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs whitespace-pre-line leading-relaxed max-h-56 overflow-y-auto border border-slate-700">
                {getBookingApprovedMessage(
                  {
                    id: bookingToApprove.id,
                    clientName: bookingToApprove.clientName,
                    phone: bookingToApprove.phone,
                    packageName: bookingToApprove.packageName,
                    eventDate: bookingToApprove.eventDate,
                    timeSlot: bookingToApprove.timeSlot,
                    language: actionLanguage,
                  },
                  studioConfig
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleUpdateStatus(bookingToApprove.id, "APPROVED")}
                disabled={isUpdatingStatus}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 text-xs font-bold transition cursor-pointer"
                title={isAm ? "በስልክ ከተስማማችሁ ወይም ቴሌግራም መክፈት ካልፈለጉ" : "If verified offline or by phone"}
              >
                {isAm ? "በሲስተሙ ብቻ አረጋግጥ (ያለ ቴሌግራም)" : "Approve in System (Without Telegram)"}
              </button>

              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => {
                  const message = getBookingApprovedMessage(
                    {
                      id: bookingToApprove.id,
                      clientName: bookingToApprove.clientName,
                      phone: bookingToApprove.phone,
                      packageName: bookingToApprove.packageName,
                      eventDate: bookingToApprove.eventDate,
                      timeSlot: bookingToApprove.timeSlot,
                      language: actionLanguage,
                    },
                    studioConfig
                  );
                  const cleanTg = cleanTelegramUsername(bookingToApprove.telegramUsername);
                  const tgUrl = cleanTg
                    ? getTelegramDirectUrl(cleanTg, message)
                    : getStudioTelegramUrl(message, studioConfig);

                  handleUpdateStatus(bookingToApprove.id, "APPROVED", undefined, undefined, tgUrl);
                }}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send size={15} />
                <span>
                  {bookingToApprove.telegramUsername
                    ? (isAm ? `አረጋግጥ እና በቴሌግራም ላክ (@${cleanTelegramUsername(bookingToApprove.telegramUsername)})` : `Approve & Send on Telegram (@${cleanTelegramUsername(bookingToApprove.telegramUsername)})`)
                    : (isAm ? "አረጋግጥ እና የስቱዲዮ ቴሌግራም ክፈት" : "Approve & Open Studio Telegram")}
                </span>
                <ExternalLink size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REJECTION & RESCHEDULING MODAL */}
      {bookingToReject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-7 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-red-500 text-white flex items-center justify-center shadow-xs">
                  <X size={18} strokeWidth={2.5} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-blue-900 dark:text-blue-300">
                    {isAm ? "የቦታ ማስያዣ ውድቅ ማድረጊያ እና የቀን ማስተካከያ" : "Reject Booking & Send Reschedule Link"}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    #{bookingToReject.id} • {bookingToReject.clientName} ({bookingToReject.eventDate} @ {bookingToReject.timeSlot})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setBookingToReject(null)}
                className="text-slate-400 hover:text-blue-900 dark:hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* Select Reason */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-slate-700 dark:text-zinc-300">
                {isAm ? "የውድቅ ማድረጊያ ምክንያት ይምረጡ:" : "Select Rejection Reason:"}
              </label>
              <div className="space-y-2">
                {REJECTION_REASONS.map((reason) => {
                  const isSelected = selectedReason === reason.key;
                  return (
                    <div
                      key={reason.key}
                      onClick={() => setSelectedReason(reason.key as RejectionReasonType)}
                      className={`p-3 rounded-xl border text-xs cursor-pointer transition flex items-start gap-2.5 ${
                        isSelected
                          ? "border-red-500 bg-red-50/70 dark:bg-red-950/40 text-red-900 dark:text-red-200"
                          : "border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-850 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800"
                      }`}
                    >
                      <input
                        type="radio"
                        checked={isSelected}
                        onChange={() => setSelectedReason(reason.key as RejectionReasonType)}
                        className="mt-0.5 text-red-600 focus:ring-red-500"
                      />
                      <div className="space-y-0.5">
                        <p className="font-bold">{isAm ? reason.labelAm : reason.labelEn}</p>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                          {isAm ? reason.descAm : reason.descEn}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Optional Custom Note */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 block mb-1">
                {isAm ? "ተጨማሪ ማስታወሻ / ልዩ ማብራሪያ (አማራጭ):" : "Custom Explanation Note (Optional):"}
              </label>
              <textarea
                rows={2}
                placeholder={
                  isAm
                    ? "ለምሳሌ፡ በዚህ ቀን ከሰዓት በኋላ ሌላ ሰርግ ስላለ በጠዋት 03:00 ማስተካከል ይችላሉ..."
                    : "e.g. We have another wedding booked at 2 PM, but 10 AM is available..."
                }
                value={customReasonNote}
                onChange={(e) => setCustomReasonNote(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 p-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-red-500"
              />
            </div>

            {/* Message Preview */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
                    <Send size={13} className="text-sky-500" />
                    <span>{isAm ? "ለደንበኛው የሚላከው መልእክት" : "Message Sent to Client"}</span>
                  </label>
                  {/* Language Switcher */}
                  <div className="inline-flex rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 p-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setActionLanguage("dual")}
                      className={`px-2 py-0.5 rounded-md transition ${
                        actionLanguage === "dual"
                          ? "bg-white dark:bg-zinc-700 text-blue-700 dark:text-blue-300 shadow-xs"
                          : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                      }`}
                    >
                      🌐 {isAm ? "ሁለቱም (Dual)" : "Dual"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActionLanguage("am")}
                      className={`px-2 py-0.5 rounded-md transition ${
                        actionLanguage === "am"
                          ? "bg-white dark:bg-zinc-700 text-blue-700 dark:text-blue-300 shadow-xs"
                          : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                      }`}
                    >
                      🇪🇹 አማርኛ
                    </button>
                    <button
                      type="button"
                      onClick={() => setActionLanguage("en")}
                      className={`px-2 py-0.5 rounded-md transition ${
                        actionLanguage === "en"
                          ? "bg-white dark:bg-zinc-700 text-blue-700 dark:text-blue-300 shadow-xs"
                          : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                      }`}
                    >
                      🇺🇸 English
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      getBookingRejectedMessage(
                        {
                          id: bookingToReject.id,
                          clientName: bookingToReject.clientName,
                          phone: bookingToReject.phone,
                          packageName: bookingToReject.packageName,
                          eventDate: bookingToReject.eventDate,
                          timeSlot: bookingToReject.timeSlot,
                          language: actionLanguage,
                        },
                        selectedReason,
                        customReasonNote,
                        studioConfig
                      ),
                      "rejected-msg"
                    )
                  }
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-bold cursor-pointer"
                >
                  <Copy size={13} />
                  <span>{copiedKey === "rejected-msg" ? (isAm ? "ተቀድቷል!" : "Copied!") : (isAm ? "መልእክቱን ቅዳ" : "Copy Text")}</span>
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs whitespace-pre-line leading-relaxed max-h-52 overflow-y-auto border border-slate-700">
                {getBookingRejectedMessage(
                  {
                    id: bookingToReject.id,
                    clientName: bookingToReject.clientName,
                    phone: bookingToReject.phone,
                    packageName: bookingToReject.packageName,
                    eventDate: bookingToReject.eventDate,
                    timeSlot: bookingToReject.timeSlot,
                    language: actionLanguage,
                  },
                  selectedReason,
                  customReasonNote,
                  studioConfig
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  handleUpdateStatus(
                    bookingToReject.id,
                    "REJECTED",
                    selectedReason,
                    customReasonNote
                  )
                }
                disabled={isUpdatingStatus}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 text-xs font-bold transition cursor-pointer"
                title={isAm ? "በስልክ ካሳወቋቸው ወይም ቴሌግራም መክፈት ካልፈለጉ" : "If notified offline or by phone"}
              >
                {isAm ? "በሲስተሙ ብቻ ውድቅ አድርግ (ያለ ቴሌግራም)" : "Reject in System (Without Telegram)"}
              </button>

              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => {
                  const message = getBookingRejectedMessage(
                    {
                      id: bookingToReject.id,
                      clientName: bookingToReject.clientName,
                      phone: bookingToReject.phone,
                      packageName: bookingToReject.packageName,
                      eventDate: bookingToReject.eventDate,
                      timeSlot: bookingToReject.timeSlot,
                      language: actionLanguage,
                    },
                    selectedReason,
                    customReasonNote,
                    studioConfig
                  );
                  const cleanTg = cleanTelegramUsername(bookingToReject.telegramUsername);
                  const tgUrl = cleanTg
                    ? getTelegramDirectUrl(cleanTg, message)
                    : getStudioTelegramUrl(message, studioConfig);

                  handleUpdateStatus(
                    bookingToReject.id,
                    "REJECTED",
                    selectedReason,
                    customReasonNote,
                    tgUrl
                  );
                }}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md shadow-red-600/20 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send size={15} />
                <span>
                  {bookingToReject.telegramUsername
                    ? (isAm ? `ውድቅ አድርግ እና በቴሌግራም ላክ (@${cleanTelegramUsername(bookingToReject.telegramUsername)})` : `Reject & Send on Telegram (@${cleanTelegramUsername(bookingToReject.telegramUsername)})`)
                    : (isAm ? "ውድቅ አድርግ እና የስቱዲዮ ቴሌግራም ክፈት" : "Reject & Open Studio Telegram")}
                </span>
                <ExternalLink size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DETAIL MODAL */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-8 shadow-2xl space-y-5 sm:space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-4">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-1 rounded-full border border-amber-200 dark:border-amber-800/40">
                  #{selectedBooking.id}
                </span>
                <h3 className="text-xl font-bold text-blue-900 dark:text-blue-300 mt-2">{selectedBooking.clientName}</h3>
              </div>
              <button onClick={() => setSelectedBooking(null)} className="text-slate-400 hover:text-blue-900 dark:hover:text-white">
                <XCircle size={22} />
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-600 dark:text-zinc-300">
              <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-zinc-800/50 p-4 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm">
                <div>
                  <span className="text-slate-500 dark:text-zinc-400 font-bold">{t("admin.package")}:</span>
                  <p className="font-bold text-blue-900 dark:text-blue-300 text-sm mt-0.5">{selectedBooking.packageName}</p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-zinc-400 font-bold">{t("admin.dateAndSlot")}:</span>
                  <p className="font-bold text-blue-700 dark:text-blue-400 text-sm mt-0.5">
                    {selectedBooking.eventDate} @ {selectedBooking.timeSlot}
                  </p>
                </div>
              </div>

              <div className="space-y-2 p-4 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-xl shadow-sm">
                <p className="flex items-center gap-2"><Phone size={14} className="text-blue-600 dark:text-blue-400" /> {selectedBooking.phone}</p>
                <p className="flex items-center gap-2"><Mail size={14} className="text-blue-600 dark:text-blue-400" /> {selectedBooking.email}</p>
                {selectedBooking.telegramUsername && (
                  <p className="flex items-center gap-2">
                    <Send size={14} className="text-sky-500" />
                    <a
                      href={`https://t.me/${cleanTelegramUsername(selectedBooking.telegramUsername)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sky-600 dark:text-sky-400 font-bold hover:underline inline-flex items-center gap-1"
                    >
                      @{cleanTelegramUsername(selectedBooking.telegramUsername)}
                      <ExternalLink size={11} />
                    </a>
                  </p>
                )}
                {selectedBooking.location && (
                  <p className="flex items-center gap-2"><MapPin size={14} className="text-blue-600 dark:text-blue-400" /> {selectedBooking.location}</p>
                )}
                {selectedBooking.paymentMethod && (
                  <p className="flex items-center gap-2">
                    <CreditCard size={14} className="text-amber-500" />
                    <span>
                      <strong className="text-slate-700 dark:text-zinc-200">Payment Method:</strong>{" "}
                      {selectedBooking.paymentMethod === "BOA"
                        ? "Bank of Abyssinia (BOA / አቢሲኒያ)"
                        : selectedBooking.paymentMethod === "AMHARA"
                        ? "Amhara Bank (አማራ ባንክ)"
                        : selectedBooking.paymentMethod === "CBE"
                        ? "Commercial Bank of Ethiopia (CBE / ንግድ ባንክ)"
                        : "Telebirr (ቴሌብር)"}
                    </span>
                  </p>
                )}
                <p className="text-[11px] text-slate-500">Language: {selectedBooking.language === "am" ? "🇪🇹 Amharic" : selectedBooking.language === "en" ? "🇺🇸 English" : "🌐 Dual"}</p>
              </div>

              {selectedBooking.rejectionReason && (
                <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50">
                  <span className="font-bold text-red-800 dark:text-red-300">Rejection Reason:</span>
                  <p className="mt-1 text-red-700 dark:text-red-400 font-medium">{selectedBooking.rejectionReason}</p>
                  {selectedBooking.adminNote && (
                    <p className="text-xs text-red-600 dark:text-red-300 mt-1 italic">{selectedBooking.adminNote}</p>
                  )}
                </div>
              )}

              {selectedBooking.notes && (
                <div className="p-4 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40">
                  <span className="font-bold text-blue-900 dark:text-blue-300">{t("booking.notes")}:</span>
                  <p className="mt-1 text-slate-700 dark:text-zinc-300 italic font-medium">{selectedBooking.notes}</p>
                </div>
              )}

              {selectedBooking.paymentProofUrl && (
                <div>
                  <span className="font-bold text-blue-900 dark:text-blue-300 block mb-2">{t("booking.paymentProof")}:</span>
                  <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-800">
                    <Image
                      src={selectedBooking.paymentProofUrl}
                      alt="Payment Receipt"
                      fill
                      className="object-contain"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Status Actions */}
            <div className="pt-4 border-t border-slate-200 dark:border-zinc-800 flex flex-wrap justify-between items-center gap-3">
              <span className="text-xs text-slate-500 dark:text-zinc-400 font-bold">
                {t("admin.statusHeader")}: <strong className="text-blue-900 dark:text-blue-300">{t(`admin.${selectedBooking.status.toLowerCase()}`)}</strong>
              </span>
              <div className="flex flex-wrap gap-2">
                {selectedBooking.status === "PENDING" && (
                  <>
                    <button
                      onClick={() => {
                        setBookingToApprove(selectedBooking);
                        setActionLanguage("dual");
                      }}
                      className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600 transition shadow-sm flex items-center gap-1 cursor-pointer"
                    >
                      <Check size={14} />
                      <span>{t("admin.approve")}</span>
                    </button>
                    <button
                      onClick={() => {
                        setBookingToReject(selectedBooking);
                        setSelectedReason("SCHEDULE_CLASH");
                        setCustomReasonNote("");
                        setActionLanguage("dual");
                      }}
                      className="rounded-full bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 px-4 py-2 text-xs font-bold hover:bg-red-200 transition flex items-center gap-1 cursor-pointer"
                    >
                      <X size={14} />
                      <span>{t("admin.reject")}</span>
                    </button>
                  </>
                )}

                {selectedBooking.status === "APPROVED" && (
                  <button
                    onClick={() => {
                      setBookingToApprove(selectedBooking);
                      setActionLanguage("dual");
                    }}
                    className="rounded-full border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 px-4 py-2 text-xs font-bold hover:bg-sky-100 transition flex items-center gap-1 cursor-pointer"
                  >
                    <Send size={13} />
                    <span>{isAm ? "የክፍያ መመሪያ በቴሌግራም ድጋሚ ላክ" : "Resend Payment Details"}</span>
                  </button>
                )}

                <button
                  onClick={() => handleUpdateStatus(selectedBooking.id, "COMPLETED")}
                  className="rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition shadow-sm cursor-pointer"
                >
                  {t("admin.markCompleted")}
                </button>
                <button
                  onClick={() => handleUpdateStatus(selectedBooking.id, "CANCELLED")}
                  className="rounded-full border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 px-3 py-2 text-xs font-bold hover:bg-slate-100 dark:hover:bg-zinc-700 transition cursor-pointer"
                >
                  {t("admin.cancel")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
