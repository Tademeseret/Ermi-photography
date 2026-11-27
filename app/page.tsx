"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import {
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Play,
  X,
  ChevronDown,
  Check,
  Filter,
  Sparkles,
  Camera,
  Film,
  Heart,
  Award,
  Baby,
  Users,
  Briefcase,
  Calendar,
  Palette,
  Layers,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ContactSection } from "@/components/sections/ContactSection";

/* ---------- Types & data ---------- */

type Category =
  | "ALL"
  | "WEDDINGS"
  | "BIRTHDAYS"
  | "STUDIO_PORTRAITS"
  | "GRADUATION"
  | "ENGAGEMENT_PREWEDDING"
  | "MATERNITY_BABY"
  | "FAMILY"
  | "COMMERCIAL_EVENTS"
  | "TRADITIONAL_CULTURAL"
  | "FASHION_MODEL"
  | "VIDEOS";

type MediaItem = {
  id: string;
  url: string; // Cloudinary delivery URL or local upload URL
  images?: string[] | null; // Multi-photo gallery for this person or shoot
  type: "PHOTO" | "VIDEO";
  category: Exclude<Category, "ALL">;
  caption?: string | null;
  captionEn?: string | null;
  captionAm?: string | null;
  width?: number | null;
  height?: number | null;
  blurData?: string | null;
  position?: "top" | "center" | "bottom" | null;
  fit?: "cover" | "contain" | null;
  aspect?: "portrait" | "landscape" | "square" | "auto" | null;
};

const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "demo";
const cld = (id: string, t = "q_auto,f_auto") =>
  `https://res.cloudinary.com/${CLOUD}/image/upload/${t}/${id}`;

const TABS: Category[] = [
  "ALL",
  "WEDDINGS",
  "BIRTHDAYS",
  "STUDIO_PORTRAITS",
  "GRADUATION",
  "ENGAGEMENT_PREWEDDING",
  "MATERNITY_BABY",
  "FAMILY",
  "COMMERCIAL_EVENTS",
  "TRADITIONAL_CULTURAL",
  "FASHION_MODEL",
  "VIDEOS",
];

// Shown until /api/media returns real data.
const FALLBACK: MediaItem[] = [
  {
    id: "1",
    url: cld("samples/people/bicycle.jpg"),
    images: [
      cld("samples/people/bicycle.jpg"),
      cld("samples/landscapes/beach-boat.jpg"),
    ],
    type: "PHOTO",
    category: "WEDDINGS",
    caption: "Golden hour vows in nature",
    captionEn: "Golden hour vows in nature (2 Shots)",
    captionAm: "በተፈጥሮ ውበት ውስጥ ያለ የሰርግ ቃል ኪዳን (2 ፎቶዎች)",
    width: 1600,
    height: 1067,
  },
  {
    id: "2",
    url: cld("samples/people/smiling-man.jpg"),
    images: [
      cld("samples/people/smiling-man.jpg"),
      cld("samples/people/boy-snow-hoodie.jpg"),
      cld("samples/landscapes/girl-urban-view.jpg"),
    ],
    type: "PHOTO",
    category: "STUDIO_PORTRAITS",
    caption: "Studio portrait series",
    captionEn: "Studio portrait series (3 Shots)",
    captionAm: "ዘመናዊ የስቱዲዮ ግላዊ ፎቶ ስብስብ (3 ፎቶዎች)",
    width: 1067,
    height: 1600,
  },
  { id: "3", url: cld("samples/landscapes/beach-boat.jpg"), type: "PHOTO", category: "COMMERCIAL_EVENTS", caption: "Brand launch", captionEn: "Product launch branding", captionAm: "የንግድ ምርት ማስተዋወቂያ ቀረፃ", width: 1600, height: 1067 },
  { id: "4", url: cld("samples/people/boy-snow-hoodie.jpg"), type: "PHOTO", category: "BIRTHDAYS", caption: "Birthday morning", captionEn: "Birthday joy & smile", captionAm: "የልደት በዓል ደስታ እና ፈገግታ", width: 1067, height: 1600 },
  { id: "5", url: cld("samples/people/kitchen-bar.jpg"), type: "PHOTO", category: "COMMERCIAL_EVENTS", caption: "Restaurant shoot", captionEn: "Restaurant interior & food shoot", captionAm: "የምግብ ቤቶች እና የምግብ አሰራር ፎቶግራፍ", width: 1600, height: 1067 },
  { id: "6", url: cld("samples/landscapes/girl-urban-view.jpg"), type: "PHOTO", category: "STUDIO_PORTRAITS", caption: "City portrait", captionEn: "Urban outdoor portrait", captionAm: "የከተማ የቤት ውጪ ግላዊ ፎቶ", width: 1600, height: 1067 },
  { id: "7", url: cld("samples/food/dessert.jpg"), type: "PHOTO", category: "BIRTHDAYS", caption: "The cake table", captionEn: "Celebration dessert table", captionAm: "የበዓል ኬክ እና ጣፋጭ ምግቦች ማዕድ", width: 1600, height: 1067 },
  {
    id: "8",
    url: `https://res.cloudinary.com/${CLOUD}/video/upload/q_auto,f_auto/samples/sea-turtle.mp4`,
    type: "VIDEO",
    category: "VIDEOS",
    caption: "Event highlight reel",
    captionEn: "Cinematic Event Highlights",
    captionAm: "የሲኒማቲክ ኩነቶች አጭር ቪዲዮ",
    width: 1600,
    height: 900,
  },
];

// Always use a local image so the hero background is guaranteed to display
const HERO_POSTER = "/photography-studio-bg.jpg";

/* ---------- Motion presets ---------- */

const ease = [0.22, 1, 0.36, 1] as const;

const heroContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};
const heroItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

/* ---------- Hero ---------- */

/**
 * Splits the title string into individual words and reveals each one
 * smoothly without heavy blur filters for instant 60 FPS rendering.
 */
function AnimatedTitle({
  text,
  className,
  baseDelay = 0.2,
  stagger = 0.08,
}: {
  text: string;
  className?: string;
  baseDelay?: number;
  stagger?: number;
}) {
  const words = text.split(" ");
  return (
    <h1 className={className}>
      {words.map((word, i) => (
        <motion.span
          key={i}
          className="inline-block"
          style={{ marginRight: "0.28em" }}
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.55,
            delay: baseDelay + i * stagger,
            ease,
          }}
        >
          {word}
        </motion.span>
      ))}
    </h1>
  );
}

function Hero() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();

  return (
    <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-slate-50 dark:bg-zinc-950">
      {/* ── High-performance background with priority preloading ── */}
      <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
        <Image
          src={HERO_POSTER}
          alt="ERMI PHOTOGRAPHY Photography & Cinema Studio"
          fill
          priority
          quality={85}
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* ── Base ambient studio tint: clean in light mode, cinematic in dark mode ── */}
        <div className="absolute inset-0 bg-white/45 dark:bg-black/65 transition-colors duration-300" />

        {/* ── Directional gradient for readable contrast ── */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 via-60% to-white/30 dark:from-zinc-950/95 dark:via-zinc-950/85 dark:via-60% dark:to-zinc-950/35 transition-colors duration-300" />

        {/* ── Top subtle gradient for seamless navbar contrast ── */}
        <div className="absolute top-0 inset-x-0 h-36 bg-gradient-to-b from-white/80 dark:from-zinc-950/85 to-transparent" />

        {/* ── Hardware-accelerated ambient glows (pure CSS, 0 JS overhead) ── */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/10 dark:bg-blue-500/15 rounded-full blur-[100px] transform-gpu pointer-events-none" />
        <div className="absolute top-1/4 -left-20 w-[420px] h-[420px] bg-amber-500/10 dark:bg-amber-400/12 rounded-full blur-[90px] transform-gpu pointer-events-none" />

        {/* ── Bottom fade into next section ── */}
        <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-slate-50 dark:from-zinc-950 via-slate-50/70 dark:via-zinc-950/70 to-transparent" />
      </div>

      {/* ── Hero text: perfectly contrasted for both dark and light modes ── */}
      <motion.div
        variants={heroContainer}
        initial="hidden"
        animate="show"
        className="mx-auto w-full max-w-7xl px-6 pb-20 pt-40 md:pb-28 relative z-10"
      >
        {/* Gold accent tag */}
        <motion.p
          variants={heroItem}
          className="mb-4 text-xs sm:text-sm tracking-[0.25em] font-bold uppercase text-amber-600 dark:text-amber-400 transition-colors duration-300"
        >
          {t("hero.subtitleTag")}
        </motion.p>

        {/* Main headline — smooth word-by-word reveal */}
        <AnimatedTitle
          text={t("hero.title")}
          className="max-w-5xl font-[family-name:var(--font-display)] text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold leading-[1.1] sm:leading-[1.05] tracking-tight text-slate-900 dark:text-white transition-colors duration-300"
          baseDelay={0.2}
          stagger={0.08}
        />

        {/* Subtitle — dark/light adaptive */}
        <motion.p
          variants={heroItem}
          className="mt-7 max-w-xl text-base sm:text-lg leading-relaxed text-slate-700 dark:text-slate-200/90 md:text-xl transition-colors duration-300"
        >
          {t("hero.subtitleDetail")}
        </motion.p>
      </motion.div>

      {/* ── Scroll indicator ── */}
      <motion.a
        href="#portfolio"
        aria-label="Scroll to portfolio"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-slate-500 hover:text-amber-600 dark:text-white/60 dark:hover:text-amber-400 transition-colors md:block z-10"
        animate={reduce ? undefined : { y: [0, 8, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <ArrowDown size={22} />
      </motion.a>
    </section>
  );
}

/* ---------- Gallery ---------- */

function Tile({
  item,
  index,
  onOpen,
}: {
  item: MediaItem;
  index: number;
  onOpen: (subIndex?: number) => void;
}) {
  const { getLocalizedField } = useLanguage();
  const [loaded, setLoaded] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const isVideo = item.type === "VIDEO";
  const ratio = item.width && item.height ? item.width / item.height : 1.5;
  const tall = Boolean((item.width && item.height && item.width < item.height) || item.aspect === "portrait" || ratio < 0.9);
  const captionText = getLocalizedField(item, "caption");
  const posClass = item.position === "center" ? "object-center" : item.position === "bottom" ? "object-bottom" : "object-top";
  const fitClass = item.fit === "contain" ? "object-contain bg-zinc-950" : "object-cover";

  const photos: string[] = useMemo(() => {
    if (item.images && Array.isArray(item.images) && item.images.length > 0) {
      return item.images;
    }
    return [item.url];
  }, [item.images, item.url]);

  const totalPhotos = photos.length;
  const hasMultiple = totalPhotos > 1;
  const currentPhotoUrl = photos[photoIndex] || item.url;

  // Touch swipe support for mobile
  const touchStartX = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 35 && hasMultiple) {
      if (diff < 0) {
        // Swiped left -> next photo
        setPhotoIndex((prev) => (prev + 1) % totalPhotos);
      } else {
        // Swiped right -> prev photo
        setPhotoIndex((prev) => (prev - 1 + totalPhotos) % totalPhotos);
      }
    }
    touchStartX.current = null;
  };

  const handleNextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoIndex((prev) => (prev + 1) % totalPhotos);
  };

  const handlePrevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoIndex((prev) => (prev - 1 + totalPhotos) % totalPhotos);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, ease }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClick={() => onOpen(photoIndex)}
      className={`group relative block w-full rounded-2xl sm:rounded-3xl p-2 sm:p-2.5 bg-gradient-to-b from-white via-slate-50 to-slate-100/90 dark:from-zinc-900 dark:via-zinc-900/95 dark:to-zinc-950 border border-slate-200/90 dark:border-zinc-800 ring-1 ring-black/[0.04] dark:ring-white/[0.06] shadow-[0_4px_20px_-2px_rgba(0,0,0,0.06),0_10px_25px_-5px_rgba(30,64,175,0.06)] hover:shadow-[0_20px_45px_-8px_rgba(30,64,175,0.18)] dark:hover:shadow-[0_20px_45px_-8px_rgba(59,130,246,0.22)] hover:border-blue-400/60 dark:hover:border-blue-500/50 hover:-translate-y-1.5 transition-all duration-300 ease-out text-left select-none cursor-pointer transform-gpu ${
        tall ? "row-span-2 aspect-[2/3]" : "aspect-[3/2]"
      }`}
    >
      {/* Inner Frame with Bevel Border & Shadow */}
      <div className="relative h-full w-full overflow-hidden rounded-xl sm:rounded-2xl border border-slate-200/70 dark:border-zinc-800 shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)] bg-slate-950">
        {isVideo ? (
          <video
            src={item.url}
            muted
            playsInline
            preload="metadata"
            className={`h-full w-full ${posClass} ${fitClass} transition-transform duration-500 ease-out group-hover:scale-105`}
          />
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentPhotoUrl}
              initial={{ opacity: 0.6 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0.6 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="absolute inset-0 h-full w-full"
            >
              <Image
                src={currentPhotoUrl}
                alt={captionText || "Studio photograph"}
                fill
                priority={index < 4}
                loading={index < 4 ? undefined : "lazy"}
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                placeholder={item.blurData ? "blur" : "empty"}
                blurDataURL={item.blurData ?? undefined}
                onLoad={() => setLoaded(true)}
                className={`${fitClass} ${posClass} transition-transform duration-500 ease-out group-hover:scale-105 ${
                  loaded || item.blurData ? "opacity-100" : "opacity-0"
                }`}
              />
            </motion.div>
          </AnimatePresence>
        )}

        {/* Ambient Gradient Overlay for text and contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 via-40% to-transparent opacity-65 transition-opacity duration-500 group-hover:opacity-90" />

        {isVideo && (
          <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition-transform duration-300 group-hover:scale-110">
            <Play size={22} fill="currentColor" />
          </span>
        )}

        {/* Multi-photo Counter Badge (Top-Right) */}
        {hasMultiple && (
          <button
            type="button"
            onClick={handleNextPhoto}
            title="Click next photo or badge"
            className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/65 hover:bg-black/85 text-white backdrop-blur-md border border-white/25 text-[11px] font-bold tracking-wide shadow-md hover:scale-105 active:scale-95 transition-all"
          >
            <Layers size={12} className="text-blue-400" />
            <span>{photoIndex + 1}/{totalPhotos}</span>
          </button>
        )}

        {/* Next & Previous Icon Buttons */}
        {hasMultiple && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              title="Previous photo"
              onClick={handlePrevPhoto}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-md border border-white/30 shadow-xl opacity-90 sm:opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-90 transition-all duration-200"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              title="Next photo"
              onClick={handleNextPhoto}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-md border border-white/30 shadow-xl opacity-90 sm:opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-90 transition-all duration-200"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        {/* Interactive Pagination Dots (Bottom) */}
        {hasMultiple && (
          <div
            className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            {photos.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`View photo ${i + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setPhotoIndex(i);
                }}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === photoIndex
                    ? "w-5 bg-gradient-to-r from-blue-400 to-blue-500 shadow-sm"
                    : "w-1.5 bg-white/45 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        )}

        {/* Caption Display */}
        {captionText && (
          <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 text-xs sm:text-sm font-medium text-white transition-all duration-500 z-10 pointer-events-none">
            <span className="block truncate drop-shadow-md font-semibold">{captionText}</span>
            {hasMultiple && (
              <span className="text-[10px] sm:text-[11px] text-blue-200/90 font-normal block mt-0.5">
                {photoIndex + 1} of {totalPhotos} photos · Click next icon or swipe
              </span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function Lightbox({
  items,
  index,
  initialSubIndex = 0,
  onClose,
  onNavigate,
}: {
  items: MediaItem[];
  index: number;
  initialSubIndex?: number;
  onClose: () => void;
  onNavigate: (next: number, nextSub?: number) => void;
}) {
  const { getLocalizedField } = useLanguage();
  const item = items[index];
  const [subIndex, setSubIndex] = useState(initialSubIndex);

  useEffect(() => {
    setSubIndex(initialSubIndex);
  }, [initialSubIndex, index]);

  const photos: string[] = useMemo(() => {
    if (item.images && Array.isArray(item.images) && item.images.length > 0) {
      return item.images;
    }
    return [item.url];
  }, [item.images, item.url]);

  const hasMultiple = photos.length > 1;
  const currentPhotoUrl = photos[subIndex] || item.url;
  const captionText = getLocalizedField(item, "caption");

  const goNext = useCallback(() => {
    if (hasMultiple && subIndex < photos.length - 1) {
      setSubIndex((prev) => prev + 1);
    } else {
      onNavigate((index + 1) % items.length, 0);
    }
  }, [hasMultiple, subIndex, photos.length, onNavigate, index, items.length]);

  const goPrev = useCallback(() => {
    if (hasMultiple && subIndex > 0) {
      setSubIndex((prev) => prev - 1);
    } else {
      const prevItemIndex = (index - 1 + items.length) % items.length;
      const prevPhotos = items[prevItemIndex].images || [items[prevItemIndex].url];
      onNavigate(prevItemIndex, prevPhotos.length - 1);
    }
  }, [hasMultiple, subIndex, onNavigate, index, items]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [goNext, goPrev, onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Media viewer"
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/95 dark:bg-zinc-950/95 p-4 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <button
        aria-label="Close"
        onClick={onClose}
        className="absolute right-5 top-5 rounded-full bg-slate-100 dark:bg-zinc-800 p-3 text-slate-600 dark:text-slate-300 transition hover:bg-slate-200 dark:hover:bg-zinc-700 hover:text-blue-900 shadow-sm z-30"
      >
        <X size={20} />
      </button>
      <button
        aria-label="Previous"
        onClick={(e) => { e.stopPropagation(); goPrev(); }}
        className="absolute left-3 rounded-full bg-slate-100 dark:bg-zinc-800 p-3 text-slate-600 dark:text-slate-300 transition hover:bg-slate-200 dark:hover:bg-zinc-700 hover:text-blue-900 shadow-sm md:left-8 z-30"
      >
        <ChevronLeft size={24} />
      </button>
      <button
        aria-label="Next"
        onClick={(e) => { e.stopPropagation(); goNext(); }}
        className="absolute right-3 rounded-full bg-slate-100 dark:bg-zinc-800 p-3 text-slate-600 dark:text-slate-300 transition hover:bg-slate-200 dark:hover:bg-zinc-700 hover:text-blue-900 shadow-sm md:right-8 z-30"
      >
        <ChevronRight size={24} />
      </button>

      <AnimatePresence mode="wait">
        <motion.figure
          key={`${item.id}-${subIndex}`}
          className="relative flex max-h-[88vh] max-w-6xl flex-col items-center"
          initial={{ opacity: 0, scale: 0.94, x: 20 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={{ opacity: 0, scale: 0.96, x: -20 }}
          transition={{ duration: 0.3, ease }}
          onClick={(e) => e.stopPropagation()}
        >
          {item.type === "VIDEO" ? (
            <video
              src={item.url}
              controls
              autoPlay
              playsInline
              className="max-h-[75vh] w-full rounded-2xl bg-black shadow-2xl"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={currentPhotoUrl.replace("q_auto,f_auto", "q_auto:best,f_auto,w_2000")}
              alt={captionText || "Studio photograph"}
              className="max-h-[75vh] w-auto rounded-2xl object-contain shadow-2xl border border-slate-200/50 dark:border-zinc-800"
            />
          )}

          {/* Filmstrip thumbnails if person has multiple photos */}
          {hasMultiple && (
            <div className="mt-3 flex items-center justify-center gap-2 overflow-x-auto p-1.5 max-w-full z-20">
              {photos.map((pUrl, pIdx) => (
                <button
                  key={pIdx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSubIndex(pIdx);
                  }}
                  className={`relative h-12 w-12 sm:h-14 sm:w-14 rounded-xl overflow-hidden border-2 transition-all ${
                    pIdx === subIndex
                      ? "border-blue-500 scale-110 shadow-lg ring-2 ring-blue-500/40"
                      : "border-slate-300 dark:border-zinc-700 opacity-60 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={pUrl} alt={`Thumbnail ${pIdx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <figcaption className="mt-3 text-center text-sm text-slate-700 dark:text-slate-300 font-medium">
            {captionText}
            {hasMultiple && (
              <span className="text-blue-600 dark:text-blue-400 font-semibold ml-2">
                ({subIndex + 1}/{photos.length} in this shoot)
              </span>
            )}
            <span className="text-slate-400 dark:text-slate-500 font-normal ml-2">
              [Set {index + 1}/{items.length}]
            </span>
          </figcaption>
        </motion.figure>
      </AnimatePresence>
    </motion.div>
  );
}

function getCategoryIcon(cat: Category, size = 16) {
  switch (cat) {
    case "WEDDINGS":
    case "ENGAGEMENT_PREWEDDING":
      return <Heart size={size} />;
    case "BIRTHDAYS":
      return <Calendar size={size} />;
    case "STUDIO_PORTRAITS":
      return <Camera size={size} />;
    case "GRADUATION":
      return <Award size={size} />;
    case "MATERNITY_BABY":
      return <Baby size={size} />;
    case "FAMILY":
      return <Users size={size} />;
    case "COMMERCIAL_EVENTS":
      return <Briefcase size={size} />;
    case "TRADITIONAL_CULTURAL":
      return <Sparkles size={size} />;
    case "FASHION_MODEL":
      return <Palette size={size} />;
    case "VIDEOS":
      return <Film size={size} />;
    case "ALL":
    default:
      return <Layers size={size} />;
  }
}

function Portfolio() {
  const { t, getCategoryLabel } = useLanguage();
  const [items, setItems] = useState<MediaItem[]>(FALLBACK);
  const [active, setActive] = useState<Category>("ALL");
  const [open, setOpen] = useState<{ index: number; subIndex: number } | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/media")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: MediaItem[]) => {
        if (!cancelled && Array.isArray(data) && data.length) setItems(data);
      })
      .catch(() => { }); // keep fallback
    return () => { cancelled = true; };
  }, []);

  // Close dropdown on click outside or escape key
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsDropdownOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: items.length };
    for (const item of items) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [items]);

  const visible = useMemo(
    () => (active === "ALL" ? items : items.filter((i) => i.category === active)),
    [items, active]
  );

  return (
    <section id="portfolio" className="mx-auto max-w-7xl scroll-mt-8 px-6 py-24 md:py-32">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease }}
        className="mb-10 max-w-2xl"
      >
        <h2 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-blue-900 dark:text-blue-300 md:text-5xl">
          {t("portfolio.recentWorkTitle")}
        </h2>
        <p className="mt-4 text-slate-600 dark:text-slate-400">
          {t("portfolio.filterSubtitle")}
        </p>
      </motion.div>

      {/* Category Dropdown & Filter Controls */}
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        {/* Main Dropdown Select */}
        <div ref={dropdownRef} className="relative z-30 w-full sm:w-auto">
          <label id="category-dropdown-label" className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
            <Filter size={13} className="text-blue-600 dark:text-blue-400" />
            {t("categories.categorySelectLabel", "Filter by Category")}
          </label>

          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={isDropdownOpen}
            aria-labelledby="category-dropdown-label"
            onClick={() => setIsDropdownOpen((prev) => !prev)}
            className="w-full sm:w-80 flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur border border-slate-200 dark:border-zinc-800 shadow-sm hover:border-blue-500 dark:hover:border-blue-500 transition-all text-left group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-900/50 group-hover:scale-105 transition-transform">
                {getCategoryIcon(active, 18)}
              </span>
              <div className="min-w-0">
                <span className="block text-[11px] text-slate-400 dark:text-zinc-500 font-medium leading-none mb-1">
                  {t("categories.selectedCategory", "Selected Category")}
                </span>
                <span className="block font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                  {getCategoryLabel(active)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                {categoryCounts[active] ?? 0}
              </span>
              <ChevronDown
                size={18}
                className={`text-slate-400 group-hover:text-blue-600 transition-transform duration-200 ${
                  isDropdownOpen ? "rotate-180" : ""
                }`}
              />
            </div>
          </button>

          {/* Animated Dropdown Menu List */}
          <AnimatePresence>
            {isDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                role="listbox"
                aria-labelledby="category-dropdown-label"
                className="absolute left-0 top-full mt-2 w-full sm:w-88 max-h-96 overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-2xl p-2 z-40 scrollbar-thin"
              >
                <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                  <span>{t("categories.availableCategories", "Categories")}</span>
                  <span>{TABS.length} {t("categories.totalOptions", "options")}</span>
                </div>

                <div className="pt-1.5 space-y-1">
                  {TABS.map((catKey) => {
                    const isSelected = active === catKey;
                    const count = categoryCounts[catKey] ?? 0;
                    return (
                      <button
                        key={catKey}
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setActive(catKey);
                          setIsDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                          isSelected
                            ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                            : "text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800/80 hover:text-blue-600 dark:hover:text-blue-400"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400"
                            }`}
                          >
                            {getCategoryIcon(catKey, 14)}
                          </span>
                          <span className="truncate">{getCategoryLabel(catKey)}</span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400"
                            }`}
                          >
                            {count}
                          </span>
                          {isSelected && <Check size={14} className="stroke-[2.5]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Status & Show All Reset Button */}
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            {t("portfolio.showingCount", "Showing")} <strong className="text-slate-900 dark:text-slate-100">{visible.length}</strong> {visible.length === 1 ? t("portfolio.singleItem", "item") : t("portfolio.multipleItems", "items")}
          </span>

          {active !== "ALL" && (
            <button
              onClick={() => setActive("ALL")}
              className="inline-flex items-center gap-1 ml-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition"
            >
              <X size={12} /> {t("categories.resetToAll", "Show all")}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-flow-dense grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visible.map((item, i) => (
            <Tile key={item.id} item={item} index={i} onOpen={(subIndex = 0) => setOpen({ index: i, subIndex })} />
          ))}
        </AnimatePresence>
      </div>

      {visible.length === 0 && (
        <p className="py-20 text-center text-slate-500">{t("portfolio.noMediaFound")}</p>
      )}

      <AnimatePresence>
        {open !== null && visible[open.index] && (
          <Lightbox
            items={visible}
            index={open.index}
            initialSubIndex={open.subIndex}
            onClose={() => setOpen(null)}
            onNavigate={(next, nextSub = 0) => setOpen({ index: next, subIndex: nextSub })}
          />
        )}
      </AnimatePresence>
    </section>
  );
}



/* ---------- Page ---------- */

export default function HomePage() {
  return (
    <>
      <main className="min-h-screen bg-white dark:bg-zinc-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300">
        <Navbar />
        <Hero />
        <Portfolio />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
