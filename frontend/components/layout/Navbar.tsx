"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Menu, X, Shield, Sun, Moon, Check, ChevronDown } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";
import { useTheme, Theme } from "@/components/providers/ThemeContext";
import { LanguageSwitcher } from "./LanguageSwitcher";

/* ─────────────────────────────────────────
   Theme picker options
   ───────────────────────────────────────── */

const THEME_OPTIONS: { value: Theme; label: string; Icon: React.FC<{ size?: number }> }[] = [
  { value: "light",  label: "Light",  Icon: ({ size = 14 }) => <Sun  size={size} /> },
  { value: "dark",   label: "Dark",   Icon: ({ size = 14 }) => <Moon size={size} /> },
];

/* ─────────────────────────────────────────
   ThemeToggle dropdown
   ───────────────────────────────────────── */

interface ThemeToggleProps {
  transparent?: boolean;
  compact?: boolean;
  idPrefix?: string;
  direction?: "up" | "down";
  variant?: "dropdown" | "segmented";
}

export function ThemeToggle({
  transparent = false,
  compact = false,
  idPrefix = "nav",
  direction = "down",
  variant = "dropdown",
}: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Segmented control (ideal for sidebars, settings bars, preferences)
  if (variant === "segmented") {
    return (
      <div
        className="flex items-center rounded-xl p-1 bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700/80 select-none w-full justify-between gap-1"
        role="radiogroup"
        aria-label="Theme selector"
      >
        {THEME_OPTIONS.map((opt) => {
          const isActive = theme === opt.value;
          const OptIcon = opt.Icon;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => setTheme(opt.value)}
              title={`${opt.label} Mode`}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-1.5 px-2 text-xs font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                isActive
                  ? "bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200/80 dark:border-zinc-700"
                  : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <OptIcon size={14} />
              {!compact && <span className="text-[11px]">{opt.label}</span>}
            </button>
          );
        })}
      </div>
    );
  }

  // Active display icon reflects what is currently chosen or active
  const CurrentIcon = resolvedTheme === "dark" ? Moon : Sun;

  const currentOption = THEME_OPTIONS.find((o) => o.value === theme) ?? THEME_OPTIONS[0];

  /* close on outside click */
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  /* close on Escape */
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open]);

  const select = useCallback((t: Theme) => { setTheme(t); setOpen(false); }, [setTheme]);

  /* Trigger appearance adapts to transparency state */
  const triggerCls = transparent
    ? "border-slate-300/80 bg-white/70 text-slate-700 hover:bg-white dark:border-white/30 dark:bg-white/10 dark:text-white dark:hover:bg-white/20 backdrop-blur-sm"
    : "border-slate-200 bg-white/90 text-slate-700 hover:border-slate-300 hover:bg-white dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-zinc-500";

  const panelPositionCls =
    direction === "up"
      ? "bottom-[calc(100%+8px)] origin-bottom"
      : "top-[calc(100%+8px)] origin-top";

  const yOffset = direction === "up" ? 6 : -6;

  return (
    <div ref={ref} className="relative z-50">
      <button
        id={`${idPrefix}-theme-toggle-trigger`}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Theme: ${currentOption.label}. Click to change.`}
        onClick={() => setOpen((v) => !v)}
        className={[
          "flex items-center gap-1.5 rounded-full border px-3 py-1.5",
          "text-xs font-semibold select-none transition-all duration-200",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1",
          triggerCls,
        ].join(" ")}
      >
        <CurrentIcon size={14} />
        {!compact && (
          <span className="hidden xl:inline capitalize">
            {theme}
          </span>
        )}
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className="flex items-center"
        >
          <ChevronDown size={12} strokeWidth={2.5} />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            key="theme-panel"
            role="listbox"
            aria-label="Select theme"
            initial={{ opacity: 0, scale: 0.95, y: yOffset }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.16, ease: "easeOut" } }}
            exit={{ opacity: 0, scale: 0.95, y: yOffset, transition: { duration: 0.12, ease: "easeIn" } }}
            className={`absolute right-0 ${panelPositionCls} min-w-[145px] rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl dark:border-zinc-700 dark:bg-zinc-900 z-50`}
          >
            {THEME_OPTIONS.map((opt, i) => {
              const isActive = theme === opt.value;
              return (
                <motion.li
                  key={opt.value}
                  role="option"
                  aria-selected={isActive}
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0, transition: { delay: i * 0.04, duration: 0.13 } }}
                >
                  <button
                    type="button"
                    onClick={() => select(opt.value)}
                    className={[
                      "flex w-full items-center gap-2.5 px-3.5 py-2.5 text-sm transition-colors duration-150",
                      "focus:outline-none",
                      isActive
                        ? "text-blue-600 font-semibold dark:text-blue-400"
                        : "text-slate-600 hover:bg-blue-50/60 hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white",
                    ].join(" ")}
                  >
                    <opt.Icon size={14} />
                    <span className="flex-1 text-left">{opt.label}</span>
                    <AnimatePresence>
                      {isActive && (
                        <motion.span
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{ duration: 0.12 }}
                          className="text-blue-600 dark:text-blue-400"
                        >
                          <Check size={12} strokeWidth={2.8} />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                </motion.li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─────────────────────────────────────────
   Navbar
   ───────────────────────────────────────── */

export function Navbar() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setScrolled(window.scrollY > 40);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const isHome = pathname === "/";
  const isTransparent = isHome && !scrolled;
  const isHeaderSolid = !isTransparent || mobileMenuOpen;

  /* Nav-link colours: adapted for both dark and light options on transparent hero */
  const linkCls = isTransparent && !mobileMenuOpen
    ? "text-slate-800 hover:text-amber-500 dark:text-white/90 dark:hover:text-amber-300"
    : "text-slate-700 hover:text-blue-900 dark:text-slate-300 dark:hover:text-white";

  const adminCls = isTransparent && !mobileMenuOpen
    ? "border-slate-300/80 bg-white/70 text-slate-700 hover:bg-white dark:border-white/30 dark:bg-white/10 dark:text-white/90 dark:hover:bg-white/20 backdrop-blur-sm"
    : "border-slate-200 bg-white text-slate-600 hover:text-blue-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:text-blue-400";

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        isHeaderSolid
          ? "bg-white/95 backdrop-blur-md border-b border-slate-200 py-3 shadow-md dark:bg-zinc-900/95 dark:border-zinc-800"
          : "bg-transparent py-4 sm:py-5"
      }`}
    >
      <div className="flex justify-between items-center w-full px-4 sm:px-6 md:px-8 lg:px-12">
        {/* Brand — left side */}
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group min-w-0">
          <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-amber-500 text-white shrink-0 shadow-md shadow-amber-500/20 transition-transform group-hover:scale-105">
            <Camera size={20} className="sm:w-5 sm:h-5" />
          </div>
          <div className="flex flex-col min-w-0">
            <span
              className={`font-[family-name:var(--font-display)] text-lg sm:text-xl md:text-2xl font-bold tracking-tight truncate leading-tight transition-colors duration-200 ${
                isHeaderSolid
                  ? "text-blue-900 dark:text-white"
                  : "text-slate-900 dark:text-white"
              }`}
            >
              ERMI PHOTOGRAPHY
            </span>
            <span className="text-[10px] sm:text-xs tracking-widest text-amber-500 uppercase font-semibold leading-tight">
              Photo &amp; Cinema
            </span>
          </div>
        </Link>

        {/* Desktop Links — right side */}
        <nav className="hidden items-center gap-6 md:flex">
          <a href="/#portfolio" className={`text-base font-semibold transition-colors duration-200 ${linkCls}`}>
            {t("nav.portfolio")}
          </a>
          <a href="/book" className={`text-base font-semibold transition-colors duration-200 ${linkCls}`}>
            {t("nav.services")}
          </a>
          <a href="/#contact" className={`text-base font-semibold transition-colors duration-200 ${linkCls}`}>
            {t("nav.contact")}
          </a>

          {/* Language + Theme pickers */}
          <LanguageSwitcher transparent={isTransparent && !mobileMenuOpen} idPrefix="desktop" />
          <ThemeToggle transparent={isTransparent && !mobileMenuOpen} idPrefix="desktop" />

          {/* Book CTA */}
          <Link
            href="/book"
            className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 shadow-md shadow-blue-600/20"
          >
            {t("hero.bookSession")}
          </Link>
        </nav>

        {/* Mobile trigger row */}
        <div className="flex items-center gap-2 shrink-0 md:hidden">
          <div className="hidden sm:flex items-center gap-1.5">
            <LanguageSwitcher compact transparent={!isHeaderSolid} idPrefix="mob-hdr" />
            <ThemeToggle compact transparent={!isHeaderSolid} idPrefix="mob-hdr" />
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-200 shadow-sm shrink-0 ${
              isHeaderSolid
                ? "bg-slate-100 dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-800 dark:text-white hover:bg-slate-200 dark:hover:bg-zinc-700"
                : "bg-white/85 dark:bg-zinc-900/85 backdrop-blur-md border-slate-300 dark:border-zinc-700 text-slate-800 dark:text-white hover:bg-white dark:hover:bg-zinc-800"
            }`}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? <X size={24} className="stroke-[2.5]" /> : <Menu size={24} className="stroke-[2.5]" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Backdrop */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 top-[60px] bg-black/60 backdrop-blur-xs z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="drawer"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="border-b border-slate-200 bg-white/98 dark:bg-zinc-900/98 backdrop-blur-xl px-5 py-6 md:hidden shadow-2xl dark:border-zinc-800 max-h-[calc(100vh-70px)] overflow-y-auto relative z-50"
          >
            <div className="flex flex-col gap-2.5">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-3 rounded-xl text-base font-semibold text-slate-800 dark:text-slate-100 hover:bg-blue-50 dark:hover:bg-zinc-800 hover:text-blue-600 transition"
              >
                {t("nav.home")}
              </Link>
              <a
                href="/#portfolio"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-3 rounded-xl text-base font-semibold text-slate-800 dark:text-slate-100 hover:bg-blue-50 dark:hover:bg-zinc-800 hover:text-blue-600 transition"
              >
                {t("nav.portfolio")}
              </a>
              <Link
                href="/book"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-3 rounded-xl text-base font-semibold text-slate-800 dark:text-slate-100 hover:bg-blue-50 dark:hover:bg-zinc-800 hover:text-blue-600 transition"
              >
                {t("nav.services")}
              </Link>
              <a
                href="/#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-3 rounded-xl text-base font-semibold text-slate-800 dark:text-slate-100 hover:bg-blue-50 dark:hover:bg-zinc-800 hover:text-blue-600 transition"
              >
                {t("nav.contact")}
              </a>

              <div className="flex items-center justify-between border-t border-slate-200/80 dark:border-zinc-800 pt-4 px-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Language
                </span>
                <LanguageSwitcher idPrefix="mob-drawer" />
              </div>

              <div className="flex items-center justify-between border-t border-slate-200/80 dark:border-zinc-800 pt-3 px-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Theme
                </span>
                <ThemeToggle idPrefix="mob-drawer" />
              </div>

              <Link
                href="/book"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-3 w-full text-center rounded-full bg-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-700 transition"
              >
                {t("hero.bookSession")}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
