"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Lock,
  Mail,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Eye,
  EyeOff,
  KeyRound,
  CheckCircle2,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";
import { ThemeToggle } from "@/components/layout/Navbar";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";

export default function AdminLoginPage() {
  const { t, language } = useLanguage();
  const isAm = language === "am";
  const router = useRouter();

  // Mode: "login" or "reset"
  const [viewMode, setViewMode] = useState<"login" | "reset">("login");

  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Password reset state (via Security PIN)
  const [resetPin, setResetPin] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [resetConfirmPassword, setResetConfirmPassword] = useState("");
  const [showResetPin, setShowResetPin] = useState(false);
  const [showResetNewPassword, setShowResetNewPassword] = useState(false);
  const [showResetConfirmPassword, setShowResetConfirmPassword] = useState(false);
  const [resetError, setResetError] = useState("");
  const [resetSuccess, setResetSuccess] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  // Load remembered email on mount if saved previously
  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem("studio_admin_saved_email");
      if (savedEmail) {
        setEmail(savedEmail);
        setRememberEmail(true);
      }
    } catch {
      // Ignore localStorage access issues
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        try {
          if (rememberEmail && email.trim()) {
            localStorage.setItem("studio_admin_saved_email", email.trim());
          } else {
            localStorage.removeItem("studio_admin_saved_email");
          }
        } catch {
          // Ignore storage error
        }

        router.push("/admin");
        router.refresh();
      } else {
        const data = await res.json();
        setError(isAm ? (data.error || t("admin.loginError")) : (data.errorEn || data.error || t("admin.loginError")));
      }
    } catch {
      setError(t("admin.loginError"));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError("");
    setResetSuccess("");

    if (!resetPin.trim()) {
      setResetError(isAm ? "እባክዎ ሚስጥራዊ የደህንነት ፒንዎን ያስገቡ።" : "Please enter your Security PIN.");
      return;
    }

    if (resetNewPassword.length < 6) {
      setResetError(
        isAm
          ? "አዲሱ የይለፍ ቃል ቢያንስ 6 ፊደላት ወይም አሃዞች መሆን አለበት።"
          : "New password must be at least 6 characters long."
      );
      return;
    }

    if (resetNewPassword !== resetConfirmPassword) {
      setResetError(
        isAm
          ? "አዲሱ የይለፍ ቃል እና ማረጋገጫው አይመሳሰሉም። እባክዎ በድጋሚ ያረጋግጡ።"
          : "New password and confirmation do not match."
      );
      return;
    }

    setResetLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pin: resetPin.trim(),
          newPassword: resetNewPassword.trim(),
          confirmPassword: resetConfirmPassword.trim(),
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setResetSuccess(
          isAm
            ? (data.message || t("admin.pinResetSuccess"))
            : (data.messageEn || data.message || t("admin.pinResetSuccess"))
        );
        setPassword(resetNewPassword);
        setResetPin("");
        setResetNewPassword("");
        setResetConfirmPassword("");
      } else {
        setResetError(
          isAm
            ? (data.error || "የተሳሳተ የደህንነት ፒን አስገብተዋል።")
            : (data.errorEn || data.error || "Invalid Security PIN entered.")
        );
      }
    } catch {
      setResetError(
        isAm
          ? "የይለፍ ቃል መቀየር አልተሳካም። እባክዎ እንደገና ይሞክሩ።"
          : "Failed to reset password. Please try again."
      );
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-zinc-950 flex flex-col items-center justify-center p-6 font-sans relative transition-colors duration-200">
      {/* Top right language & theme */}
      <div className="absolute top-6 right-6 flex items-center gap-2">
        <LanguageSwitcher compact idPrefix="login" />
        <ThemeToggle compact idPrefix="login" />
      </div>

      <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl p-8 shadow-xl shadow-slate-200/60 dark:shadow-black/40">
        {viewMode === "login" ? (
          <>
            {/* Login Header */}
            <div className="flex flex-col items-center text-center mb-8">
              <div className="h-14 w-14 rounded-full bg-blue-600 text-white flex items-center justify-center mb-4 shadow-lg shadow-blue-600/20">
                <Camera size={28} />
              </div>
              <h1 className="text-2xl font-bold text-blue-900 dark:text-blue-300 font-[family-name:var(--font-display)]">
                {t("admin.loginTitle")}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t("admin.loginSubtitle")}</p>
            </div>

            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs text-center font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              {/* Admin Email */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-300 mb-2">
                  {t("admin.emailInput")}
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 text-slate-400 dark:text-zinc-500" size={18} />
                  <input
                    type="email"
                    required
                    placeholder={t("admin.emailPlaceholder") || "Enter your email address"}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 pl-11 pr-4 py-3 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Admin Password with show/hide toggle */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-300 mb-2">
                  {t("admin.passwordInput")}
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 text-slate-400 dark:text-zinc-500" size={18} />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder={t("admin.passwordPlaceholder") || "Enter your password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 pl-11 pr-11 py-3 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-slate-400 dark:text-zinc-500 hover:text-slate-600 dark:hover:text-zinc-300 transition focus:outline-none p-0.5 rounded"
                    aria-label={
                      showPassword
                        ? t("admin.hidePassword") || "Hide password"
                        : t("admin.showPassword") || "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Options row: Remember email (left) + Forgot password (right) */}
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 text-slate-600 dark:text-slate-400 cursor-pointer select-none hover:text-slate-900 dark:hover:text-slate-200 transition">
                  <input
                    type="checkbox"
                    checked={rememberEmail}
                    onChange={(e) => setRememberEmail(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 dark:border-zinc-700 text-blue-600 focus:ring-blue-500 bg-white dark:bg-zinc-800 cursor-pointer"
                  />
                  <span className="font-medium">{t("admin.rememberEmail") || "Remember email on this device"}</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setViewMode("reset");
                    setError("");
                    setResetError("");
                    setResetSuccess("");
                  }}
                  className="font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline transition select-none whitespace-nowrap"
                >
                  {t("admin.forgotPasswordBtn") || "Forgot password?"}
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-full bg-blue-600 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700 shadow-md shadow-blue-600/20 disabled:opacity-50"
              >
                {loading ? t("admin.uploading") : t("admin.loginBtn")}
                <ArrowRight size={18} />
              </button>
            </form>
          </>
        ) : (
          <>
            {/* Password Reset via Security PIN Header */}
            <div className="flex flex-col items-center text-center mb-6">
              <div className="h-14 w-14 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4 border border-amber-500/20 shadow-md">
                <KeyRound size={26} />
              </div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 font-[family-name:var(--font-display)]">
                {t("admin.forgotPasswordTitle") || "Reset with Security PIN"}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed max-w-xs">
                {t("admin.forgotPasswordSubtitle") ||
                  "Enter your master Security PIN to set a new password without needing email or server access."}
              </p>
            </div>

            {resetError && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs text-center font-medium">
                {resetError}
              </div>
            )}

            {resetSuccess ? (
              <div className="space-y-5 py-2">
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs text-center space-y-2">
                  <div className="flex justify-center text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 size={32} />
                  </div>
                  <p className="font-semibold text-sm">{resetSuccess}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setViewMode("login");
                    setResetSuccess("");
                  }}
                  className="w-full flex items-center justify-center gap-2 rounded-full bg-blue-600 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700 shadow-md shadow-blue-600/20"
                >
                  <ArrowLeft size={16} />
                  {t("admin.backToLoginBtn") || "Sign In Now"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4">
                {/* Security PIN Field */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                    {t("admin.securityPinInput") || "Secret Security PIN"}
                  </label>
                  <div className="relative">
                    <KeyRound className="absolute left-4 top-3.5 text-amber-500" size={18} />
                    <input
                      type={showResetPin ? "text" : "password"}
                      required
                      placeholder={t("admin.securityPinPlaceholder") || "Enter 6-digit PIN"}
                      value={resetPin}
                      onChange={(e) => setResetPin(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 pl-11 pr-11 py-3 text-sm font-mono tracking-wider text-slate-900 dark:text-slate-100 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetPin(!showResetPin)}
                      className="absolute right-3.5 top-3.5 text-slate-400 dark:text-zinc-500 hover:text-slate-600 dark:hover:text-zinc-300 transition p-0.5"
                    >
                      {showResetPin ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 dark:text-zinc-500 mt-1">
                    {isAm
                      ? "የስቱዲዮው ነባሪ ፒን፦ 749201 ነው (ቀድመው ካልቀየሩት)"
                      : "Default studio PIN is: 749201 (unless changed)"}
                  </p>
                </div>

                {/* New Password Field */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                    {t("admin.newPasswordInput") || "New Password"}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-3.5 text-slate-400 dark:text-zinc-500" size={18} />
                    <input
                      type={showResetNewPassword ? "text" : "password"}
                      required
                      placeholder={t("admin.passwordPlaceholder") || "Enter new password"}
                      value={resetNewPassword}
                      onChange={(e) => setResetNewPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 pl-11 pr-11 py-3 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetNewPassword(!showResetNewPassword)}
                      className="absolute right-3.5 top-3.5 text-slate-400 dark:text-zinc-500 hover:text-slate-600 dark:hover:text-zinc-300 transition p-0.5"
                    >
                      {showResetNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password Field */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                    {t("admin.confirmPasswordInput") || "Confirm Password"}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-3.5 text-slate-400 dark:text-zinc-500" size={18} />
                    <input
                      type={showResetConfirmPassword ? "text" : "password"}
                      required
                      placeholder={t("admin.confirmPasswordInput") || "Confirm new password"}
                      value={resetConfirmPassword}
                      onChange={(e) => setResetConfirmPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 pl-11 pr-11 py-3 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetConfirmPassword(!showResetConfirmPassword)}
                      className="absolute right-3.5 top-3.5 text-slate-400 dark:text-zinc-500 hover:text-slate-600 dark:hover:text-zinc-300 transition p-0.5"
                    >
                      {showResetConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="pt-2 space-y-2">
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="w-full flex items-center justify-center gap-2 rounded-full bg-amber-600 hover:bg-amber-700 py-3.5 text-sm font-bold text-white transition shadow-md shadow-amber-600/20 disabled:opacity-50"
                  >
                    {resetLoading ? t("admin.uploading") : t("admin.resetPasswordBtn") || "Reset Password"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setViewMode("login");
                      setResetError("");
                      setResetSuccess("");
                    }}
                    className="w-full flex items-center justify-center gap-2 rounded-full bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 py-3 text-xs font-semibold text-slate-700 dark:text-slate-300 transition"
                  >
                    <ArrowLeft size={14} />
                    {t("admin.backToLoginBtn") || "Back to Sign In"}
                  </button>
                </div>
              </form>
            )}
          </>
        )}

        {/* Footer branding */}
        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-zinc-800 text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-zinc-400">
            <ShieldCheck size={14} className="text-blue-600 dark:text-blue-400" />
            ERMI PHOTOGRAPHY Admin Portal • Secured Access
          </div>
          <p className="text-[11px] text-slate-400 dark:text-zinc-500">
            System Developed by{" "}
            <a
              href="tel:+251934334523"
              className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              title="Call Developer"
            >
              Tadesse Meseret (0934 334 523)
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}
