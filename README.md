# ERMI PHOTOGRAPHY — Photo & Cinema Studio

A modern, full-stack photography and videography studio web application with bilingual support (Amharic & English), online appointment booking wizard, portfolio showcase, signed media management, and admin dashboard.

---

## 🏛️ Project Architecture

The project is structured with strict separation of concerns into distinct root directories:

```
ERMI PHOTOGRAPHY/
├── frontend/                     # 🖥️ FRONTEND TIER (UI Components, Providers, Locales)
│   ├── components/
│   │   ├── layout/               # Navbar, Footer, LanguageSwitcher
│   │   ├── providers/            # LanguageContext (Amharic/English), ThemeContext (Dark/Light)
│   │   └── sections/             # ContactSection, ReviewsSection
│   ├── locales/                  # Bilingual dictionaries (am.json, en.json)
│   ├── index.ts                  # Unified Frontend Exports
│   └── README.md
│
├── backend/                      # ⚙️ BACKEND TIER (Business Logic, Services, Middleware)
│   ├── services/
│   │   ├── auth.service.ts       # Cryptographic session tokens, admin authentication
│   │   ├── cloudinary.service.ts # Signed uploads & media asset management
│   │   ├── slots.service.ts      # Studio appointment slot generator (09:00 AM - 06:00 PM)
│   │   ├── store.service.ts      # Data orchestration (Prisma MySQL + resilient JSON fallback)
│   │   ├── studio.service.ts     # Studio contact & payment account configuration
│   │   └── telegram.service.ts   # Telegram bot notifications & bilingual client deep-links
│   ├── middleware/
│   │   ├── proxy.ts              # Route protection & OWASP security headers
│   │   ├── rateLimit.ts          # In-memory sliding-window rate limiter
│   │   ├── security.ts           # Scrypt hashing & HMAC-SHA256 signing
│   │   └── validation.ts         # Input validation (names, Ethiopian/international phones, emails)
│   ├── index.ts                  # Unified Backend Exports
│   └── README.md
│
├── database/                     # 💾 DATABASE TIER (Prisma ORM, JSON Store, Client)
│   ├── prisma/
│   │   ├── schema.prisma         # Prisma ORM Schema (configured for MySQL)
│   │   └── seed.ts               # Database Seeder (Admin credentials, default packages)
│   ├── data/                     # Resilient JSON store fallback engine
│   │   ├── admin-config.json     # Admin credentials & security PIN
│   │   ├── bookings-store.json   # Bookings, appointments & payment proofs
│   │   ├── media-store.json      # Gallery photos, videos & Cloudinary IDs
│   │   ├── packages-store.json   # Package catalog & pricing
│   │   └── studio-config.json    # Studio information, hours & bank accounts
│   ├── client.ts                 # Singleton Prisma Client & TCP connection checker
│   ├── types.ts                  # Schema models, category enums, domain interfaces
│   ├── index.ts                  # Unified Database Exports
│   └── README.md
│
├── app/                          # 🌐 NEXT.JS APP ROUTER
│   ├── api/                      # Backend HTTP endpoints (delegates to backend services)
│   │   ├── admin/                # Settings and studio information APIs
│   │   ├── auth/                 # Login, logout, session, password reset
│   │   ├── availability/         # Slot availability query by date
│   │   ├── bookings/             # Booking submission and management
│   │   ├── media/                # Portfolio assets CRUD
│   │   ├── packages/             # Photography package catalog CRUD
│   │   ├── reviews/              # Client reviews
│   │   └── upload/               # Signed and direct media uploads
│   ├── admin/                    # Admin Dashboard (Media, Bookings, Packages, Settings)
│   ├── book/                     # 4-Step Booking Wizard (Auto-shifts to Date/Time on select)
│   ├── layout.tsx                # Global HTML shell, fonts & providers
│   └── page.tsx                  # Public Landing Page (Hero, Gallery, Reviews, Contact)
│
├── public/                       # Static public assets (images, icons)
├── proxy.ts                      # Root Next.js proxy / middleware handler
├── package.json                  # Scripts & dependencies
├── prisma.config.ts              # Prisma CLI configuration pointing to database/prisma
└── tsconfig.json                 # TypeScript path aliases (@/frontend, @/backend, @/database)
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create or verify `.env` in the project root:
```env
# Database (MySQL)
DATABASE_URL="mysql://root:password@localhost:3306/studio_ermi"

# Studio Information
NEXT_PUBLIC_SITE_NAME="ERMI PHOTOGRAPHY"
NEXT_PUBLIC_PHONE="+251 937 418 461"
NEXT_PUBLIC_EMAIL="e.photogrphy672@gmail.com"
NEXT_PUBLIC_TELEGRAM="Ermyas_03"

# Cloudinary (Optional for signed uploads)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"

# Session Security
SESSION_SECRET="your_64_char_random_hex_secret"
```

### 3. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🛠️ Database Management

The project is pre-configured for **MySQL** with a zero-downtime JSON fallback engine:

- **Push Schema to MySQL**:
  ```bash
  npx prisma db push
  ```
- **Apply Migrations**:
  ```bash
  npm run db:migrate
  ```
- **Seed Initial Data**:
  ```bash
  npm run db:seed
  ```
- **Open Prisma Studio GUI**:
  ```bash
  npm run db:studio
  ```

---

## 🏷️ Path Aliases in TypeScript

You can cleanly import from any tier using the configured path aliases:

```ts
// Frontend Tier
import { Navbar, Footer, LanguageSwitcher } from "@/frontend";
import { useLanguage } from "@/frontend/components/providers/LanguageContext";

// Backend Tier
import { getBookings, createBooking, verifyAdminSession } from "@/backend";
import { validateFullName } from "@/backend/middleware/validation";

// Database Tier
import { prisma, isDatabaseAvailable } from "@/database";
import type { BookingItem, PackageItem, StudioConfig } from "@/database/types";
```
