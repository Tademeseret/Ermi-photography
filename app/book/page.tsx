"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  ChevronRight,
  ChevronLeft,
  Calendar as CalendarIcon,
  User,
  CreditCard,
  Upload,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  MessageSquare,
  Send,
  ExternalLink,
  Phone,
  Mail,
  MapPin,
  AlertCircle,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { useLanguage } from "@/components/providers/LanguageContext";
import {
  validateFullName,
  validatePhone,
  validateEmail,
  validateTelegramUsername,
} from "@/lib/validation";

interface Package {
  id: string;
  title: string;
  titleEn?: string;
  titleAm?: string;
  description: string;
  descriptionEn?: string;
  descriptionAm?: string;
  price: number;
  durationMin: number;
  category: string;
  features: string[];
  featuresEn?: string[];
  featuresAm?: string[];
  active: boolean;
  image?: string;
}

interface Slot {
  time: string;
  available: boolean;
}

export default function BookingPage() {
  const { t, getLocalizedField, getCategoryLabel, language } = useLanguage();
  const isAm = language === "am";
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [packages, setPackages] = useState<Package[]>([]);
  const [loadingPackages, setLoadingPackages] = useState(true);

  // Form selections
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);

  const handleSelectPackage = (pkg: Package) => {
    setSelectedPackage(pkg);
    setStep(2);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date(Date.now() + 86400000).toISOString().split("T")[0]
  );
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string>("");

  // Client info
  const [clientName, setClientName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [telegramUsername, setTelegramUsername] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  // Anti-bot honeypot field
  const [honeypot, setHoneypot] = useState("");

  // Real-time validation states
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const nameValidation = useMemo(() => validateFullName(clientName), [clientName]);
  const phoneValidation = useMemo(() => validatePhone(phone), [phone]);
  const emailValidation = useMemo(() => validateEmail(email), [email]);
  const tgValidation = useMemo(
    () => validateTelegramUsername(telegramUsername, false),
    [telegramUsername]
  );

  const isStep3Valid =
    nameValidation.isValid &&
    phoneValidation.isValid &&
    emailValidation.isValid &&
    tgValidation.isValid;

  // Payment proof
  const [paymentMethod, setPaymentMethod] = useState<"TELEBIRR" | "CBE" | "BOA" | "AMHARA">("TELEBIRR");
  const [paymentProofUrl, setPaymentProofUrl] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookingReference, setBookingReference] = useState<string>("");

  // Studio payment and contact info (synced from admin settings)
  const [studioInfo, setStudioInfo] = useState({
    phone: "+251 937 418 461",
    telebirrNumber: "+251 937 418 461",
    telebirrName: "ERMIAS / ERMI PHOTOGRAPHY",
    cbeAccount: "1000 1234 5678 9",
    cbeName: "ERMI PHOTOGRAPHY",
    boaAccount: "8877 6655 4433 2",
    boaName: "ERMI PHOTOGRAPHY",
    amharaAccount: "9988 7766 5544 3",
    amharaName: "ERMI PHOTOGRAPHY",
    telegramUsername: "Ermyas_03",
  });

  useEffect(() => {
    fetch("/api/studio-info")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setStudioInfo({
            phone: data.phone || "+251 937 418 461",
            telebirrNumber: data.telebirrNumber || "+251 937 418 461",
            telebirrName: data.telebirrName || "ERMIAS / ERMI PHOTOGRAPHY",
            cbeAccount: data.cbeAccount || "1000 1234 5678 9",
            cbeName: data.cbeName || "ERMI PHOTOGRAPHY",
            boaAccount: data.boaAccount || "8877 6655 4433 2",
            boaName: data.boaName || "ERMI PHOTOGRAPHY",
            amharaAccount: data.amharaAccount || "9988 7766 5544 3",
            amharaName: data.amharaName || "ERMI PHOTOGRAPHY",
            telegramUsername: data.telegramUsername ? data.telegramUsername.replace(/^@+/, "") : "Ermyas_03",
          });
        }
      })
      .catch(() => {});
  }, []);

  // Fetch packages
  useEffect(() => {
    fetch("/api/packages")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Package[]) => {
        const activePkgs = data.filter((p) => p.active);
        setPackages(activePkgs);
        if (activePkgs.length > 0) setSelectedPackage(activePkgs[0]);
        setLoadingPackages(false);
      })
      .catch(() => setLoadingPackages(false));
  }, []);

  // Fetch slots for chosen date
  useEffect(() => {
    if (!selectedDate) return;
    setLoadingSlots(true);
    fetch(`/api/availability?date=${selectedDate}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.slots)) {
          setSlots(data.slots);
          const firstAvailable = data.slots.find((s: Slot) => s.available);
          if (firstAvailable) setSelectedSlot(firstAvailable.time);
          else setSelectedSlot("");
        }
        setLoadingSlots(false);
      })
      .catch(() => setLoadingSlots(false));
  }, [selectedDate]);

  // Handle image upload simulation
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      setPaymentProofUrl(reader.result as string);
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitBooking = async () => {
    if (!selectedPackage || !selectedDate || !selectedSlot) {
      alert(isAm ? "እባክዎ ፓኬጅ፣ ቀን እና ሰዓት ይምረጡ።" : "Please select a package, date, and time slot.");
      return;
    }

    if (!isStep3Valid) {
      setStep(3);
      setTouched({ clientName: true, phone: true, email: true, telegramUsername: true });
      alert(
        isAm
          ? "እባክዎ የተሳሳቱ ወይም ያልተሞሉ መረጃዎችን አስተካክለው እንደገና ይሞክሩ።"
          : "Please correct the invalid fields in your booking information."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: clientName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          telegramUsername: telegramUsername.trim(),
          language: language || "am",
          location: location.trim(),
          notes: notes.trim(),
          packageId: selectedPackage.id,
          eventDate: selectedDate,
          timeSlot: selectedSlot,
          paymentMethod,
          paymentProofUrl: paymentProofUrl || undefined,
          hp_contact_secondary: honeypot || undefined,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setBookingReference(data.id);
        setStep(5); // Confirmation screen
      } else {
        const errData = await res.json().catch(() => ({}));
        const msg = isAm ? (errData.errorAm || errData.error) : (errData.error || errData.errorAm);
        alert(msg || (isAm ? "ቦታ ማስያዝ አልተሳካም። እባክዎ እንደገና ይሞክሩ።" : "Failed to submit booking. Please try again."));
      }
    } catch {
      alert(isAm ? "የኔትወርክ ችግር ተከስቷል። እባክዎ እንደገና ይሞክሩ።" : "Error submitting booking. Please check your connection.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-slate-100 font-sans pb-24 transition-colors duration-200">
      <Navbar />

      <div className="pt-28 sm:pt-32 px-4 sm:px-6 mx-auto max-w-5xl">
        {/* Header Title */}
        <div className="text-center mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400">
            {t("nav.bookings")}
          </span>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold text-blue-900 dark:text-blue-300 sm:text-5xl">
            {t("booking.pageTitle")}
          </h1>
          <p className="mt-3 text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            {t("hero.subtitleDetail")}
          </p>
        </div>

        {/* Step Progress Indicator */}
        {step <= 4 && (
          <div className="mb-8 sm:mb-12">
            <div className="flex items-center justify-between max-w-2xl mx-auto px-1 sm:px-4">
              {[
                { s: 1, label: t("booking.step1Title"), icon: Sparkles },
                { s: 2, label: t("booking.step2Title"), icon: CalendarIcon },
                { s: 3, label: t("booking.step3Title"), icon: User },
                { s: 4, label: t("booking.step4Title"), icon: CreditCard },
              ].map(({ s, label, icon: Icon }) => {
                const isActive = step === s;
                const isCompleted = step > s;
                return (
                  <div key={s} className="flex flex-col items-center">
                    <div
                      className={`h-10 w-10 sm:h-12 sm:w-12 rounded-full flex items-center justify-center transition-all ${
                        isCompleted
                          ? "bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20"
                          : isActive
                          ? "bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border-2 border-blue-600"
                          : "bg-white dark:bg-zinc-900 text-slate-300 dark:text-zinc-600 border border-slate-200 dark:border-zinc-800"
                      }`}
                    >
                      {isCompleted ? <Check size={18} /> : <Icon size={18} />}
                    </div>
                    <span
                      className={`mt-1.5 text-[10px] sm:text-xs font-bold text-center max-w-[70px] sm:max-w-none leading-tight ${
                        isActive || isCompleted ? "text-blue-900 dark:text-blue-400" : "text-slate-400 dark:text-zinc-500"
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Step Content */}
        <AnimatePresence mode="wait">
          {/* STEP 1: Package Selection */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div>
                <h2 className="text-xl font-bold text-blue-900 dark:text-blue-300">{t("booking.step1Title")}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t("booking.step1Desc")}</p>
              </div>

              {loadingPackages ? (
                <div className="py-20 text-center text-slate-500 dark:text-slate-400">Loading available packages...</div>
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {packages.map((pkg) => {
                    const selected = selectedPackage?.id === pkg.id;
                    const title = getLocalizedField(pkg, "title");
                    const desc = getLocalizedField(pkg, "description");
                    return (
                      <div
                        key={pkg.id}
                        onClick={() => handleSelectPackage(pkg)}
                        className={`group cursor-pointer rounded-2xl border p-6 transition-all hover:scale-[1.01] hover:shadow-lg ${
                          selected
                            ? "border-blue-600 bg-blue-50 dark:bg-blue-950/30 shadow-lg shadow-blue-600/10 ring-2 ring-blue-600/30"
                            : "border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm hover:border-blue-400 dark:hover:border-blue-500"
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] uppercase font-bold tracking-wider text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-3 py-1 rounded-full border border-amber-200 dark:border-amber-800/40">
                              {getCategoryLabel(pkg.category)}
                            </span>
                            <h3 className="text-xl font-bold text-blue-900 dark:text-blue-300 mt-3">{title}</h3>
                          </div>
                          <div className="text-right">
                            <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                              {pkg.price.toLocaleString()} ETB
                            </span>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                              {pkg.durationMin} {t("booking.minutes")}
                            </p>
                          </div>
                        </div>

                        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{desc}</p>

                        <div className="mt-6 border-t border-slate-100 dark:border-zinc-800 pt-4">
                          <ul className="space-y-2">
                            {((isAm && pkg.featuresAm && pkg.featuresAm.length > 0)
                              ? pkg.featuresAm
                              : (pkg.featuresEn && pkg.featuresEn.length > 0 ? pkg.featuresEn : pkg.features)
                            ).map((feat, i) => (
                              <li key={i} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 font-medium">
                                <Check size={14} className="text-amber-500 shrink-0" />
                                {feat}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Interactive prompt to continue */}
                        <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform">
                            {isAm ? "ይምረጡ እና ይቀጥሉ" : "Select & Continue"}
                            <ChevronRight size={15} />
                          </span>
                          <span className="text-[11px] text-slate-400 dark:text-zinc-500 font-medium">
                            {isAm ? "ወደ ቀን እና ሰዓት" : "Next: Date & Time"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex justify-end pt-6">
                <button
                  disabled={!selectedPackage}
                  onClick={() => {
                    setStep(2);
                    if (typeof window !== "undefined") {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-8 py-3.5 sm:py-4 text-sm font-semibold text-white transition hover:bg-blue-700 shadow-md shadow-blue-600/20 disabled:opacity-50"
                >
                  {t("booking.nextStep")}
                  <ChevronRight size={18} />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Date & Time Picker */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div>
                <h2 className="text-xl font-bold text-blue-900 dark:text-blue-300">{t("booking.step2Title")}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t("booking.step2Desc")}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                {/* Date Picker */}
                <div className="md:col-span-5 bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm">
                  <label className="block text-sm font-bold text-blue-900 dark:text-blue-300 mb-2">Select Date</label>
                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 font-medium">
                    Bookings available up to 60 days in advance.
                  </p>
                </div>

                {/* Slots Grid */}
                <div className="md:col-span-7 bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm">
                  <label className="block text-sm font-bold text-blue-900 dark:text-blue-300 mb-3">
                    Available Time Slots on {selectedDate}
                  </label>

                  {loadingSlots ? (
                    <div className="py-12 text-center text-slate-500 dark:text-slate-400">Checking slot availability...</div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {slots.map((slot) => {
                        const isSelected = selectedSlot === slot.time;
                        return (
                          <button
                            key={slot.time}
                            disabled={!slot.available}
                            onClick={() => setSelectedSlot(slot.time)}
                            className={`rounded-xl py-3 px-3 text-sm font-medium transition-all ${
                              !slot.available
                                ? "bg-slate-100 dark:bg-zinc-800/50 text-slate-400 dark:text-zinc-600 line-through cursor-not-allowed border border-slate-200 dark:border-zinc-800"
                                : isSelected
                                ? "bg-blue-600 text-white shadow-md shadow-blue-600/20 font-bold border-blue-600"
                                : "bg-white dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 border border-slate-300 dark:border-zinc-700 hover:border-blue-500 hover:text-blue-900 dark:hover:text-white"
                            }`}
                          >
                            {slot.time}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-between gap-3 pt-6">
                <button
                  onClick={() => setStep(1)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-6 py-3 text-sm font-bold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 hover:text-blue-900 dark:hover:text-white shadow-sm"
                >
                  <ChevronLeft size={18} />
                  {t("booking.previousStep")}
                </button>
                <button
                  disabled={!selectedSlot}
                  onClick={() => setStep(3)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-8 py-3.5 sm:py-4 text-sm font-semibold text-white transition hover:bg-blue-700 shadow-md shadow-blue-600/20 disabled:opacity-50"
                >
                  {t("booking.nextStep")}
                  <ChevronRight size={18} />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: Client Info Form */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div>
                <h2 className="text-xl font-bold text-blue-900 dark:text-blue-300">{t("booking.step3Title")}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t("booking.step3Desc")}</p>
              </div>

              <div className="bg-white dark:bg-zinc-900 p-5 sm:p-8 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {/* Honeypot field for anti-bot spam protection (hidden from humans) */}
                <div className="hidden opacity-0 h-0 w-0 absolute pointer-events-none -z-50" aria-hidden="true">
                  <label htmlFor="hp_contact_secondary">Leave this field blank</label>
                  <input
                    id="hp_contact_secondary"
                    type="text"
                    name="hp_contact_secondary"
                    autoComplete="off"
                    tabIndex={-1}
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                {/* Full Name */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-bold text-blue-900 dark:text-blue-300">
                      {t("booking.fullName")} *
                    </label>
                    {touched.clientName && nameValidation.isValid && clientName && (
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <Check size={12} strokeWidth={3} /> {isAm ? "ትክክል ነው" : "Valid"}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. Abebe Bikila"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    onBlur={() => setTouched((prev) => ({ ...prev, clientName: true }))}
                    className={`w-full rounded-xl border px-4 py-3 text-slate-900 dark:text-slate-100 transition focus:outline-none focus:ring-1 ${
                      touched.clientName && !nameValidation.isValid
                        ? "border-red-500 bg-red-50/20 focus:border-red-500 focus:ring-red-500"
                        : touched.clientName && nameValidation.isValid && clientName
                        ? "border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500 bg-white dark:bg-zinc-800"
                        : "border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:border-blue-600 focus:ring-blue-600"
                    }`}
                  />
                  {touched.clientName && !nameValidation.isValid && (
                    <p className="mt-1.5 text-[11px] font-semibold text-red-600 dark:text-red-400 flex items-center gap-1">
                      <AlertCircle size={13} className="shrink-0" />
                      <span>{isAm ? nameValidation.errorAm : nameValidation.errorEn}</span>
                    </p>
                  )}
                </div>

                {/* Phone Number */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-bold text-blue-900 dark:text-blue-300">
                      {t("booking.phoneNumber")} *
                    </label>
                    {touched.phone && phoneValidation.isValid && phone && (
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <Check size={12} strokeWidth={3} /> {isAm ? "ትክክል ነው" : "Valid"}
                      </span>
                    )}
                  </div>
                  <input
                    type="tel"
                    placeholder="+251 937 418 461 ወይም 0911223344"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    onBlur={() => setTouched((prev) => ({ ...prev, phone: true }))}
                    className={`w-full rounded-xl border px-4 py-3 text-slate-900 dark:text-slate-100 transition focus:outline-none focus:ring-1 ${
                      touched.phone && !phoneValidation.isValid
                        ? "border-red-500 bg-red-50/20 focus:border-red-500 focus:ring-red-500"
                        : touched.phone && phoneValidation.isValid && phone
                        ? "border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500 bg-white dark:bg-zinc-800"
                        : "border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:border-blue-600 focus:ring-blue-600"
                    }`}
                  />
                  {touched.phone && !phoneValidation.isValid ? (
                    <p className="mt-1.5 text-[11px] font-semibold text-red-600 dark:text-red-400 flex items-center gap-1">
                      <AlertCircle size={13} className="shrink-0" />
                      <span>{isAm ? phoneValidation.errorAm : phoneValidation.errorEn}</span>
                    </p>
                  ) : (
                    <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {isAm ? "ለምሳሌ፡ 0911223344 ወይም +251911223344" : "e.g. 0911223344 or +251911223344"}
                    </p>
                  )}
                </div>

                {/* Telegram Username */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-bold text-blue-900 dark:text-blue-300">
                      {isAm ? "የቴሌግራም ዩዘርኔም (Telegram Username)" : "Telegram Username (@username)"}
                    </label>
                    {telegramUsername && tgValidation.isValid && (
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <Check size={12} strokeWidth={3} /> {isAm ? "ትክክል ነው" : "Valid"}
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-600 dark:text-blue-400 font-bold text-sm">@</span>
                    <input
                      type="text"
                      placeholder={isAm ? "ለምሳሌ ermyas_03" : "e.g. ermyas_03"}
                      value={telegramUsername}
                      onChange={(e) => setTelegramUsername(e.target.value.replace(/^@+/, "").replace(/\s/g, ""))}
                      onBlur={() => setTouched((prev) => ({ ...prev, telegramUsername: true }))}
                      className={`w-full rounded-xl border pl-8 pr-4 py-3 text-slate-900 dark:text-slate-100 transition focus:outline-none focus:ring-1 ${
                        telegramUsername && !tgValidation.isValid
                          ? "border-red-500 bg-red-50/20 focus:border-red-500 focus:ring-red-500"
                          : telegramUsername && tgValidation.isValid
                          ? "border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500 bg-white dark:bg-zinc-800"
                          : "border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:border-blue-600 focus:ring-blue-600"
                      }`}
                    />
                  </div>
                  {telegramUsername && !tgValidation.isValid ? (
                    <p className="mt-1.5 text-[11px] font-semibold text-red-600 dark:text-red-400 flex items-center gap-1">
                      <AlertCircle size={13} className="shrink-0" />
                      <span>{isAm ? tgValidation.errorAm : tgValidation.errorEn}</span>
                    </p>
                  ) : (
                    <p className="mt-1.5 text-[11px] text-blue-700 dark:text-blue-400 font-medium">
                      {isAm
                        ? "ማረጋገጫ፣ የቅድመ ክፍያ መመሪያ ወይም የቀን ማስተካከያ በቴሌግራም ይደርስዎታል"
                        : "Booking approval, advance payment details, and reschedule updates are delivered via Telegram."}
                    </p>
                  )}
                </div>

                {/* Email Address */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-bold text-blue-900 dark:text-blue-300">
                      {t("booking.emailAddress")} *
                    </label>
                    {touched.email && emailValidation.isValid && email && (
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <Check size={12} strokeWidth={3} /> {isAm ? "ትክክል ነው" : "Valid"}
                      </span>
                    )}
                  </div>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value.trim())}
                    onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                    className={`w-full rounded-xl border px-4 py-3 text-slate-900 dark:text-slate-100 transition focus:outline-none focus:ring-1 ${
                      touched.email && !emailValidation.isValid
                        ? "border-red-500 bg-red-50/20 focus:border-red-500 focus:ring-red-500"
                        : touched.email && emailValidation.isValid && email
                        ? "border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500 bg-white dark:bg-zinc-800"
                        : "border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:border-blue-600 focus:ring-blue-600"
                    }`}
                  />
                  {touched.email && !emailValidation.isValid ? (
                    <p className="mt-1.5 text-[11px] font-semibold text-red-600 dark:text-red-400 flex items-center gap-1">
                      <AlertCircle size={13} className="shrink-0" />
                      <span>{isAm ? emailValidation.errorAm : emailValidation.errorEn}</span>
                    </p>
                  ) : (
                    <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {isAm ? "ለምሳሌ፡ name@gmail.com" : "e.g. name@gmail.com"}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-bold text-blue-900 dark:text-blue-300 mb-2">{t("booking.location")}</label>
                  <input
                    type="text"
                    placeholder="e.g. Studio / Injibara Hotel Hall"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-blue-900 dark:text-blue-300 mb-2">{t("booking.notes")}</label>
                  <textarea
                    rows={3}
                    placeholder="Tell us about your outfit choices, specific themes, or timing preferences..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-between gap-3 pt-6">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-6 py-3 text-sm font-bold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 hover:text-blue-900 dark:hover:text-white shadow-sm cursor-pointer"
                >
                  <ChevronLeft size={18} />
                  {t("booking.previousStep")}
                </button>
                <button
                  type="button"
                  disabled={!clientName || !phone || !email || !isStep3Valid}
                  onClick={() => {
                    setTouched({ clientName: true, phone: true, email: true, telegramUsername: true });
                    if (!isStep3Valid) {
                      return;
                    }
                    setStep(4);
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-8 py-3.5 sm:py-4 text-sm font-semibold text-white transition hover:bg-blue-700 shadow-md shadow-blue-600/20 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  {t("booking.nextStep")}
                  <ChevronRight size={18} />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 4: Advance Payment Proof & Final Confirm */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div>
                <h2 className="text-xl font-bold text-blue-900 dark:text-blue-300">{t("booking.step4Title")}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t("booking.step4Desc")}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                {/* Payment Account Details */}
                <div className="md:col-span-6 bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-blue-900 dark:text-blue-300">{t("booking.paymentMethod")}</h3>
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-bold">
                      20% Advance
                    </span>
                  </div>

                  {/* Advance Payment Breakdown Card */}
                  <div className="p-4 rounded-2xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                        <CreditCard size={15} className="text-amber-600 dark:text-amber-400" />
                        {isAm ? "የቅድመ ክፍያ መጠን (20% Advance Deposit)" : "Advance Deposit (20%)"}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[10px] font-black uppercase">
                        20% Deposit
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-black text-amber-600 dark:text-amber-400 font-mono">
                        {Math.round((selectedPackage?.price || 0) * 0.2).toLocaleString()} ETB
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        ({isAm ? "ከጠቅላላ " : "of total "}{(selectedPackage?.price || 0).toLocaleString()} ETB)
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                      {isAm
                        ? `ቀሪ ክፍያ በስራው ቀን የሚከፈል፡ ${((selectedPackage?.price || 0) - Math.round((selectedPackage?.price || 0) * 0.2)).toLocaleString()} ETB`
                        : `Remaining balance to be settled on session day: ${((selectedPackage?.price || 0) - Math.round((selectedPackage?.price || 0) * 0.2)).toLocaleString()} ETB`}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {isAm
                      ? "ቦታ ማስያዣዎን ሙሉ በሙሉ ለማረጋገጥ ከታች ከተዘረዘሩት አካውንቶች በአንዱ የ20% ቅድመ ክፍያ መፈጸም ይችላሉ።"
                      : "To officially reserve and lock your session, you can transfer the 20% advance deposit using any account below."}
                  </p>

                  <div className="space-y-3">
                    <div
                      onClick={() => setPaymentMethod("TELEBIRR")}
                      className={`cursor-pointer p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                        paymentMethod === "TELEBIRR"
                          ? "border-blue-600 bg-blue-50 dark:bg-blue-950/40"
                          : "border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-slate-300"
                      }`}
                    >
                      <div>
                        <span className="text-xs font-bold text-sky-600 dark:text-sky-400">1. TELEBIRR</span>
                        <p className="text-sm font-bold text-blue-900 dark:text-blue-300 mt-0.5 font-mono">{studioInfo.telebirrNumber}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Name: {studioInfo.telebirrName}</p>
                      </div>
                      {paymentMethod === "TELEBIRR" && <Check className="text-blue-600 dark:text-blue-400" size={18} />}
                    </div>

                    <div
                      onClick={() => setPaymentMethod("CBE")}
                      className={`cursor-pointer p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                        paymentMethod === "CBE"
                          ? "border-purple-600 bg-purple-50 dark:bg-purple-950/40"
                          : "border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-slate-300"
                      }`}
                    >
                      <div>
                        <span className="text-xs font-bold text-purple-600 dark:text-purple-400">2. COMMERCIAL BANK OF ETHIOPIA (CBE)</span>
                        <p className="text-sm font-bold text-blue-900 dark:text-blue-300 mt-0.5 font-mono">{studioInfo.cbeAccount}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Name: {studioInfo.cbeName}</p>
                      </div>
                      {paymentMethod === "CBE" && <Check className="text-purple-600 dark:text-purple-400" size={18} />}
                    </div>

                    <div
                      onClick={() => setPaymentMethod("BOA")}
                      className={`cursor-pointer p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                        paymentMethod === "BOA"
                          ? "border-amber-600 bg-amber-50 dark:bg-amber-950/40"
                          : "border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-slate-300"
                      }`}
                    >
                      <div>
                        <span className="text-xs font-bold text-amber-600 dark:text-amber-400">3. BANK OF ABYSSINIA (BOA)</span>
                        <p className="text-sm font-bold text-blue-900 dark:text-blue-300 mt-0.5 font-mono">{studioInfo.boaAccount}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Name: {studioInfo.boaName}</p>
                      </div>
                      {paymentMethod === "BOA" && <Check className="text-amber-600 dark:text-amber-400" size={18} />}
                    </div>

                    <div
                      onClick={() => setPaymentMethod("AMHARA")}
                      className={`cursor-pointer p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                        paymentMethod === "AMHARA"
                          ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40"
                          : "border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-slate-300"
                      }`}
                    >
                      <div>
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">4. AMHARA BANK</span>
                        <p className="text-sm font-bold text-blue-900 dark:text-blue-300 mt-0.5 font-mono">{studioInfo.amharaAccount}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Name: {studioInfo.amharaName}</p>
                      </div>
                      {paymentMethod === "AMHARA" && <Check className="text-emerald-600 dark:text-emerald-400" size={18} />}
                    </div>
                  </div>

                  {/* Upload Receipt (Optional) */}
                  <div className="pt-2">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold text-blue-900 dark:text-blue-300">
                        {isAm ? "የክፍያ ደረሰኝ ማያያዣ" : t("booking.paymentProof")}
                      </label>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700">
                        {isAm ? "አማራጭ (Optional)" : "Optional"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2 leading-relaxed">
                      {isAm
                        ? "💡 አሁን መክፈል ካልቻሉ ያለደረሰኝ ቀጥታ ማጠናቀቅ ይችላሉ። ቦታው በአድሚኑ እንደተፈቀደ (Approved) የክፍያ ጥሪ በቴሌግራም ይደርስዎታል።"
                        : "💡 If you cannot pay right now, you can proceed without attaching a receipt. Once approved, payment instructions will be delivered to you on Telegram."}
                    </p>
                    <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 dark:border-zinc-700 rounded-xl bg-slate-50 dark:bg-zinc-800/50 hover:border-blue-400 dark:hover:border-zinc-500 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer transition-all">
                      <Upload className="text-blue-600 dark:text-blue-400 mb-2" size={24} />
                      <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                        {uploading
                          ? (isAm ? "ደረሰኝ እየተጫነ ነው..." : "Uploading proof...")
                          : (isAm ? "የደረሰኝ ፎቶ ወይም ስክሪንሾት ለመምረጥ እዚህ ይጫኑ" : "Click to select receipt screenshot")}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">JPG, PNG, or WebP up to 5MB</span>
                      <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                    </label>

                    {paymentProofUrl && (
                      <div className="mt-3 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 flex items-center gap-3">
                        <Check className="text-emerald-600 dark:text-emerald-400 shrink-0" size={18} />
                        <span className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                          {isAm ? "የክፍያ ደረሰኝ በተሳካ ሁኔታ ተያይዟል!" : "Payment receipt attached successfully!"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Booking Summary */}
                <div className="md:col-span-6 bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-bold text-blue-900 dark:text-blue-300 mb-4">Summary</h3>
                    <div className="space-y-3 text-sm border-b border-slate-200 dark:border-zinc-800 pb-4">
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Package:</span>
                        <span className="font-bold text-blue-900 dark:text-blue-300">
                          {selectedPackage ? getLocalizedField(selectedPackage, "title") : ""}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">{t("booking.price")}:</span>
                        <span className="font-bold text-slate-700 dark:text-slate-300">{selectedPackage?.price.toLocaleString()} ETB</span>
                      </div>
                      {/* Advance Deposit Row */}
                      <div className="flex justify-between items-center py-1.5 px-3 rounded-xl bg-amber-500/10 border border-amber-500/25">
                        <span className="text-xs font-bold text-amber-800 dark:text-amber-300">
                          {isAm ? "የቅድመ ክፍያ (20% Deposit):" : "Advance Deposit (20%):"}
                        </span>
                        <span className="font-black text-amber-600 dark:text-amber-400 font-mono text-sm">
                          {Math.round((selectedPackage?.price || 0) * 0.2).toLocaleString()} ETB
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Date:</span>
                        <span className="font-medium text-slate-700 dark:text-slate-300">{selectedDate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Time Slot:</span>
                        <span className="font-medium text-slate-700 dark:text-slate-300">{selectedSlot}</span>
                      </div>
                    </div>

                    <div className="space-y-2.5 text-xs pt-4 border-t border-slate-100 dark:border-zinc-800">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                          <User size={13} className="text-blue-600 dark:text-blue-400" />
                          <span>{t("booking.fullName")}:</span>
                        </span>
                        <span className="font-bold text-slate-900 dark:text-slate-100">{clientName}</span>
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                          <Phone size={13} className="text-emerald-600 dark:text-emerald-400" />
                          <span>{t("booking.phoneNumber")}:</span>
                        </span>
                        <span className="font-bold font-mono text-slate-900 dark:text-slate-100">{phone}</span>
                      </div>

                      {telegramUsername && (
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                            <Send size={13} className="text-sky-500" />
                            <span>Telegram:</span>
                          </span>
                          <span className="font-bold text-sky-600 dark:text-sky-400 font-mono">
                            @{telegramUsername.replace(/^@+/, "")}
                          </span>
                        </div>
                      )}

                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                          <Mail size={13} className="text-purple-600 dark:text-purple-400" />
                          <span>{t("booking.emailAddress")}:</span>
                        </span>
                        <span className="font-medium text-slate-700 dark:text-slate-300">{email}</span>
                      </div>

                      {location && (
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                            <MapPin size={13} className="text-amber-600 dark:text-amber-400" />
                            <span>{t("booking.location")}:</span>
                          </span>
                          <span className="font-medium text-slate-700 dark:text-slate-300">{location}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-6">
                    <button
                      disabled={submitting}
                      onClick={handleSubmitBooking}
                      className="w-full flex items-center justify-center gap-2 rounded-full bg-blue-600 py-4 text-sm font-bold text-white transition hover:bg-blue-700 shadow-md shadow-blue-600/20 disabled:opacity-50"
                    >
                      {submitting ? "Processing..." : t("booking.confirmBooking")}
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-start">
                <button
                  onClick={() => setStep(3)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-6 py-3 text-sm font-bold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 hover:text-blue-900 dark:hover:text-white shadow-sm"
                >
                  <ChevronLeft size={18} />
                  {t("booking.previousStep")}
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 5: Success Confirmation Screen */}
          {step === 5 && (
            <motion.div
              key="step5"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mx-auto max-w-2xl text-center bg-white dark:bg-zinc-900 p-6 sm:p-10 rounded-3xl border border-blue-200 dark:border-zinc-800 shadow-xl shadow-blue-900/5 space-y-6"
            >
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">
                <ShieldCheck size={40} />
              </div>

              <div>
                <h2 className="text-3xl font-bold text-blue-900 dark:text-blue-300 font-[family-name:var(--font-display)]">
                  {t("booking.bookingSubmittedTitle")}
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t("booking.bookingSubmittedDesc")}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 inline-block text-center text-xs space-y-1 shadow-sm px-8">
                <p className="text-slate-500 dark:text-slate-400 font-medium">
                  {isAm ? "የቦታ ማስያዣ መለያ ቁጥር (Reference ID):" : "Booking Reference ID:"}
                </p>
                <p className="font-mono text-xl font-black text-blue-700 dark:text-blue-400">#{bookingReference}</p>
              </div>

              {/* Dedicated Telegram Card */}
              <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50/60 dark:from-sky-950/40 dark:via-blue-950/30 dark:to-zinc-850 border border-sky-200 dark:border-sky-800 text-left space-y-3.5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-sky-500 text-white flex items-center justify-center shadow-sm">
                      <Send size={16} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {isAm ? "የቴሌግራም ፈጣን ማሳወቂያ እና ክፍያ" : "Telegram Live Notification & Payment"}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {telegramUsername
                          ? `@${telegramUsername.replace(/^@+/, "")} ${isAm ? "ተመዝግቧል" : "linked"}`
                          : (isAm ? "በቀጥታ ከስቱዲዮው ጋር ይገናኙ" : "Direct studio contact")}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-sky-100 dark:bg-sky-900/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-700">
                    {isAm ? "ፈጣን" : "Fast"}
                  </span>
                </div>

                <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1.5 leading-relaxed bg-white/70 dark:bg-zinc-900/60 p-3.5 rounded-xl border border-sky-100 dark:border-sky-900/40">
                  <p className="flex items-start gap-2">
                    <Check size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      {isAm
                        ? `ቦታ ማስያዣዎ ልክ እንደተፈቀደ (Approved) የቅድመ ክፍያ መመሪያ በቴሌግራም ይደርስዎታል።`
                        : "Once approved, advance deposit instructions will be delivered to your Telegram."}
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Check size={14} className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                    <span>
                      {isAm
                        ? "የቀን መደራረብ ካለ (Schedule Clash) በቀላሉ ሌላ ቀንና ሰዓት ማስተካከል የሚያስችል ሊንክ ይላክልዎታል።"
                        : "If any schedule clash occurs, a one-tap reschedule link and bot assistant will be provided."}
                    </span>
                  </p>
                </div>

                <a
                  href={`https://t.me/${studioInfo.telegramUsername}?text=${encodeURIComponent(
                    isAm
                      ? `ሰላም እርሚ ፎቶግራፊ! የቦታ ማስያዣ ጥያቄ አስገብቻለሁ።\nመለያ ቁጥር: #${bookingReference}\nስም: ${clientName}\nቀን: ${selectedDate} @ ${selectedSlot}`
                      : `Hello ERMI PHOTOGRAPHY! I have submitted a booking request.\nBooking ID: #${bookingReference}\nName: ${clientName}\nDate: ${selectedDate} @ ${selectedSlot}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-md shadow-sky-600/20 transition cursor-pointer"
                >
                  <Send size={15} />
                  <span>{isAm ? `በቴሌግራም በቀጥታ ለማውራት ይክፈቱ (@${studioInfo.telegramUsername})` : `Open Telegram to Chat with Studio (@${studioInfo.telegramUsername})`}</span>
                  <ExternalLink size={13} />
                </a>
              </div>

              <div className="flex justify-center gap-4 pt-2">
                <Link
                  href="/"
                  className="rounded-full bg-blue-600 px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700 shadow-md shadow-blue-600/20"
                >
                  {t("nav.home")}
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
