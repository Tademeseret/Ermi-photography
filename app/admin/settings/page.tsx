"use client";

import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Mail,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  X,
  Loader2,
  ShieldAlert,
  UserCheck,
  Building2,
  Phone,
  Send,
  MapPin,
  Clock,
  CreditCard,
  Globe,
  Save,
  Check,
  Share2,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";
import { StudioConfig, DEFAULT_STUDIO_CONFIG } from "@/types/studio";
import { validatePhone, validateEmail, validateTelegramUsername } from "@/lib/validation";

export default function AdminSettingsPage() {
  const { t, language } = useLanguage();
  const isAm = language === "am";

  const [activeTab, setActiveTab] = useState<"studio" | "security">("studio");

  // Studio config state
  const [studioConfig, setStudioConfig] = useState<StudioConfig>(DEFAULT_STUDIO_CONFIG);
  const [loadingStudio, setLoadingStudio] = useState(true);
  const [isSavingStudio, setIsSavingStudio] = useState(false);

  // Admin security state
  const [activeEmail, setActiveEmail] = useState("");
  const [loadingInitial, setLoadingInitial] = useState(true);

  // Email update state
  const [newEmail, setNewEmail] = useState("");
  const [emailCurrentPassword, setEmailCurrentPassword] = useState("");
  const [showEmailCurrentPassword, setShowEmailCurrentPassword] = useState(false);
  const [isUpdatingEmail, setIsUpdatingEmail] = useState(false);

  // Password update state
  const [passwordCurrentPassword, setPasswordCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswordCurrentPassword, setShowPasswordCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Security PIN update state
  const [activePin, setActivePin] = useState("749201");
  const [pinCurrentPassword, setPinCurrentPassword] = useState("");
  const [newSecurityPin, setNewSecurityPin] = useState("");
  const [confirmSecurityPin, setConfirmSecurityPin] = useState("");
  const [showPinCurrentPassword, setShowPinCurrentPassword] = useState(false);
  const [showNewSecurityPin, setShowNewSecurityPin] = useState(false);
  const [showConfirmSecurityPin, setShowConfirmSecurityPin] = useState(false);
  const [isUpdatingPin, setIsUpdatingPin] = useState(false);
  const [pinFeedback, setPinFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Feedback notifications
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Load studio config and admin credentials
  useEffect(() => {
    // 1. Fetch studio config
    fetch("/api/admin/studio-info")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setStudioConfig((prev) => ({ ...prev, ...data }));
        }
      })
      .catch(() => {})
      .finally(() => setLoadingStudio(false));

    // 2. Fetch admin profile email & security PIN
    fetch("/api/admin/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.email) {
          setActiveEmail(data.email);
        }
        if (data?.securityPin) {
          setActivePin(data.securityPin);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingInitial(false));
  }, []);

  // Handle saving studio info
  const handleSaveStudioConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const phoneCheck = validatePhone(studioConfig.phone);
    if (!phoneCheck.isValid) {
      setFeedback({ type: "error", text: isAm ? phoneCheck.errorAm! : phoneCheck.errorEn! });
      return;
    }

    if (studioConfig.email) {
      const emailCheck = validateEmail(studioConfig.email);
      if (!emailCheck.isValid) {
        setFeedback({ type: "error", text: isAm ? emailCheck.errorAm! : emailCheck.errorEn! });
        return;
      }
    }

    if (studioConfig.telegramUsername) {
      const tgCheck = validateTelegramUsername(studioConfig.telegramUsername, false);
      if (!tgCheck.isValid) {
        setFeedback({ type: "error", text: isAm ? tgCheck.errorAm! : tgCheck.errorEn! });
        return;
      }
    }

    setIsSavingStudio(true);

    try {
      const res = await fetch("/api/admin/studio-info", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(studioConfig),
      });

      if (!res.ok) {
        throw new Error("Failed to save studio configuration.");
      }

      const updated = await res.json();
      setStudioConfig(updated);
      setFeedback({
        type: "success",
        text: isAm
          ? "የስቱዲዮው መረጃ፣ ቴሌግራም፣ ስልክ እና የክፍያ አካውንቶች በተሳካ ሁኔታ ተዘምነዋል!"
          : "Studio contact info, Telegram username, and payment details have been saved successfully!",
      });
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err.message || "Error saving studio configuration.",
      });
    } finally {
      setIsSavingStudio(false);
    }
  };

  // Handle email update submission
  const handleUpdateEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const trimmedEmail = newEmail.trim().toLowerCase();
    const emailCheck = validateEmail(trimmedEmail);
    if (!emailCheck.isValid) {
      setFeedback({ type: "error", text: isAm ? emailCheck.errorAm! : emailCheck.errorEn! });
      return;
    }

    if (trimmedEmail === activeEmail.toLowerCase()) {
      setFeedback({ type: "error", text: "The new email address cannot be the same as your current email." });
      return;
    }

    if (!emailCurrentPassword) {
      setFeedback({ type: "error", text: "Please enter your current password to authorize changing your email." });
      return;
    }

    setIsUpdatingEmail(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: emailCurrentPassword,
          newEmail: trimmedEmail,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update admin email.");
      }

      setActiveEmail(data.email || trimmedEmail);
      setNewEmail("");
      setEmailCurrentPassword("");
      setFeedback({
        type: "success",
        text: `Admin email successfully updated to ${data.email || trimmedEmail}. Use this new email for future logins.`,
      });
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err.message || "An error occurred while updating your email address.",
      });
    } finally {
      setIsUpdatingEmail(false);
    }
  };

  // Handle password update submission
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!passwordCurrentPassword) {
      setFeedback({ type: "error", text: "Please enter your current password." });
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      setFeedback({
        type: "error",
        text: t("admin.passwordLengthError") || "New password must be at least 6 characters long.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setFeedback({
        type: "error",
        text: t("admin.passwordMatchError") || "The new password and confirmation do not match.",
      });
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwordCurrentPassword,
          newPassword: newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update admin password.");
      }

      setPasswordCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFeedback({
        type: "success",
        text: "Admin password successfully updated. Your new password is now active.",
      });
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err.message || "An error occurred while updating your password.",
      });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  // Handle Security PIN update submission
  const handleUpdatePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinFeedback(null);
    setFeedback(null);

    if (!pinCurrentPassword) {
      setPinFeedback({
        type: "error",
        text: isAm ? "እባክዎ የአሁኑን የይለፍ ቃል ያስገቡ።" : "Please enter your current password.",
      });
      return;
    }

    if (!newSecurityPin || newSecurityPin.trim().length < 4 || newSecurityPin.trim().length > 12) {
      setPinFeedback({
        type: "error",
        text: isAm
          ? "አዲሱ የደህንነት ፒን ከ 4 እስከ 12 አሃዞች መሆን አለበት።"
          : "Security PIN must be between 4 and 12 characters/digits.",
      });
      return;
    }

    if (newSecurityPin.trim() !== confirmSecurityPin.trim()) {
      setPinFeedback({
        type: "error",
        text: isAm
          ? "አዲሶቹ የደህንነት ፒኖች አይመሳሰሉም። እባክዎ በድጋሚ ያረጋግጡ።"
          : "The new Security PIN and confirmation do not match.",
      });
      return;
    }

    setIsUpdatingPin(true);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: pinCurrentPassword,
          newSecurityPin: newSecurityPin.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update Security PIN.");
      }

      const updated = data.securityPin || newSecurityPin.trim();
      setActivePin(updated);
      setPinCurrentPassword("");
      setNewSecurityPin("");
      setConfirmSecurityPin("");
      setPinFeedback({
        type: "success",
        text: isAm
          ? `ሚስጥራዊ የደህንነት ፒንዎ ወደ "${updated}" በተሳካ ሁኔታ ተቀይሯል! አሁን የይለፍ ቃል ቢጠፋብዎ በዚህ ፒን ማግኘት ይችላሉ።`
          : `Security Recovery PIN successfully updated to "${updated}"! You can now use this PIN anytime to recover your password.`,
      });
    } catch (err: any) {
      setPinFeedback({
        type: "error",
        text: err.message || "An error occurred while updating Security PIN.",
      });
    } finally {
      setIsUpdatingPin(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
            <Building2 size={24} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-blue-900 dark:text-white font-[family-name:var(--font-display)]">
              {isAm ? "የስቱዲዮ ማስተካከያ እና ደህንነት" : "Studio Settings & Security"}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {isAm
                ? "የስቱዲዮዎን የቴሌግራም ዩዘርኔም፣ አድራሻ፣ ስልክ፣ የቴሌብር እና ባንክ አካውንቶች እንዲሁም የአድሚን መግቢያ ያስተዳድሩ"
                : "Manage studio contacts, Telegram handle, address, Telebirr & CBE bank accounts, and portal login security."}
            </p>
          </div>
        </div>
      </div>

      {/* Global Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-start justify-between gap-3 p-4 rounded-2xl border transition-all duration-300 ${
            feedback.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"
              : "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200"
          }`}
        >
          <div className="flex items-start gap-3">
            {feedback.type === "success" ? (
              <CheckCircle2 size={20} className="shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
            ) : (
              <AlertCircle size={20} className="shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
            )}
            <p className="text-sm font-medium leading-relaxed">{feedback.text}</p>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg"
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Tab Switcher */}
      <div className="flex border-b border-slate-200 dark:border-zinc-800 gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("studio")}
          className={`pb-3 px-4 text-sm font-bold border-b-2 flex items-center gap-2 transition cursor-pointer ${
            activeTab === "studio"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Building2 size={17} />
          <span>{isAm ? "የስቱዲዮ መረጃ፣ ቴሌግራም እና ክፍያዎች" : "Studio Info, Contacts & Accounts"}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("security")}
          className={`pb-3 px-4 text-sm font-bold border-b-2 flex items-center gap-2 transition cursor-pointer ${
            activeTab === "security"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <ShieldCheck size={17} />
          <span>{isAm ? "የአድሚን መግቢያ እና ደህንነት" : "Admin Login & Password"}</span>
        </button>
      </div>

      {/* TAB 1: STUDIO INFO & PAYMENT CONFIG */}
      {activeTab === "studio" && (
        <form onSubmit={handleSaveStudioConfig} className="space-y-6">
          {/* Card 1: Core Contact & Telegram */}
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-zinc-800">
              <Phone size={18} className="text-blue-600 dark:text-blue-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {isAm ? "መሰረታዊ የስቱዲዮ መረጃ እና የቴሌግራም አድራሻ" : "Studio Identity & Telegram Handle"}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                  {isAm ? "የስቱዲዮ ስም (Studio Name)" : "Studio Business Name"}
                </label>
                <input
                  type="text"
                  required
                  value={studioConfig.siteName}
                  onChange={(e) => setStudioConfig({ ...studioConfig, siteName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                  {isAm ? "የስቱዲዮው ቴሌግራም ዩዘርኔም (Telegram Handle)" : "Studio Telegram Username"}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-sky-600 dark:text-sky-400">@</span>
                  <input
                    type="text"
                    required
                    placeholder="Ermyas_03"
                    value={studioConfig.telegramUsername}
                    onChange={(e) =>
                      setStudioConfig({
                        ...studioConfig,
                        telegramUsername: e.target.value.replace(/^@+/, "").trim(),
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 pl-8 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {isAm
                    ? "ቦታ ማስያዣዎች ሲፈቀዱ ደንበኞች የክፍያ ደረሰኝ የሚልኩበት የቴሌግራም አካውንት ነው"
                    : "Clients will receive payment links and send receipts to this Telegram handle."}
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                  {isAm ? "ዋና የስቱዲዮ ስልክ ቁጥር (Phone Number)" : "Studio Phone Number"}
                </label>
                <input
                  type="text"
                  required
                  value={studioConfig.phone}
                  onChange={(e) => setStudioConfig({ ...studioConfig, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                  {isAm ? "የስቱዲዮ ኢሜይል (Email Address)" : "Studio Contact Email"}
                </label>
                <input
                  type="email"
                  required
                  value={studioConfig.email}
                  onChange={(e) => setStudioConfig({ ...studioConfig, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Physical Location & Working Hours */}
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-zinc-800">
              <MapPin size={18} className="text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {isAm ? "የስቱዲዮው አድራሻ እና የስራ ሰዓት" : "Studio Physical Location & Working Hours"}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                  {isAm ? "አድራሻ (በአማርኛ)" : "Address (Amharic)"}
                </label>
                <input
                  type="text"
                  value={studioConfig.addressAm}
                  onChange={(e) => setStudioConfig({ ...studioConfig, addressAm: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                  {isAm ? "አድራሻ (በእንግሊዝኛ)" : "Address (English)"}
                </label>
                <input
                  type="text"
                  value={studioConfig.addressEn}
                  onChange={(e) => setStudioConfig({ ...studioConfig, addressEn: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                  {isAm ? "የስራ ሰዓት (በአማርኛ)" : "Working Hours (Amharic)"}
                </label>
                <input
                  type="text"
                  value={studioConfig.workingHoursAm}
                  onChange={(e) => setStudioConfig({ ...studioConfig, workingHoursAm: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                  {isAm ? "የስራ ሰዓት (በእንግሊዝኛ)" : "Working Hours (English)"}
                </label>
                <input
                  type="text"
                  value={studioConfig.workingHoursEn}
                  onChange={(e) => setStudioConfig({ ...studioConfig, workingHoursEn: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Card 3: Telebirr & CBE Payment Accounts */}
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-zinc-800">
              <CreditCard size={18} className="text-amber-600 dark:text-amber-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {isAm ? "የቅድመ ክፍያ አካውንቶች (ቴሌብር እና ንግድ ባንክ)" : "Advance Payment Accounts (Telebirr & CBE)"}
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isAm
                ? "እነዚህ አካውንቶች በቦታ ማስያዣ ገጽ ላይ እንዲሁም በቴሌግራም መልእክት ለደንበኛው በቀጥታ ይላካሉ"
                : "These account numbers and names are displayed during client booking and embedded into Telegram payment requests."}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Telebirr Box */}
              <div className="p-4 rounded-xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/50 dark:bg-sky-950/20 space-y-3">
                <span className="text-xs font-bold text-sky-700 dark:text-sky-300 uppercase tracking-wider block">
                  1. Telebirr Account
                </span>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1">
                    {isAm ? "የቴሌብር ስልክ ቁጥር" : "Telebirr Phone Number"}
                  </label>
                  <input
                    type="text"
                    required
                    value={studioConfig.telebirrNumber}
                    onChange={(e) => setStudioConfig({ ...studioConfig, telebirrNumber: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-slate-900 dark:text-white font-mono font-bold focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1">
                    {isAm ? "የአካውንት ባለቤት ስም" : "Account Owner Name"}
                  </label>
                  <input
                    type="text"
                    required
                    value={studioConfig.telebirrName}
                    onChange={(e) => setStudioConfig({ ...studioConfig, telebirrName: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              {/* CBE Box */}
              <div className="p-4 rounded-xl border border-purple-200 dark:border-purple-900/60 bg-purple-50/50 dark:bg-purple-950/20 space-y-3">
                <span className="text-xs font-bold text-purple-700 dark:text-purple-300 uppercase tracking-wider block">
                  2. Commercial Bank of Ethiopia (CBE)
                </span>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1">
                    {isAm ? "የንግድ ባንክ ሂሳብ ቁጥር" : "CBE Account Number"}
                  </label>
                  <input
                    type="text"
                    required
                    value={studioConfig.cbeAccount}
                    onChange={(e) => setStudioConfig({ ...studioConfig, cbeAccount: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-slate-900 dark:text-white font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1">
                    {isAm ? "የሂሳቡ ስም" : "Account Name"}
                  </label>
                  <input
                    type="text"
                    required
                    value={studioConfig.cbeName}
                    onChange={(e) => setStudioConfig({ ...studioConfig, cbeName: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* Bank of Abyssinia (BOA) Box */}
              <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 space-y-3">
                <span className="text-xs font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider block">
                  3. Bank of Abyssinia (BOA / አቢሲኒያ ባንክ)
                </span>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1">
                    {isAm ? "የአቢሲኒያ ባንክ ሂሳብ ቁጥር" : "BOA Account Number"}
                  </label>
                  <input
                    type="text"
                    required
                    value={studioConfig.boaAccount}
                    onChange={(e) => setStudioConfig({ ...studioConfig, boaAccount: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-slate-900 dark:text-white font-mono font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1">
                    {isAm ? "የሂሳቡ ስም" : "Account Name"}
                  </label>
                  <input
                    type="text"
                    required
                    value={studioConfig.boaName}
                    onChange={(e) => setStudioConfig({ ...studioConfig, boaName: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {/* Amhara Bank Box */}
              <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-3">
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider block">
                  4. Amhara Bank (አማራ ባንክ)
                </span>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1">
                    {isAm ? "የአማራ ባንክ ሂሳብ ቁጥር" : "Amhara Bank Account Number"}
                  </label>
                  <input
                    type="text"
                    required
                    value={studioConfig.amharaAccount}
                    onChange={(e) => setStudioConfig({ ...studioConfig, amharaAccount: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-slate-900 dark:text-white font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1">
                    {isAm ? "የሂሳቡ ስም" : "Account Name"}
                  </label>
                  <input
                    type="text"
                    required
                    value={studioConfig.amharaName}
                    onChange={(e) => setStudioConfig({ ...studioConfig, amharaName: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: Social Media Links */}
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-zinc-800">
              <Share2 size={18} className="text-pink-600 dark:text-pink-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {isAm ? "የማህበራዊ ሚዲያ ገጾች (Social Media Profiles)" : "Social Media Links"}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">TikTok Link</label>
                <input
                  type="text"
                  value={studioConfig.tiktokUrl || ""}
                  onChange={(e) => setStudioConfig({ ...studioConfig, tiktokUrl: e.target.value })}
                  placeholder="https://www.tiktok.com/@ermi_03"
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">Instagram Link</label>
                <input
                  type="text"
                  value={studioConfig.instagramUrl || ""}
                  onChange={(e) => setStudioConfig({ ...studioConfig, instagramUrl: e.target.value })}
                  placeholder="https://www.instagram.com/ermi_photography_et2"
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">Facebook Link</label>
                <input
                  type="text"
                  value={studioConfig.facebookUrl || ""}
                  onChange={(e) => setStudioConfig({ ...studioConfig, facebookUrl: e.target.value })}
                  placeholder="https://www.facebook.com/..."
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">YouTube Link</label>
                <input
                  type="text"
                  value={studioConfig.youtubeUrl || ""}
                  onChange={(e) => setStudioConfig({ ...studioConfig, youtubeUrl: e.target.value })}
                  placeholder="https://youtube.com/@ermi_03"
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSavingStudio}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-7 py-3.5 shadow-md shadow-blue-600/20 transition cursor-pointer disabled:opacity-50"
            >
              {isSavingStudio ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>{isAm ? "በማስቀመጥ ላይ..." : "Saving Settings..."}</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>{isAm ? "ለውጦችን አስቀምጥ (Save Settings)" : "Save Studio Settings"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: ADMIN SECURITY & PASSWORDS */}
      {activeTab === "security" && (
        <div className="space-y-8">
          {/* Profile Overview Card */}
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  <UserCheck size={26} />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {t("admin.currentAccount") || "Administrator Profile"}
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate max-w-[200px] sm:max-w-none">
                      {loadingInitial ? "Loading..." : activeEmail || "Administrator"}
                    </span>
                    <span className="inline-flex items-center rounded-full bg-blue-100 dark:bg-blue-950/60 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                      {t("admin.primaryAdmin") || "Primary Admin"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-zinc-800/80 px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700/80">
                <ShieldAlert size={16} className="text-amber-500" />
                <span>Authorized Management Session Active</span>
              </div>
            </div>
          </div>

          {/* Forms Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Card 1: Change Admin Email */}
            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
                    <Mail size={18} />
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {t("admin.changeEmailTitle") || "Change Admin Email"}
                  </h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                  {t("admin.changeEmailDesc") ||
                    "Update the primary email address used to sign in to the studio management portal."}
                </p>

                <form onSubmit={handleUpdateEmail} className="space-y-4">
                  {/* Current Email (Read-Only) */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-300 mb-1.5">
                      {t("admin.currentEmail") || "Current Email Address"}
                    </label>
                    <input
                      type="text"
                      value={activeEmail || ""}
                      disabled
                      className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-800/50 px-4 py-2.5 text-sm text-slate-500 dark:text-zinc-400 cursor-not-allowed select-none"
                    />
                  </div>

                  {/* New Email */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-200 mb-1.5">
                      {t("admin.newEmailInput") || "New Admin Email"} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                        <Mail size={16} />
                      </span>
                      <input
                        type="email"
                        required
                        placeholder="newadmin@yourstudio.com"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                      />
                    </div>
                  </div>

                  {/* Current Password Confirmation */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-200 mb-1.5">
                      {t("admin.currentPasswordConfirm") || (isAm ? "የአሁኑ የይለፍ ቃል (ለማረጋገጫ)" : "Current Password (To Authorize)")} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                        <Lock size={16} />
                      </span>
                      <input
                        type={showEmailCurrentPassword ? "text" : "password"}
                        required
                        placeholder={isAm ? "የአሁኑን የይለፍ ቃል ያስገቡ" : "Enter current password"}
                        value={emailCurrentPassword}
                        onChange={(e) => setEmailCurrentPassword(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 pl-10 pr-10 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowEmailCurrentPassword(!showEmailCurrentPassword)}
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      >
                        {showEmailCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isUpdatingEmail || !newEmail || !emailCurrentPassword}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                      {isUpdatingEmail ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>{t("admin.updating") || (isAm ? "እያዘመነ ነው..." : "Updating Email...")}</span>
                        </>
                      ) : (
                        <span>{t("admin.updateEmailButton") || (isAm ? "ኢሜይሉን አዘምን" : "Save New Email")}</span>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Card 2: Change Password */}
            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400">
                    <KeyRound size={18} />
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {t("admin.changePasswordTitle") || (isAm ? "የይለፍ ቃል ቀይር" : "Change Portal Password")}
                  </h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                  {t("admin.changePasswordDesc") ||
                    (isAm
                      ? "የስቱዲዮዎን መረጃ ለመጠበቅ ቢያንስ 6 ፊደላት/ቁጥሮች ያለው ጠንካራ የይለፍ ቃል ይምረጡ።"
                      : "Keep your portal secure by choosing a strong password with at least 6 characters.")}
                </p>

                <form onSubmit={handleUpdatePassword} className="space-y-4">
                  {/* Current Password */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-200 mb-1.5">
                      {t("admin.currentPassword") || (isAm ? "የአሁኑ የይለፍ ቃል" : "Current Password")} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                        <Lock size={16} />
                      </span>
                      <input
                        type={showPasswordCurrentPassword ? "text" : "password"}
                        required
                        placeholder={isAm ? "የአሁኑን የይለፍ ቃል ያስገቡ" : "Enter current password"}
                        value={passwordCurrentPassword}
                        onChange={(e) => setPasswordCurrentPassword(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 pl-10 pr-10 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswordCurrentPassword(!showPasswordCurrentPassword)}
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      >
                        {showPasswordCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* New Password */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-200 mb-1.5">
                      {t("admin.newPassword") || (isAm ? "አዲስ የይለፍ ቃል" : "New Password")} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                        <KeyRound size={16} />
                      </span>
                      <input
                        type={showNewPassword ? "text" : "password"}
                        required
                        placeholder={isAm ? "አዲስ የይለፍ ቃል ያስገቡ" : "Enter new password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 pl-10 pr-10 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      >
                        {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm New Password */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-200 mb-1.5">
                      {t("admin.confirmNewPassword") || (isAm ? "አዲሱን የይለፍ ቃል ያረጋግጡ" : "Confirm New Password")} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                        <KeyRound size={16} />
                      </span>
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        placeholder={isAm ? "አዲሱን የይለፍ ቃል በድጋሚ ያስገቡ" : "Re-type new password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 pl-10 pr-10 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      >
                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isUpdatingPassword || !passwordCurrentPassword || !newPassword || !confirmPassword}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                      {isUpdatingPassword ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>{t("admin.updating") || (isAm ? "እያዘመነ ነው..." : "Updating Password...")}</span>
                        </>
                      ) : (
                        <span>{t("admin.updatePasswordButton") || (isAm ? "የይለፍ ቃሉን አዘምን" : "Change Password")}</span>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Card 3: Security Recovery PIN */}
            <div className="lg:col-span-2 rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-100 dark:border-zinc-800">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">
                    <KeyRound size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      {t("admin.changePinTitle") || (isAm ? "ሚስጥራዊ የደህንነት ፒን (Security PIN)" : "Security Recovery PIN")}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {t("admin.changePinDesc") ||
                        (isAm
                          ? "ይህ ባለ 6-አሃዝ ፒን የይለፍ ቃል ቢጠፋብዎ በማንኛውም ጊዜ ያለ ሰርቨር መዳረሻ በቀጥታ ሪሴት እንዲያደርጉ ያስችልዎታል።"
                          : "Use this PIN to instantly regain access if you ever forget your password without needing server or email access.")}
                    </p>
                  </div>
                </div>

                <div className="inline-flex items-center gap-2 text-xs font-semibold px-3.5 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 self-start sm:self-auto">
                  <ShieldCheck size={15} />
                  <span>
                    {activePin === "749201"
                      ? isAm
                        ? "ነባሪ ፒን፦ 749201"
                        : "Default PIN: 749201"
                      : isAm
                        ? `✓ የእርስዎ ፒን፦ ${activePin}`
                        : `✓ Active PIN: ${activePin}`}
                  </span>
                </div>
              </div>

              {pinFeedback && (
                <div
                  className={`mb-6 p-4 rounded-xl border flex items-start gap-3 transition-all ${
                    pinFeedback.type === "success"
                      ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-200"
                      : "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/50 text-rose-800 dark:text-rose-200"
                  }`}
                >
                  {pinFeedback.type === "success" ? (
                    <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle size={18} className="text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 text-xs font-medium leading-relaxed">{pinFeedback.text}</div>
                  <button
                    type="button"
                    onClick={() => setPinFeedback(null)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 ml-auto"
                  >
                    ×
                  </button>
                </div>
              )}

              <form onSubmit={handleUpdatePin} className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Current Password to verify ownership */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-200 mb-1.5">
                    {t("admin.currentPassword") || (isAm ? "የአሁኑ የይለፍ ቃል" : "Current Password")} <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                      <Lock size={16} />
                    </span>
                    <input
                      type={showPinCurrentPassword ? "text" : "password"}
                      required
                      placeholder={isAm ? "የአሁኑን የይለፍ ቃል ያስገቡ" : "Enter current password"}
                      value={pinCurrentPassword}
                      onChange={(e) => setPinCurrentPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 pl-10 pr-10 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPinCurrentPassword(!showPinCurrentPassword)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showPinCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* New Security PIN */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-200 mb-1.5">
                    {t("admin.newPinInput") || "New Security PIN"} <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-amber-500">
                      <KeyRound size={16} />
                    </span>
                    <input
                      type={showNewSecurityPin ? "text" : "password"}
                      required
                      placeholder={isAm ? "አዲስ ባለ 6-አሃዝ ፒን" : "e.g. 842916"}
                      value={newSecurityPin}
                      onChange={(e) => setNewSecurityPin(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 pl-10 pr-10 py-2.5 text-sm font-mono tracking-wider text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewSecurityPin(!showNewSecurityPin)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showNewSecurityPin ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Confirm Security PIN */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-200 mb-1.5">
                    {isAm ? "አዲሱን ፒን ያረጋግጡ" : "Confirm New PIN"} <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-amber-500">
                      <KeyRound size={16} />
                    </span>
                    <input
                      type={showConfirmSecurityPin ? "text" : "password"}
                      required
                      placeholder={isAm ? "ፒኑን በድጋሚ ያስገቡ" : "Re-enter new PIN"}
                      value={confirmSecurityPin}
                      onChange={(e) => setConfirmSecurityPin(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 pl-10 pr-10 py-2.5 text-sm font-mono tracking-wider text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmSecurityPin(!showConfirmSecurityPin)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showConfirmSecurityPin ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="md:col-span-3 pt-2">
                  <button
                    type="submit"
                    disabled={isUpdatingPin || !pinCurrentPassword || !newSecurityPin || !confirmSecurityPin}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    {isUpdatingPin ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>{t("admin.updating") || "Updating Security PIN..."}</span>
                      </>
                    ) : (
                      <>
                        <KeyRound size={16} />
                        <span>{t("admin.updatePinBtn") || "Update Security PIN"}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
