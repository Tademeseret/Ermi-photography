# Frontend Tier (ERMI PHOTOGRAPHY)

This directory contains all client-facing UI components, layout structures, context providers, and internationalization files for ERMI PHOTOGRAPHY.

---

## 📁 Directory Structure

```
frontend/
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx             # Studio navbar, responsive mobile drawer, theme toggle
│   │   ├── Footer.tsx             # Studio footer, social links, location & copyright
│   │   └── LanguageSwitcher.tsx   # Bilingual toggle (English & Amharic: dropdown, segmented, compact)
│   ├── providers/
│   │   ├── LanguageContext.tsx    # Internationalization context provider with t() translator
│   │   └── ThemeContext.tsx       # Dark & Light theme provider with persistent local storage
│   └── sections/
│       ├── ContactSection.tsx     # Direct studio contact, phone, location & Telegram links
│       └── ReviewsSection.tsx     # Client ratings, testimonial gallery & review submission
│
├── locales/
│   ├── en.json                    # English translations dictionary
│   └── am.json                    # Amharic translations dictionary
│
├── index.ts                       # Unified export hub for all frontend components & providers
└── README.md
```

---

## 💡 How to Import & Use

Import any frontend component or provider using the `@/frontend` alias:

```tsx
// Components & Layout
import { Navbar, Footer, LanguageSwitcher } from "@/frontend";

// Providers & Hooks
import { useLanguage } from "@/frontend/components/providers/LanguageContext";
import { useTheme } from "@/frontend/components/providers/ThemeContext";

// Sections
import { ContactSection, ReviewsSection } from "@/frontend";
```

---

## 🌐 Internationalization (i18n)

The site supports English (`en`) and Amharic (`am`):
- Translation keys are defined in [frontend/locales/en.json](file:///d:/Ermi%20Photography/frontend/locales/en.json) and [frontend/locales/am.json](file:///d:/Ermi%20Photography/frontend/locales/am.json).
- Use `const { t, language, isAm } = useLanguage();` to access strings and reactive language switches.
