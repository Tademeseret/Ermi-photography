# ERMI PHOTOGRAPHY — Setup & Deployment Guide

This guide walks you through setting up, configuring, and deploying ERMI PHOTOGRAPHY.

---

## 1. Project Folder Structure

```
ERMI PHOTOGRAPHY/
├── frontend/                     # UI components, layout, context providers, locales
├── backend/                      # Services, middleware, authentication, rate-limiting
├── database/                     # Prisma schema, migrations, seed, JSON data stores
├── app/                          # Next.js App Router (pages & API route handlers)
├── public/                       # Static public assets
├── proxy.ts                      # Route security & proxy handler
├── .env                          # Environment variables (credentials)
├── package.json                  # Scripts & project dependencies
└── tsconfig.json                 # TypeScript path aliases (@/frontend, @/backend, @/database)
```

---

## 2. Prerequisites & Quickstart

- **Node.js**: v18.17+ or v20+ recommended
- **Database**: MySQL 8.0+ or compatible cloud service (PlanetScale, Railway, Aiven, Supabase)
- **Optional**: Free Cloudinary account for media hosting and signed uploads

```bash
# 1. Install dependencies
npm install

# 2. Push schema to database
npx prisma db push

# 3. Seed default admin credentials & sample packages
npm run db:seed

# 4. Start development server
npm run dev
```

---

## 3. Environment Variables (`.env`)

Configure the following environment variables in `.env`:

```bash
# Database Connection (MySQL)
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/studio_ermi"

# Studio Information & Branding
NEXT_PUBLIC_SITE_NAME="ERMI PHOTOGRAPHY"
NEXT_PUBLIC_PHONE="+251 937 418 461"
NEXT_PUBLIC_EMAIL="e.photogrphy672@gmail.com"
NEXT_PUBLIC_TELEGRAM="Ermyas_03"
NEXT_PUBLIC_TIKTOK="https://www.tiktok.com/@ermi_03"
NEXT_PUBLIC_INSTAGRAM="https://www.instagram.com/ermi_photography_et2"
NEXT_PUBLIC_FACEBOOK="https://www.facebook.com/profile.php?id=100068259167200"

# Cloudinary Storage (Optional for photo/video uploads)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="123456789012345"
CLOUDINARY_API_SECRET="your_secret"

# Cryptographic Session & Auth Security
SESSION_SECRET="your_64_char_random_hex_secret"
```

---

## 4. Cloudinary Setup (Optional)

1. Create a free account at [cloudinary.com](https://cloudinary.com) and copy your **Cloud name**, **API Key**, and **API Secret**.
2. For admin uploads, signed uploads are handled by the backend (`backend/services/cloudinary.service.ts`).
3. Images from Cloudinary are configured in [next.config.ts](file:///d:/Ermi%20Photography/next.config.ts) using `remotePatterns`.

---

## 5. Production Build

To test and build the production bundle:

```bash
npm run build
npm run start
```
