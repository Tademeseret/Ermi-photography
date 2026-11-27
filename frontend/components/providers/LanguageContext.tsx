"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import en from "@/locales/en.json";
import am from "@/locales/am.json";

export type Language = "en" | "am";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (keyPath: string, fallback?: string) => string;
  getLocalizedField: (obj: any, field: string) => string;
  getCategoryLabel: (catKey: string) => string;
}

const dictionaries: Record<Language, any> = { en, am };

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

function getInitialLanguage(): Language {
  if (typeof window !== "undefined") {
    try {
      const savedLang = localStorage.getItem("app_language") as Language;
      if (savedLang === "en" || savedLang === "am") {
        return savedLang;
      }
      // Check cookies if localStorage is empty
      const cookieMatch = document.cookie.match(/app_language=(en|am)/);
      if (cookieMatch && (cookieMatch[1] === "en" || cookieMatch[1] === "am")) {
        return cookieMatch[1] as Language;
      }
    } catch {
      // Ignore
    }
  }
  return "en";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Always start with "en" to match the server render, then hydrate from
  // localStorage/cookies after mount. This prevents SSR/client hydration mismatches.
  const [language, setLanguageState] = useState<Language>("en");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Now that we're on the client, sync the real stored preference
    const stored = getInitialLanguage();
    if (stored !== "en") {
      setLanguageState(stored);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem("app_language", lang);
      document.cookie = `app_language=${lang}; path=/; max-age=31536000`;
    } catch {
      // Storage access error
    }
  };

  const t = (keyPath: string, fallback?: string): string => {
    const dict = dictionaries[language] || en;
    const keys = keyPath.split(".");
    let result: any = dict;
    for (const key of keys) {
      if (result && typeof result === "object" && key in result) {
        result = result[key];
      } else {
        result = undefined;
        break;
      }
    }

    if (typeof result === "string" && result.trim() !== "") {
      return result;
    }

    // Development logging for missing Amharic key
    if (process.env.NODE_ENV === "development" && language === "am") {
      console.warn(`[i18n Warning] Missing Amharic key for "${keyPath}". Falling back to English.`);
    }

    // Fallback to English dictionary
    let enResult: any = en;
    for (const key of keys) {
      if (enResult && typeof enResult === "object" && key in enResult) {
        enResult = enResult[key];
      } else {
        enResult = undefined;
        break;
      }
    }
    if (typeof enResult === "string" && enResult.trim() !== "") {
      return enResult;
    }

    if (fallback !== undefined) {
      return fallback;
    }

    // If keyPath contains spaces or is a natural sentence, return it as fallback
    if (keyPath.includes(" ")) {
      return keyPath;
    }

    return "";
  };

  const getLocalizedField = (obj: any, field: string): string => {
    if (!obj) return "";
    const amVal = obj[`${field}Am`];
    const enVal = obj[`${field}En`] || obj[field];

    if (language === "am") {
      if (amVal && typeof amVal === "string" && amVal.trim() !== "") {
        return amVal;
      }
      if (enVal && typeof enVal === "string" && enVal.trim() !== "") {
        return enVal;
      }
      return "";
    }

    if (enVal && typeof enVal === "string" && enVal.trim() !== "") {
      return enVal;
    }
    if (amVal && typeof amVal === "string" && amVal.trim() !== "") {
      return amVal;
    }
    return "";
  };

  const getCategoryLabel = (catKey: string): string => {
    const catMap: Record<string, { en: string; am: string }> = {
      ALL: { en: "All work", am: "ሁሉም" },
      WEDDINGS: { en: "Weddings", am: "ሰርግ" },
      BIRTHDAYS: { en: "Birthdays", am: "ልደት" },
      STUDIO_PORTRAITS: { en: "Studio portraits", am: "የስቱዲዮ ፎቶ" },
      GRADUATION: { en: "Graduation", am: "ምርቃት" },
      ENGAGEMENT_PREWEDDING: { en: "Engagement & Pre-Wedding", am: "ጥምረት እና መልስ" },
      MATERNITY_BABY: { en: "Maternity & Newborn", am: "እርግዝና እና ጨቅላ ሕፃናት" },
      FAMILY: { en: "Family & Kids", am: "የቤተሰብ እና ልጆች" },
      COMMERCIAL_EVENTS: { en: "Commercial & Events", am: "ንግድ እና ኩነቶች" },
      TRADITIONAL_CULTURAL: { en: "Traditional & Cultural", am: "ባህላዊ እና በዓላት" },
      FASHION_MODEL: { en: "Fashion & Modeling", am: "ፋሽን እና ሞዴሊንግ" },
      VIDEOS: { en: "Videos & Cinema", am: "ቪዲዮ እና ሲኒማ" },
    };
    if (catMap[catKey]) {
      return catMap[catKey][language] || catMap[catKey].en;
    }
    return catKey.replace("_", " ");
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        getLocalizedField,
        getCategoryLabel,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
