"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Clock,
  CheckCircle,
  Image as ImageIcon,
  Plus,
  ArrowUpRight,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";

interface Booking {
  id: string;
  clientName: string;
  packageName?: string;
  eventDate: string;
  timeSlot: string;
  status: string;
  paymentMethod?: string;
}

export default function AdminDashboardOverview() {
  const { t } = useLanguage();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [mediaCount, setMediaCount] = useState(0);
  const [packageCount, setPackageCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/bookings").then((res) => (res.ok ? res.json() : [])),
      fetch("/api/media").then((res) => (res.ok ? res.json() : [])),
      fetch("/api/packages").then((res) => (res.ok ? res.json() : [])),
    ])
      .then(([bData, mData, pData]) => {
        if (Array.isArray(bData)) setBookings(bData);
        if (Array.isArray(mData)) setMediaCount(mData.length);
        if (Array.isArray(pData)) setPackageCount(pData.length);
      })
      .finally(() => setLoading(false));
  }, []);

  const totalBookings = bookings.length;
  const pendingBookings = bookings.filter((b) => b.status === "PENDING").length;
  const approvedBookings = bookings.filter((b) => b.status === "APPROVED" || b.status === "COMPLETED").length;

  return (
    <div className="space-y-8">
      {/* Top Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-blue-900 dark:text-blue-300 font-[family-name:var(--font-display)]">
            {t("admin.overviewTitle")}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("admin.overviewSubtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Link
            href="/admin/media"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition shadow-sm shadow-blue-600/20"
          >
            <Plus size={16} />
            {t("admin.uploadMedia")}
          </Link>
          <Link
            href="/admin/packages"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 shadow-sm px-5 py-2.5 text-xs font-bold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-750 transition"
          >
            {t("admin.managePackages")}
          </Link>
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 shadow-sm px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-750 transition"
          >
            <ShieldCheck size={16} />
            {t("admin.navSettings")}
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t("admin.totalBookings")}</span>
            <div className="h-10 w-10 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center justify-center border border-sky-100 dark:border-sky-900/50">
              <CalendarCheck size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-blue-900 dark:text-blue-300">{totalBookings}</span>
            <span className="text-xs text-sky-600 dark:text-sky-400 flex items-center gap-1 font-medium">
              <TrendingUp size={14} /> {t("admin.active")}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t("admin.pendingReview")}</span>
            <div className="h-10 w-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-100 dark:border-amber-900/50">
              <Clock size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-amber-600 dark:text-amber-400">{pendingBookings}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">{t("admin.needsApproval")}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t("admin.approvedDone")}</span>
            <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/50">
              <CheckCircle size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{approvedBookings}</span>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">{t("admin.confirmed")}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t("admin.galleryMedia")}</span>
            <div className="h-10 w-10 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center border border-purple-100 dark:border-purple-900/50">
              <ImageIcon size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-blue-900 dark:text-blue-300">{mediaCount}</span>
            <span className="text-xs text-purple-600 dark:text-purple-400 font-medium">{packageCount} {t("admin.navPackages")}</span>
          </div>
        </div>
      </div>

      {/* Recent Bookings Section */}
      <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-blue-900 dark:text-blue-300 font-[family-name:var(--font-display)]">
              {t("admin.recentInquiries")}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t("admin.latestSubmissions")}</p>
          </div>
          <Link
            href="/admin/bookings"
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            {t("admin.viewAll")} <ArrowUpRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-500 dark:text-slate-400">{t("admin.uploading")}</div>
        ) : bookings.length === 0 ? (
          <div className="py-12 text-center text-slate-500 dark:text-slate-400">{t("portfolio.noMediaFound")}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 dark:text-zinc-300">
              <thead className="border-b border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800/60 text-xs font-bold uppercase text-slate-500 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-3">{t("admin.client")}</th>
                  <th className="px-4 py-3">{t("admin.package")}</th>
                  <th className="px-4 py-3">{t("admin.dateAndSlot")}</th>
                  <th className="px-4 py-3">{t("admin.paymentHeader")}</th>
                  <th className="px-4 py-3">{t("admin.statusHeader")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                {bookings.slice(0, 5).map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-zinc-800/40 transition">
                    <td className="px-4 py-3 font-bold text-blue-900 dark:text-blue-300">{b.clientName}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-zinc-300 font-medium">{b.packageName || t("admin.navPackages")}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-zinc-400">
                      {b.eventDate} @ {b.timeSlot}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 dark:text-zinc-400">{b.paymentMethod || "TELEBIRR"}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
