"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check } from "lucide-react";
import { useLanguage, Language } from "@/components/providers/LanguageContext";

/* ─────────────────────────────────────────────
   Inline SVG flag components
   Crisp vector flags — no emoji rendering quirks
   ───────────────────────────────────────────── */

function FlagET({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 60 60"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 rounded-sm overflow-hidden"
      aria-hidden="true"
    >
      <rect width="60" height="20" fill="#078930" />
      <rect y="20" width="60" height="20" fill="#FCDD09" />
      <rect y="40" width="60" height="20" fill="#DA121A" />
      <circle cx="30" cy="30" r="12" fill="#0F47AF" />
      <path
        d="M30 18 l2.47 7.6h7.99l-6.46 4.69 2.47 7.6L30 33.2l-6.47 4.69 2.47-7.6L19.54 25.6h7.99z"
        fill="#FCDD09"
        stroke="#FCDD09"
        strokeWidth="0.3"
      />
    </svg>
  );
}

function FlagUS({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 60 60"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 rounded-sm overflow-hidden"
      aria-hidden="true"
    >
      {[...Array(13)].map((_, i) => (
        <rect
          key={i}
          x="0"
          y={i * (60 / 13)}
          width="60"
          height={60 / 13}
          fill={i % 2 === 0 ? "#B22234" : "#FFFFFF"}
        />
      ))}
      <rect width="24" height="32" fill="#3C3B6E" />
      {[0, 1, 2, 3, 4].map((row) =>
        [0, 1, 2, 3, 4, 5].map((col) => (
          <circle
            key={`a-${row}-${col}`}
            cx={2.4 + col * 4}
            cy={2.2 + row * 6.2}
            r={1}
            fill="#FFFFFF"
          />
        ))
      )}
      {[0, 1, 2, 3].map((row) =>
        [0, 1, 2, 3, 4].map((col) => (
          <circle
            key={`b-${row}-${col}`}
            cx={4.4 + col * 4}
            cy={5.4 + row * 6.2}
            r={1}
            fill="#FFFFFF"
          />
        ))
      )}
    </svg>
  );
}

/* ─────────────────────────────────────────────
   Language config
   ───────────────────────────────────────────── */

interface LangOption {
  code: Language;
  label: string;
  shortLabel: string;
  Flag: React.FC<{ size?: number }>;
}

// Amharic is first → appears as the "top" option in the dropdown
const LANGUAGES: LangOption[] = [
  { code: "am", label: "አማርኛ",  shortLabel: "አማርኛ",  Flag: FlagET },
  { code: "en", label: "English", shortLabel: "English", Flag: FlagUS },
];

/* ─────────────────────────────────────────────
   Props
   ───────────────────────────────────────────── */

interface LanguageSwitcherProps {
  /** Show only flag + chevron — no text label (good for tight mobile header row) */
  compact?: boolean;
  /** Dark-mode palette override */
  dark?: boolean;
  /** Transparent styling for hero header */
  transparent?: boolean;
  /** Optional ID prefix to prevent duplicate DOM IDs */
  idPrefix?: string;
  /** Layout variant: dropdown pill or matching segmented control */
  variant?: "dropdown" | "segmented";
}

/* ─────────────────────────────────────────────
   Component
   ───────────────────────────────────────────── */

export function LanguageSwitcher({
  compact = false,
  dark = false,
  transparent = false,
  idPrefix = "lang",
  variant = "dropdown",
}: LanguageSwitcherProps) {
  const { language, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Segmented control variant (matching ThemeToggle variant="segmented")
  if (variant === "segmented") {
    return (
      <div
        className="flex items-center rounded-xl p-1 bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700/80 select-none w-full justify-between gap-1"
        role="radiogroup"
        aria-label="Language selector"
      >
        {LANGUAGES.map((opt) => {
          const isActive = language === opt.code;
          const FlagComp = opt.Flag;
          return (
            <button
              key={opt.code}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => setLanguage(opt.code)}
              title={opt.label}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-1.5 px-2 text-xs font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                isActive
                  ? "bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200/80 dark:border-zinc-700"
                  : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <FlagComp size={16} />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const active = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  /* ── Close on outside click ── */
  useEffect(() => {
    if (!open) return;
    function onMouseDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [open]);

  /* ── Close on Escape ── */
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const select = useCallback(
    (code: Language) => {
      setLanguage(code);
      setOpen(false);
    },
    [setLanguage]
  );

  /* ── Theme tokens ── */
  const triggerCls = transparent
    ? "border-slate-300/80 bg-white/70 text-slate-700 hover:bg-white dark:border-white/30 dark:bg-white/10 dark:text-white dark:hover:bg-white/20 backdrop-blur-sm"
    : dark
    ? "border-zinc-700 bg-zinc-800 text-zinc-100 hover:border-zinc-500 hover:bg-zinc-700"
    : "border-slate-200 bg-white/90 text-slate-700 hover:border-slate-300 hover:bg-white dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-zinc-500";

  return (
    <div ref={ref} className="relative z-50">
      {/* ── Trigger ── */}
      <button
        type="button"
        id={`${idPrefix}-switcher-trigger`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Language: ${active.label}. Click to change.`}
        onClick={() => setOpen((v) => !v)}
        className={[
          "flex items-center gap-2 rounded-full border px-3 py-1.5",
          "text-xs font-semibold backdrop-blur-sm select-none",
          "transition-all duration-200",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1",
          triggerCls,
        ].join(" ")}
      >
        <active.Flag size={18} />

        {!compact && (
          <span className="max-w-[72px] truncate tracking-wide">
            {active.shortLabel}
          </span>
        )}

        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.22, ease: "easeInOut" }}
          className="flex items-center"
        >
          <ChevronDown size={13} strokeWidth={2.5} />
        </motion.span>
      </button>

      {/* ── Dropdown panel ── */}
      <AnimatePresence>
        {open && (
          <motion.ul
            key="ls-panel"
            role="listbox"
            aria-label="Select language"
            initial={{ opacity: 0, scale: 0.95, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.18, ease: "easeOut" } }}
            exit={{ opacity: 0, scale: 0.95, y: -8, transition: { duration: 0.13, ease: "easeIn" } }}
            className="absolute right-0 top-[calc(100%+8px)] min-w-[158px] rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
          >
            {LANGUAGES.map((lang, i) => {
              const isActive = lang.code === language;
              return (
                <motion.li
                  key={lang.code}
                  role="option"
                  aria-selected={isActive}
                  initial={{ opacity: 0, x: -5 }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    transition: { delay: i * 0.05, duration: 0.15, ease: "easeOut" },
                  }}
                >
                  <button
                    type="button"
                    onClick={() => select(lang.code)}
                    className={[
                      "flex w-full items-center gap-3 px-3.5 py-2.5",
                      "text-sm transition-colors duration-150",
                      "focus:outline-none focus-visible:ring-inset focus-visible:ring-1 focus-visible:ring-blue-400",
                      isActive
                        ? "text-blue-600 font-semibold dark:text-blue-400"
                        : "text-slate-700 hover:bg-blue-50/60 hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white",
                    ].join(" ")}
                  >
                    <lang.Flag size={20} />

                    <span className="flex-1 text-left font-medium">
                      {lang.label}
                    </span>

                    {/* Animated checkmark for active option */}
                    <AnimatePresence>
                      {isActive && (
                        <motion.span
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1, transition: { duration: 0.15 } }}
                          exit={{ scale: 0, opacity: 0, transition: { duration: 0.1 } }}
                          className="text-blue-600 dark:text-blue-400"
                        >
                          <Check size={14} strokeWidth={2.8} />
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
