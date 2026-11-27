/**
 * Validation utilities for ERMI PHOTOGRAPHY
 * Handles form validation for Client Name, Phone, Email, Telegram Username, and Studio Info.
 * Provides bilingual error messages (Amharic & English).
 */

export interface ValidationResult {
  isValid: boolean;
  errorAm?: string;
  errorEn?: string;
}

/**
 * Validates full name:
 * - Must be at least 3 characters
 * - Supports Amharic fidel and English latin alphabets
 * - Rejects pure numbers or symbols
 */
export function validateFullName(name: string): ValidationResult {
  const trimmed = (name || "").trim();
  if (!trimmed) {
    return {
      isValid: false,
      errorAm: "እባክዎ ሙሉ ስምዎን ያስገቡ",
      errorEn: "Full name is required",
    };
  }

  if (trimmed.length < 3) {
    return {
      isValid: false,
      errorAm: "ሙሉ ስም ቢያንስ 3 ፊደላት መሆን አለበት",
      errorEn: "Full name must be at least 3 characters",
    };
  }

  // Must contain letters (Ethiopic or Latin)
  const hasLetters = /[\p{L}\u1200-\u137F]/u.test(trimmed);
  if (!hasLetters) {
    return {
      isValid: false,
      errorAm: "እባክዎ ትክክለኛ ስም ያስገቡ (ፊደላት ብቻ)",
      errorEn: "Please enter a valid name containing letters",
    };
  }

  return { isValid: true };
}

/**
 * Validates phone numbers:
 * - Supports Ethiopian mobile formats:
 *   09xxxxxxxx, 07xxxxxxxx (10 digits)
 *   +2519xxxxxxxx, +2517xxxxxxxx (13 chars)
 *   2519xxxxxxxx, 2517xxxxxxxx (12 digits)
 * - Also supports standard international numbers (9 to 15 digits)
 */
export function validatePhone(phone: string): ValidationResult {
  const trimmed = (phone || "").trim();
  if (!trimmed) {
    return {
      isValid: false,
      errorAm: "እባክዎ ስልክ ቁጥር ያስገቡ",
      errorEn: "Phone number is required",
    };
  }

  // Remove spaces, hyphens, and brackets for evaluation
  const cleaned = trimmed.replace(/[\s\-\(\)]/g, "");

  // Ethiopian mobile format check:
  // Starts with 09, 07, +2519, +2517, 2519, 2517
  const isEthioMobile = /^(?:\+251|251|0)(?:9\d{8}|7\d{8})$/.test(cleaned);

  // General international format: optional + followed by 9 to 15 digits
  const isIntlPhone = /^\+?[0-9]{9,15}$/.test(cleaned);

  if (!isEthioMobile && !isIntlPhone) {
    return {
      isValid: false,
      errorAm: "እባክዎ ትክክለኛ ስልክ ቁጥር ያስገቡ (ለምሳሌ፡ 0911223344 ወይም +251911223344)",
      errorEn: "Please enter a valid phone number (e.g. 0911223344 or +251911223344)",
    };
  }

  return { isValid: true };
}

/**
 * Validates email address format
 */
export function validateEmail(email: string): ValidationResult {
  const trimmed = (email || "").trim();
  if (!trimmed) {
    return {
      isValid: false,
      errorAm: "እባክዎ የኢሜይል አድራሻ ያስገቡ",
      errorEn: "Email address is required",
    };
  }

  // Standard robust email regex
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return {
      isValid: false,
      errorAm: "እባክዎ ትክክለኛ የኢሜይል አድራሻ ያስገቡ (ለምሳሌ፡ name@example.com)",
      errorEn: "Please enter a valid email address (e.g. name@example.com)",
    };
  }

  return { isValid: true };
}

/**
 * Validates Telegram username:
 * - Optional by default: if empty, returns valid
 * - If provided: removes leading @, checks 4-32 chars, only a-z, 0-9, and _
 */
export function validateTelegramUsername(
  username?: string,
  required = false
): ValidationResult {
  const trimmed = (username || "").trim().replace(/^@+/, "");

  if (!trimmed) {
    if (required) {
      return {
        isValid: false,
        errorAm: "እባክዎ የቴሌግራም ዩዘርኔም ያስገቡ",
        errorEn: "Telegram username is required",
      };
    }
    return { isValid: true };
  }

  if (trimmed.length < 4 || trimmed.length > 32) {
    return {
      isValid: false,
      errorAm: "የቴሌግራም ዩዘርኔም ከ4 እስከ 32 ፊደላት መሆን አለበት",
      errorEn: "Telegram username must be between 4 and 32 characters",
    };
  }

  const tgRegex = /^[a-zA-Z0-9_]+$/;
  if (!tgRegex.test(trimmed)) {
    return {
      isValid: false,
      errorAm: "የቴሌግራም ዩዘርኔም ፊደላት (a-z)፣ ቁጥሮች እና (_) ብቻ ሊይዝ ይችላል",
      errorEn: "Telegram username can only contain letters, numbers, and underscore (_)",
    };
  }

  return { isValid: true };
}

/**
 * Validates booking client information step
 */
export function validateBookingDetails(data: {
  clientName: string;
  phone: string;
  email: string;
  telegramUsername?: string;
}): {
  isValid: boolean;
  errors: {
    clientName?: ValidationResult;
    phone?: ValidationResult;
    email?: ValidationResult;
    telegramUsername?: ValidationResult;
  };
} {
  const nameRes = validateFullName(data.clientName);
  const phoneRes = validatePhone(data.phone);
  const emailRes = validateEmail(data.email);
  const tgRes = validateTelegramUsername(data.telegramUsername, false);

  const isValid = nameRes.isValid && phoneRes.isValid && emailRes.isValid && tgRes.isValid;

  return {
    isValid,
    errors: {
      clientName: nameRes.isValid ? undefined : nameRes,
      phone: phoneRes.isValid ? undefined : phoneRes,
      email: emailRes.isValid ? undefined : emailRes,
      telegramUsername: tgRes.isValid ? undefined : tgRes,
    },
  };
}
