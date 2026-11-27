# Database Tier (ERMI PHOTOGRAPHY)

This directory manages all data persistence, schema definitions, database connectivity, and fallback data storage for ERMI PHOTOGRAPHY.

---

## 📁 Directory Structure

```
database/
├── prisma/
│   ├── schema.prisma              # Prisma ORM schema (configured for MySQL)
│   └── seed.ts                    # Database seeder (Admin credentials & starter packages)
│
├── data/                          # Resilient local JSON data stores (Zero-downtime fallback)
│   ├── admin-config.json          # Admin user credentials & security PIN configuration
│   ├── bookings-store.json        # Client appointments, time slots & payment statuses
│   ├── media-store.json           # Studio portfolio photos, videos & Cloudinary IDs
│   ├── packages-store.json        # Photography & videography package catalog
│   └── studio-config.json         # Contact information, working hours & payment accounts
│
├── client.ts                      # Singleton Prisma Client & TCP connection health checker
├── types.ts                       # Domain types (StudioConfig, PackageItem, BookingItem, Category)
├── index.ts                       # Unified export hub for database client & types
└── README.md
```

---

## ⚡ Dual-Engine Architecture (MySQL + Graceful Fallback)

1. **MySQL with Prisma ORM**:
   - Configured in [database/prisma/schema.prisma](file:///d:/Ermi%20Photography/database/prisma/schema.prisma) with MySQL native types (`@db.Text`, `@db.VarChar`, `@db.Decimal(10, 2)`, `@db.Date`).
   - Active when your MySQL server is running and `DATABASE_URL` is configured in `.env`.

2. **Automatic JSON Fallback Engine**:
   - [database/client.ts](file:///d:/Ermi%20Photography/database/client.ts) performs an instant, non-blocking TCP socket check (`isDatabaseAvailable()`).
   - If MySQL is stopped or unreachable, the system automatically uses the local JSON files in `database/data/` so the application never crashes.

---

## 💡 How to Import & Use

Import database utilities and types using the `@/database` alias:

```ts
// Client & Connectivity
import { prisma, isDatabaseAvailable } from "@/database";

// Domain & Model Types
import type {
  Category,
  PackageItem,
  MediaItem,
  BookingItem,
  ReviewItem,
  StudioConfig,
} from "@/database/types";
```

---

## 🛠️ Database Commands

Run these commands from the project root:

- **Generate Prisma Client**:
  ```bash
  npm run db:generate
  ```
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
