"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Phone, Mail, Send, Clock } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";

export function ContactSection() {
  const { t, language } = useLanguage();
  const isAm = language === "am";

  const [studioInfo, setStudioInfo] = useState({
    email: process.env.NEXT_PUBLIC_EMAIL || "e.photogrphy672@gmail.com",
    telegram: (process.env.NEXT_PUBLIC_TELEGRAM || "Ermyas_03").replace(/^@/, ""),
    phone: process.env.NEXT_PUBLIC_PHONE || "+251 937 418 461",
    addressAm: "እንጅባራ፣ አማራ፣ ኢትዮጵያ",
    addressEn: "Injibara, Amhara, Ethiopia",
    workingHoursAm: "ከሰኞ - እሑድ፡ ከጠዋቱ 2:00 - ማታ 1:30",
    workingHoursEn: "Mon - Sun: 8:00 AM - 7:30 PM",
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
            addressAm: data.addressAm || "እንጅባራ፣ አማራ፣ ኢትዮጵያ",
            addressEn: data.addressEn || "Injibara, Amhara, Ethiopia",
            workingHoursAm: data.workingHoursAm || "ከሰኞ - እሑድ፡ ከጠዋቱ 2:00 - ማታ 1:30",
            workingHoursEn: data.workingHoursEn || "Mon - Sun: 8:00 AM - 7:30 PM",
          });
        }
      })
      .catch(() => {});
  }, []);

  const emailAddress = studioInfo.email;
  const telegramUsername = studioInfo.telegram;
  const phoneNumber = studioInfo.phone;
  const displayAddress = isAm ? studioInfo.addressAm : studioInfo.addressEn;
  const displayHours = isAm ? studioInfo.workingHoursAm : studioInfo.workingHoursEn;


  return (
    <section id="contact" className="relative border-t border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 px-6 py-24 md:py-32">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-16 max-w-2xl"
        >
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-600">
            {t("nav.contact")}
          </span>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold text-blue-900 dark:text-blue-300 md:text-5xl">
            {t("contact.title")}
          </h2>
          <p className="mt-4 text-slate-500 dark:text-slate-400">
            {t("contact.subtitle")}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Contact Details & Social Links */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="flex flex-col justify-between space-y-8 lg:col-span-5"
          >
            <div className="space-y-6">
              <div className="flex items-start gap-4 rounded-xl border border-amber-200/60 dark:border-zinc-700 bg-white dark:bg-zinc-800 shadow-sm p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-600">
                  <MapPin size={24} />
                </div>
                <div>
                  <h4 className="text-base font-bold text-blue-900 dark:text-blue-300">{t("contact.locationLabel")}</h4>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {displayAddress || t("contact.locationVal")}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-xl border border-amber-200/60 dark:border-zinc-700 bg-white dark:bg-zinc-800 shadow-sm p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-600">
                  <Phone size={24} />
                </div>
                <div>
                  <h4 className="text-base font-bold text-blue-900 dark:text-blue-300">{t("contact.phoneLabel")}</h4>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{phoneNumber}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-xl border border-amber-200/60 dark:border-zinc-700 bg-white dark:bg-zinc-800 shadow-sm p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-600">
                  <Clock size={24} />
                </div>
                <div>
                  <h4 className="text-base font-bold text-blue-900 dark:text-blue-300">{t("contact.hoursLabel")}</h4>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{displayHours || t("contact.hoursVal")}</p>
                </div>
              </div>
            </div>

            {/* Quick Action Links */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <a
                href={`mailto:${emailAddress}`}
                className="inline-flex flex-1 items-center justify-center gap-3 rounded-xl bg-blue-600 px-6 py-4 text-sm font-semibold text-white transition hover:bg-blue-500 shadow-lg shadow-blue-900/20"
              >
                <Mail size={20} />
                Email Us
              </a>

              <a
                href={`https://t.me/${telegramUsername}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-3 rounded-xl bg-sky-600 px-6 py-4 text-sm font-semibold text-white transition hover:bg-sky-500 shadow-lg shadow-sky-900/20"
              >
                <Send size={20} />
                Telegram Direct
              </a>
            </div>
          </motion.div>

          {/* Embedded Google Map */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="overflow-hidden rounded-2xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 shadow-md lg:col-span-7 h-[300px] sm:h-[420px]"
          >
            <iframe
              title="Studio Location Map"
              src="https://maps.google.com/maps?q=Injibara,%20Ethiopia&t=&z=14&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0, filter: "grayscale(0.2) contrast(1.1)" }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
