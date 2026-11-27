# Backend Tier (ERMI PHOTOGRAPHY)

This directory contains all backend business logic services, middleware, security utilities, and storage orchestration for ERMI PHOTOGRAPHY.

---

## 📁 Directory Structure

```
backend/
├── services/
│   ├── auth.service.ts            # Admin session tokens, login/logout, Scrypt password hashing
│   ├── cloudinary.service.ts      # Cloudinary signed upload token generation & asset config
│   ├── slots.service.ts           # Daily slot generation (09:00 AM - 06:00 PM) & booking checks
│   ├── store.service.ts           # Data access layer (Prisma MySQL with resilient JSON fallback)
│   ├── studio.service.ts          # Studio configurations (hours, phone, Telebirr, CBE, BOA)
│   └── telegram.service.ts        # Telegram bot notifications & bilingual client deep-links
│
├── middleware/
│   ├── proxy.ts                   # Core proxy handler (OWASP security headers & admin auth guard)
│   ├── rateLimit.ts               # In-memory sliding-window rate limiter (IP-based protection)
│   ├── security.ts                # Cryptographic signing, Scrypt password hashing, Web Crypto HMAC
│   └── validation.ts              # Form validation for Ethiopian & international phones, names & emails
│
├── index.ts                       # Unified export hub for all backend services & middleware
└── README.md
```

---

## 💡 How to Import & Use

Import any backend service or middleware using the `@/backend` alias:

```ts
// Services
import {
  getBookings,
  createBooking,
  getPackages,
  getMediaList,
  verifyAdminSession,
  getStudioConfig,
  getCloudinaryUploadSignature,
} from "@/backend";

// Middleware & Validation
import {
  checkBookingRateLimit,
  validateFullName,
  validatePhone,
  validateEmail,
} from "@/backend";
```

---

## 🛡️ Security Features

- **OWASP Headers**: Enforces `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.
- **Signed Sessions**: Cryptographically signed cookie sessions (`ermi_admin_session`) using Web Crypto HMAC-SHA256.
- **Rate Limiting**: Sliding-window rate limiter restricts abusive booking submissions and brute-force login attempts.
- **Honeypot Protection**: Anti-bot hidden fields silently reject automated spam submissions.
