"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Camera,
  MapPin,
  Phone,
  Clock,
  Mail,
  Send,
  ArrowUpRight,
  Shield,
} from "lucide-react";

import { useLanguage } from "@/components/providers/LanguageContext";

/* ── Inline SVG social icons ── */
const IconInstagram = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
  </svg>
);
const IconFacebook = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);
const IconTikTok = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.34 6.34 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V9a8.17 8.17 0 0 0 4.78 1.52V7.07a4.85 4.85 0 0 1-1.01-.38Z" />
  </svg>
);
const IconTelegram = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="m22 2-7 20-4-9-9-4Z" />
    <path d="M22 2 11 13" />
  </svg>
);
const IconYoutube = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.41 19.1C5.12 19.56 12 19.56 12 19.56s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 11.75a29 29 0 0 0-.46-5.33z" />
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
  </svg>
);


const ease = [0.22, 1, 0.36, 1] as const;

const col = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease, delay: i * 0.1 },
  }),
};

export function Footer() {
  const { t, language } = useLanguage();
  const year = new Date().getFullYear();

  const [studioInfo, setStudioInfo] = useState({
    email: process.env.NEXT_PUBLIC_EMAIL || "e.photogrphy672@gmail.com",
    telegram: (process.env.NEXT_PUBLIC_TELEGRAM || "Ermyas_03").replace(/^@/, ""),
    phone: process.env.NEXT_PUBLIC_PHONE || "+251 937 418 461",
    instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM || "https://instagram.com/ermi_photography_et2",
    facebookUrl: process.env.NEXT_PUBLIC_FACEBOOK || "https://www.facebook.com/profile.php?id=100068259167200",
    tiktokUrl: process.env.NEXT_PUBLIC_TIKTOK || "https://www.tiktok.com/@ermi_03",
    youtubeUrl: process.env.NEXT_PUBLIC_YOUTUBE || "https://youtube.com/@ermi_03",
    addressAm: "እንጅባራ፣ አማራ፣ ኢትዮጵያ",
    addressEn: "Injibara, Amhara, Ethiopia",
  });

  useEffect(() => {
    fetch("/api/studio-info")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setStudioInfo({
            email: data.email || "e.photogrphy672@gmail.com",
            telegram: (data.telegramUsername || "Ermyas_03").replace(/^@/, ""),
            phone: data.phone || "+251 937 418 461",
            instagramUrl: data.instagramUrl || "https://instagram.com/ermi_photography_et2",
            facebookUrl: data.facebookUrl || "https://www.facebook.com/profile.php?id=100068259167200",
            tiktokUrl: data.tiktokUrl || "https://www.tiktok.com/@ermi_03",
            youtubeUrl: data.youtubeUrl || "https://youtube.com/@ermi_03",
            addressAm: data.addressAm || "እንጅባራ፣ አማራ፣ ኢትዮጵያ",
            addressEn: data.addressEn || "Injibara, Amhara, Ethiopia",
          });
        }
      })
      .catch(() => {});
  }, []);

  const emailAddress = studioInfo.email;
  const telegramUsername = studioInfo.telegram;
  const phoneNumber = studioInfo.phone;
  const instagramUrl = studioInfo.instagramUrl;
  const facebookUrl = studioInfo.facebookUrl;
  const tiktokUrl = studioInfo.tiktokUrl;
  const telegramUrl = `https://t.me/${telegramUsername}`;
  const youtubeUrl = studioInfo.youtubeUrl;

  const copyright = t("footer.copyright").replace("{year}", String(year));

  const quickLinks = [
    { label: t("nav.home"), href: "/" },
    { label: t("nav.portfolio"), href: "/#portfolio" },
    { label: t("nav.services"), href: "/book" },
    { label: t("nav.contact"), href: "/#contact" },
    { label: t("hero.bookSession"), href: "/book" },
  ];

  const services = [
    { label: t("footer.wedding"), href: "/book" },
    { label: t("footer.birthday"), href: "/book" },
    { label: t("footer.portrait"), href: "/book" },
    { label: t("footer.commercial"), href: "/book" },
    { label: t("footer.video"), href: "/book" },
  ];

  const socials = [
    {
      label: t("footer.instagram"),
      href: instagramUrl,
      icon: <IconInstagram />,
      color: "hover:text-pink-500",
    },
    {
      label: t("footer.tiktok"),
      href: tiktokUrl,
      icon: <IconTikTok />,
      color: "hover:text-slate-100",
    },
    {
      label: t("footer.telegram") || "Telegram",
      href: telegramUrl,
      icon: <IconTelegram />,
      color: "hover:text-sky-400",
    },
    {
      label: t("footer.facebook"),
      href: facebookUrl,
      icon: <IconFacebook />,
      color: "hover:text-blue-500",
    },
    {
      label: t("footer.youtube"),
      href: youtubeUrl,
      icon: <IconYoutube />,
      color: "hover:text-red-500",
    },
  ];

  return (
    <footer className="border-t border-slate-200 bg-blue-950 text-slate-300">
      {/* Top wave decoration */}
      <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-blue-500 to-amber-500" />

      <div className="mx-auto max-w-7xl px-6 pt-16 pb-10">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">

          {/* ── Col 1: Brand ── */}
          <motion.div
            custom={0}
            variants={col}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="lg:col-span-1"
          >
            <Link href="/" className="group flex items-center gap-3 mb-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500 text-white shadow-lg shadow-amber-500/30 transition-transform group-hover:scale-105">
                <Camera size={22} />
              </div>
              <div className="flex flex-col">
                <span className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-white">
                  ERMI PHOTOGRAPHY
                </span>
                <span className="text-[10px] tracking-widest text-amber-400 uppercase font-semibold">
                  Photo &amp; Cinema
                </span>
              </div>
            </Link>

            <p className="text-sm leading-relaxed text-slate-400 mb-6">
              {t("footer.tagline")}
            </p>

            {/* Social icons */}
            <div className="flex gap-3 flex-wrap">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-800 text-slate-400 transition-all duration-200 hover:border-slate-500 hover:bg-slate-700 ${s.color}`}
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </motion.div>

          {/* ── Col 2: Quick Links ── */}
          <motion.div
            custom={1}
            variants={col}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            <h3 className="mb-5 text-xs font-bold uppercase tracking-widest text-amber-400">
              {t("footer.quickLinks")}
            </h3>
            <ul className="space-y-3">
              {quickLinks.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="group flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-white"
                  >
                    <ArrowUpRight
                      size={13}
                      className="opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0 text-amber-400"
                    />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* ── Col 3: Services ── */}
          <motion.div
            custom={2}
            variants={col}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            <h3 className="mb-5 text-xs font-bold uppercase tracking-widest text-amber-400">
              {t("footer.services")}
            </h3>
            <ul className="space-y-3">
              {services.map((s) => (
                <li key={s.label}>
                  <Link
                    href={s.href}
                    className="group flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-white"
                  >
                    <ArrowUpRight
                      size={13}
                      className="opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0 text-amber-400"
                    />
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* ── Col 4: Contact ── */}
          <motion.div
            custom={3}
            variants={col}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            <h3 className="mb-5 text-xs font-bold uppercase tracking-widest text-amber-400">
              {t("footer.contact")}
            </h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin size={16} className="mt-0.5 shrink-0 text-amber-400" />
                <span className="text-sm text-slate-400 leading-relaxed">
                  {language === "am" ? (studioInfo.addressAm || t("contact.locationVal")) : (studioInfo.addressEn || t("contact.locationVal"))}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={16} className="shrink-0 text-amber-400" />
                <a
                  href={`tel:${phoneNumber.replace(/\s/g, "")}`}
                  className="text-sm text-slate-400 transition hover:text-white"
                >
                  {phoneNumber}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Clock size={16} className="mt-0.5 shrink-0 text-amber-400" />
                <span className="text-sm text-slate-400 leading-relaxed">
                  {t("contact.hoursVal")}
                </span>
              </li>
            </ul>

            {/* Messenger CTAs */}
            <div className="mt-6 flex flex-col gap-2.5">
              <a
                href={`mailto:${emailAddress}`}
                className="inline-flex items-center gap-2.5 rounded-lg bg-blue-600/20 border border-blue-500/30 px-4 py-2.5 text-xs font-semibold text-blue-400 transition hover:bg-blue-600/30 hover:text-blue-300"
              >
                <Mail size={15} />
                Email Us
              </a>
              <a
                href={`https://t.me/${telegramUsername}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-lg bg-sky-600/20 border border-sky-500/30 px-4 py-2.5 text-xs font-semibold text-sky-400 transition hover:bg-sky-600/30 hover:text-sky-300"
              >
                <Send size={15} />
                Telegram Direct
              </a>
            </div>
          </motion.div>
        </div>

        {/* ── Bottom bar ── */}
        <div className="mt-14 border-t border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <p className="text-xs text-slate-500">{copyright}</p>

          {/* Developer Attribution */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-slate-400">
            <span className="text-slate-500">{language === "am" ? "ያበለጸገው፦" : "Designed & Developed by"}</span>
            <a
              href="tel:+251934334523"
              className="font-medium text-amber-400 hover:text-amber-300 transition-colors underline-offset-4 hover:underline"
              title="Call Developer: Tadesse Meseret"
            >
              Tadesse Meseret
            </a>
            <span className="text-slate-600">|</span>
            <a
              href="tel:+251934334523"
              className="text-slate-400 hover:text-slate-200 transition-colors inline-flex items-center gap-1"
            >
              <Phone size={12} className="text-amber-400/80" />
              <span>0934 334 523</span>
            </a>
          </div>

          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-amber-400 transition-colors duration-200 font-medium py-1 px-2.5 rounded-lg hover:bg-slate-800/60"
            title="Admin Login Portal"
          >
            <Shield size={13} className="text-amber-400" />
            <span>Admin Login</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
