"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";
import Image from "next/image";
import { useLanguage } from "@/components/providers/LanguageContext";

interface Review {
  id: string;
  clientName: string;
  rating: number;
  comment: string;
  photoUrl?: string;
  createdAt: string;
}

const FALLBACK_REVIEWS: Review[] = [
  {
    id: "r1",
    clientName: "Selamawit & Dawit",
    rating: 5,
    comment: "They captured our wedding so beautifully! The video showreel still brings tears of joy to our eyes whenever we watch it.",
    photoUrl: "https://res.cloudinary.com/demo/image/upload/q_auto,f_auto/samples/people/bicycle.jpg",
    createdAt: "2026-09-15",
  },
  {
    id: "r2",
    clientName: "Ermias Tadesse",
    rating: 5,
    comment: "Super professional studio team in Injibara. Fast turnaround and unmatched image crispness for our commercial brand shoot.",
    photoUrl: "https://res.cloudinary.com/demo/image/upload/q_auto,f_auto/samples/people/smiling-man.jpg",
    createdAt: "2026-09-20",
  },
  {
    id: "r3",
    clientName: "Bethlehem Worku",
    rating: 5,
    comment: "Booked the VIP package for my 25th birthday. Best decision! Studio lighting was magic and photos were ready in 48 hours.",
    photoUrl: "https://res.cloudinary.com/demo/image/upload/q_auto,f_auto/samples/people/boy-snow-hoodie.jpg",
    createdAt: "2026-10-01",
  },
];

export function ReviewsSection() {
  const { t } = useLanguage();
  const [reviews, setReviews] = useState<Review[]>(FALLBACK_REVIEWS);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetch("/api/reviews")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setReviews(data);
        }
      })
      .catch(() => {});
  }, []);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % reviews.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const current = reviews[currentIndex] || FALLBACK_REVIEWS[0];

  return (
    <section id="reviews" className="relative overflow-hidden bg-slate-50 dark:bg-zinc-950 px-6 py-24 md:py-32">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-16 text-center"
        >
          <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl md:text-5xl font-bold text-blue-900 dark:text-blue-300">
            {t("reviews.title")}
          </h2>
          <p className="mt-4 text-sm sm:text-base text-slate-500 dark:text-slate-400">
            {t("reviews.subtitle")}
          </p>
        </motion.div>

        <div className="relative mx-auto max-w-4xl rounded-2xl border border-amber-200/60 dark:border-zinc-700 bg-white dark:bg-zinc-800 p-5 sm:p-8 md:p-14 shadow-lg">
          <Quote className="absolute left-8 top-8 text-amber-500/10" size={64} />

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.4 }}
              className="relative z-10 flex flex-col items-center text-center"
            >
              {current.photoUrl && (
                <div className="relative mb-6 h-20 w-20 overflow-hidden rounded-full border-2 border-amber-400/50 shadow-lg shadow-amber-400/10">
                  <Image
                    src={current.photoUrl}
                    alt={current.clientName}
                    fill
                    className="object-cover"
                  />
                </div>
              )}

              <div className="mb-4 flex items-center justify-center gap-1">
                {Array.from({ length: current.rating }).map((_, i) => (
                  <Star key={i} size={18} className="fill-amber-400 text-amber-400" />
                ))}
              </div>

              <blockquote className="text-lg leading-relaxed text-slate-700 dark:text-slate-300 md:text-2xl font-light">
                &ldquo;{current.comment}&rdquo;
              </blockquote>

              <div className="mt-6">
                <h4 className="text-base font-bold text-blue-900 dark:text-blue-300">{current.clientName}</h4>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-10 flex items-center justify-between">
            <div className="flex gap-2">
              {reviews.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === currentIndex ? "w-8 bg-blue-600" : "w-2 bg-slate-200 dark:bg-zinc-600 hover:bg-slate-300 dark:hover:bg-zinc-500"
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handlePrev}
                aria-label="Previous review"
                className="rounded-full border border-slate-200 dark:border-zinc-600 bg-white dark:bg-zinc-700 shadow-sm p-3 text-slate-600 dark:text-slate-300 transition hover:bg-slate-50 dark:hover:bg-zinc-600 hover:text-blue-900"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={handleNext}
                aria-label="Next review"
                className="rounded-full border border-slate-200 dark:border-zinc-600 bg-white dark:bg-zinc-700 shadow-sm p-3 text-slate-600 dark:text-slate-300 transition hover:bg-slate-50 dark:hover:bg-zinc-600 hover:text-blue-900"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
