/**
 * Telegram Notification & Deep-Linking Utility for ERMI PHOTOGRAPHY
 * Handles bilingual (Amharic & English) messaging for:
 * - Booking submission (Confirmation)
 * - Booking approval (Advance payment request via Telebirr & CBE)
 * - Booking rejection (Reason explanation, e.g. schedule clash, and rescheduling links)
 */

import { DEFAULT_STUDIO_CONFIG, StudioConfig } from "@/database/types";

export interface BookingTelegramData {
  id: string;
  clientName: string;
  phone: string;
  email?: string;
  telegramUsername?: string;
  packageName?: string;
  eventDate: string;
  timeSlot: string;
  language?: "en" | "am" | "dual";
  location?: string;
  notes?: string;
}

/**
 * Resolves studio config dynamically with fallback to default config
 */
export function resolveStudioInfo(customConfig?: Partial<StudioConfig> | null) {
  const merged = customConfig ? { ...DEFAULT_STUDIO_CONFIG, ...customConfig } : DEFAULT_STUDIO_CONFIG;
  const cleanTg = cleanTelegramUsername(merged.telegramUsername || DEFAULT_STUDIO_CONFIG.telegramUsername);
  return {
    name: merged.siteName || DEFAULT_STUDIO_CONFIG.siteName,
    phone: merged.phone || DEFAULT_STUDIO_CONFIG.phone,
    rawPhone: (merged.phone || DEFAULT_STUDIO_CONFIG.phone).replace(/[^\d+]/g, ""),
    telegramHandle: cleanTg,
    cbeAccount: merged.cbeAccount || DEFAULT_STUDIO_CONFIG.cbeAccount,
    cbeName: merged.cbeName || DEFAULT_STUDIO_CONFIG.cbeName,
    telebirrAccount: merged.telebirrNumber || DEFAULT_STUDIO_CONFIG.telebirrNumber,
    telebirrName: merged.telebirrName || DEFAULT_STUDIO_CONFIG.telebirrName,
    boaAccount: merged.boaAccount || DEFAULT_STUDIO_CONFIG.boaAccount,
    boaName: merged.boaName || DEFAULT_STUDIO_CONFIG.boaName,
    amharaAccount: merged.amharaAccount || DEFAULT_STUDIO_CONFIG.amharaAccount,
    amharaName: merged.amharaName || DEFAULT_STUDIO_CONFIG.amharaName,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  };
}

export const STUDIO_INFO = resolveStudioInfo();

/**
 * Clean a Telegram username (removes @, https://t.me/, spaces)
 */
export function cleanTelegramUsername(username?: string): string {
  if (!username) return "";
  let clean = username.trim();
  clean = clean.replace(/^https?:\/\/t\.me\//i, "");
  clean = clean.replace(/^@+/, "");
  clean = clean.replace(/\/+$/, "");
  return clean.trim();
}

/**
 * Generates direct Telegram URL to message a user with prefilled text
 */
export function getTelegramDirectUrl(targetUsername: string, message: string): string {
  const clean = cleanTelegramUsername(targetUsername);
  if (!clean) return "";
  return `https://t.me/${clean}?text=${encodeURIComponent(message)}`;
}

/**
 * Generates direct link to message the studio
 */
export function getStudioTelegramUrl(message: string, customConfig?: Partial<StudioConfig> | null): string {
  const info = resolveStudioInfo(customConfig);
  return `https://t.me/${info.telegramHandle}?text=${encodeURIComponent(message)}`;
}

/**
 * Message 1: Booking Received (Auto-message or on client confirmation)
 */
export function getBookingReceivedMessage(
  booking: BookingTelegramData,
  customConfig?: Partial<StudioConfig> | null
): string {
  const info = resolveStudioInfo(customConfig);
  const lang = booking.language || "dual";
  const userTagDual = booking.telegramUsername ? `@${cleanTelegramUsername(booking.telegramUsername)}` : "ያልተገለጸ / Not provided";
  const userTagAm = booking.telegramUsername ? `@${cleanTelegramUsername(booking.telegramUsername)}` : "ያልተገለጸ";
  const userTagEn = booking.telegramUsername ? `@${cleanTelegramUsername(booking.telegramUsername)}` : "Not provided";

  if (lang === "dual") {
    return (
`📸 ${info.name} - የቦታ ማስያዣ ማረጋገጫ / Booking Request Received

ሰላም ${booking.clientName}፣ የቦታ ማስያዣ ጥያቄዎ በተሳካ ሁኔታ ደርሶናል!
Hello ${booking.clientName}, thank you for choosing ${info.name}! We have received your booking request.

📋 የቦታ ማስያዣ መረጃ / Booking Summary:
• መለያ ቁጥር / Ref ID: #${booking.id}
• ፓኬጅ / Package: ${booking.packageName || "ስቱዲዮ ፎቶ / Studio Package"}
• ቀን / Date: ${booking.eventDate}
• ሰዓት / Time Slot: ${booking.timeSlot}
• ስልክ / Phone: ${booking.phone}
• ቴሌግራም / Telegram: ${userTagDual}

⏳ ቀጣይ እርምጃ / Next Steps:
ጥያቄዎ በአስተዳዳሪው እየተገመገመ ነው። ልክ እንደተፈቀደ (Approved) የቅድመ ክፍያ ዝርዝር መረጃ በቴሌግራም ይደርስዎታል።
Our team is reviewing schedule availability. Once approved, you will receive payment details to lock in your date.

ጥያቄ ካለዎት በቀጥታ ያነጋግሩን / Need assistance? Contact us:
👉 @${info.telegramHandle}
📞 ${info.phone}`
    );
  }

  if (lang === "am") {
    return (
`📸 ${info.name} - የቦታ ማስያዣ ማረጋገጫ

ሰላም ${booking.clientName}፣ የቦታ ማስያዣ ጥያቄዎ በተሳካ ሁኔታ ደርሶናል!

📋 የቦታ ማስያዣ መረጃ:
• መለያ ቁጥር (ID): #${booking.id}
• ፓኬጅ: ${booking.packageName || "ስቱዲዮ ፎቶ"}
• ቀን: ${booking.eventDate}
• ሰዓት: ${booking.timeSlot}
• ስልክ: ${booking.phone}
• ቴሌግራም: ${userTagAm}

⏳ ቀጣይ እርምጃ:
ጥያቄዎ በአስተዳዳሪው እየተገመገመ ነው። ልክ እንደተፈቀደ (Approved) የቅድመ ክፍያ ማረጋገጫ እና ዝርዝር መረጃ በቴሌግራም ይደርስዎታል።

ጥያቄ ካለዎት በቀጥታ ያነጋግሩን:
👉 @${info.telegramHandle}
📞 ${info.phone}`
    );
  }

  return (
`📸 ${info.name} - Booking Request Received

Hello ${booking.clientName}, thank you for choosing ${info.name}! We have received your booking request.

📋 Booking Summary:
• Reference ID: #${booking.id}
• Package: ${booking.packageName || "Studio Package"}
• Date: ${booking.eventDate}
• Time Slot: ${booking.timeSlot}
• Phone: ${booking.phone}
• Telegram: ${userTagEn}

⏳ Next Steps:
Our team is reviewing schedule availability. Once approved, you will receive payment details to lock in your date.

Need assistance? Contact us directly:
👉 @${info.telegramHandle}
📞 ${info.phone}`
  );
}

/**
 * Message 2: Booking APPROVED (Invite advance payment via Telebirr / CBE / BOA / Amhara Bank)
 * Supports dual bilingual format (Amharic & English together)
 */
export function getBookingApprovedMessage(
  booking: BookingTelegramData,
  customConfig?: Partial<StudioConfig> | null
): string {
  const info = resolveStudioInfo(customConfig);
  const lang = booking.language || "dual";

  if (lang === "dual") {
    return (
`🎉 እንኳን ደስ አዎት! የቦታ ማስያዣዎ ተፈቅዷል (Approved)
🎉 Congratulations! Your Booking is Approved

ውድ ${booking.clientName}፣ ለ${info.name} ያቀረቡት የቦታ ማስያዣ ጥያቄ በአስተዳዳሪው ተረጋግጧል!
Dear ${booking.clientName}, your photography session request with ${info.name} has been approved!

📋 የቦታ ማስያዣ ዝርዝር / Booking Summary:
• መለያ ቁጥር / Ref ID: #${booking.id}
• ፓኬጅ / Package: ${booking.packageName || "ስቱዲዮ ፎቶ / Studio Package"}
• ቀን / Date: ${booking.eventDate}
• ሰዓት / Time Slot: ${booking.timeSlot}

💳 ቀጣይ እርምጃ - የቅድመ ክፍያ / Advance Deposit:
ቀኑን እና ሰዓቱን ሙሉ በሙሉ ለርስዎ ለማስያዝ እባክዎ ከሚከተሉት በአንዱ የቅድመ ክፍያ ይፈጽሙ:
To officially reserve and lock your slot, please complete the advance deposit using any of our accounts:

1️⃣ ቴሌብር (Telebirr):
• ቁጥር / Number: ${info.telebirrAccount}
• ስም / Account Name: ${info.telebirrName}

2️⃣ የኢትዮጵያ ንግድ ባንክ (CBE):
• ሂሳብ ቁጥር / Account No: ${info.cbeAccount}
• ስም / Account Name: ${info.cbeName}

3️⃣ አቢሲኒያ ባንክ (Bank of Abyssinia):
• ሂሳብ ቁጥር / Account No: ${info.boaAccount}
• ስም / Account Name: ${info.boaName}

4️⃣ አማራ ባንክ (Amhara Bank):
• ሂሳብ ቁጥር / Account No: ${info.amharaAccount}
• ስም / Account Name: ${info.amharaName}

📲 ክፍያ ከፈጸሙ በኋላ / After Payment:
እባክዎ የክፍያውን ደረሰኝ (Screenshot ወይም SMS) ወደ ቴሌግራማችን @${info.telegramHandle} ይላኩልን።
Please share your transaction screenshot or SMS confirmation to our Telegram: @${info.telegramHandle}.

እናመሰግናለን! በጉጉት እንጠብቅዎታለን።
Thank you for choosing ${info.name}! We look forward to seeing you.
📞 ${info.phone}`
    );
  }

  if (lang === "am") {
    return (
`🎉 እንኳን ደስ አዎት! የቦታ ማስያዣዎ ተፈቅዷል (Approved)

ውድ ${booking.clientName}፣ ለ${info.name} ያቀረቡት የቦታ ማስያዣ ጥያቄ በአስተዳዳሪው ተረጋግጧል!

📋 የቦታ ማስያዣ ዝርዝር:
• መለያ ቁጥር: #${booking.id}
• ፓኬጅ: ${booking.packageName || "ስቱዲዮ ፎቶ"}
• ቀን: ${booking.eventDate}
• ሰዓት: ${booking.timeSlot}

💳 ቀጣይ እርምጃ - የቅድመ ክፍያ (Advance Payment):
ቀኑን እና ሰዓቱን ሙሉ በሙሉ ለርስዎ ለማስያዝ እባክዎ ከሚከተሉት በአንዱ የቅድመ ክፍያ ይፈጽሙ:

1️⃣ ቴሌብር (Telebirr):
• ስልክ: ${info.telebirrAccount}
• ስም: ${info.telebirrName}

2️⃣ የኢትዮጵያ ንግድ ባንክ (CBE):
• ሂሳብ ቁጥር: ${info.cbeAccount}
• ስም: ${info.cbeName}

3️⃣ አቢሲኒያ ባንክ (Bank of Abyssinia):
• ሂሳብ ቁጥር: ${info.boaAccount}
• ስም: ${info.boaName}

4️⃣ አማራ ባንክ (Amhara Bank):
• ሂሳብ ቁጥር: ${info.amharaAccount}
• ስም: ${info.amharaName}

📲 ክፍያ ከፈጸሙ በኋላ:
እባክዎ የክፍያውን ደረሰኝ (Screenshot ወይም የኤስኤምኤስ መልእክት) ወደ ቴሌግራማችን @${info.telegramHandle} ይላኩልን።

እናመሰግናለን! በጉጉት እንጠብቅዎታለን።
📞 ${info.phone}`
    );
  }

  return (
`🎉 Congratulations! Your Booking is Approved

Dear ${booking.clientName}, your photography session request with ${info.name} has been approved!

📋 Booking Summary:
• Reference ID: #${booking.id}
• Package: ${booking.packageName || "Studio Package"}
• Date: ${booking.eventDate}
• Time Slot: ${booking.timeSlot}

💳 Next Step - Advance Payment (Deposit):
To officially reserve and lock your slot, please complete the advance deposit using any of our accounts:

1️⃣ Telebirr:
• Number: ${info.telebirrAccount}
• Account Name: ${info.telebirrName}

2️⃣ Commercial Bank of Ethiopia (CBE):
• Account No: ${info.cbeAccount}
• Account Name: ${info.cbeName}

3️⃣ Bank of Abyssinia (BOA):
• Account No: ${info.boaAccount}
• Account Name: ${info.boaName}

4️⃣ Amhara Bank:
• Account No: ${info.amharaAccount}
• Account Name: ${info.amharaName}

📲 After Payment:
Please share your transaction screenshot or SMS confirmation to our Telegram: @${info.telegramHandle}.

Thank you for choosing ${info.name}! We look forward to seeing you.
📞 ${info.phone}`
  );
}

export type RejectionReasonType =
  | "SCHEDULE_CLASH"
  | "FULLY_BOOKED"
  | "OUTSIDE_HOURS"
  | "CUSTOM";

export const REJECTION_REASONS = [
  {
    key: "SCHEDULE_CLASH",
    labelAm: "የቀንና የሰዓት መደራረብ (ተይዟል)",
    labelEn: "Schedule clash / Slot already booked",
    descAm: "የመረጡት ቀንና ሰዓት አስቀድሞ በሌላ ደንበኛ ተይዟል (መደራረብ አለ)",
    descEn: "The requested time slot has already been booked by another client.",
  },
  {
    key: "FULLY_BOOKED",
    labelAm: "በዚህ ቀን ሙሉ በሙሉ ተይዟል",
    labelEn: "Studio fully booked on this date",
    descAm: "በመረጡት ቀን የስቱዲዮው ሁሉም ሰዓቶች ተይዘዋል",
    descEn: "All available slots for this date are completely booked.",
  },
  {
    key: "OUTSIDE_HOURS",
    labelAm: "ከአገልግሎት ሰዓት ወይም ክልል ውጪ",
    labelEn: "Outside operating hours or coverage",
    descAm: "የተጠየቀው ሰዓት ወይም ቦታ ከመደበኛ የስራ መርሃ-ግብር ውጪ ነው",
    descEn: "The requested time or location is outside standard operating hours.",
  },
  {
    key: "CUSTOM",
    labelAm: "ሌላ የተለየ ምክንያት",
    labelEn: "Custom specific reason",
    descAm: "ልዩ ማብራሪያ",
    descEn: "Custom explanation provided by studio admin.",
  },
];

/**
 * Message 3: Booking REJECTED (With tailored reason explanation and proper action steps)
 * Supports dual bilingual format (Amharic & English together)
 */
export function getBookingRejectedMessage(
  booking: BookingTelegramData,
  reasonOption: RejectionReasonType | string,
  customNote?: string,
  customConfig?: Partial<StudioConfig> | null
): string {
  const info = resolveStudioInfo(customConfig);
  const lang = booking.language || "dual";
  const rescheduleUrl = `${info.siteUrl}/book?date=${booking.eventDate}&pkg=${
    booking.packageName ? encodeURIComponent(booking.packageName) : ""
  }`;

  const cleanNote = customNote?.trim();

  if (lang === "dual") {
    if (reasonOption === "FULLY_BOOKED") {
      return (
`⚠️ የቦታ ማስያዣ ማስታወቂያ / Booking Status Notice

ውድ ${booking.clientName}፣ ለ${info.name} ላቀረቡት የቦታ ማስያዣ ጥያቄ እናመሰግናለን።
ሆኖም በመረጡት ቀን (${booking.eventDate}) የስቱዲዮው ሁሉም ሰዓቶች አስቀድመው ሙሉ በሙሉ ስለተያዙ ጥያቄዎን በዚህ ቀን ማስተናገድ አልቻልንም።

Dear ${booking.clientName}, thank you for your booking request with ${info.name}.
Unfortunately, all slots for your requested date (${booking.eventDate}) are completely booked, so we cannot accommodate this date.

📌 ምክንያት / Reason: በዚህ ቀን ሙሉ በሙሉ ተይዟል (Studio Fully Booked)
${cleanNote ? `📝 ተጨማሪ ማብራሪያ / Note: ${cleanNote}\n` : ""}
🔄 በሌላ ክፍት ቀን ቀጠሮ ለመያዝ / Choose Another Date:
ከታች ያለውን ሊንክ በመጫን በሌላ ክፍት ቀን አዲስ ቀጠሮ በቀላሉ መምረጥ ይችላሉ / Please click the link below to select an alternative available date:
👉 ${rescheduleUrl}

💬 ወይም በቀጥታ በቴሌግራም ያነጋግሩን / Or message us directly on Telegram:
👉 @${info.telegramHandle}
📞 ${info.phone}

ይቅርታ እየጠየቅን በሌላ ቀን ለማስተናገድ በደስታ እንጠብቅዎታለን!
We apologize for the inconvenience and look forward to capturing your moments!`
      );
    }

    if (reasonOption === "OUTSIDE_HOURS") {
      return (
`⚠️ የቦታ ማስያዣ ማስታወቂያ / Booking Status Notice

ውድ ${booking.clientName}፣ ለ${info.name} ላቀረቡት የቦታ ማስያዣ ጥያቄ እናመሰግናለን።
ሆኖም የጠየቁት ሰዓት ወይም የስራ ቦታ (${booking.eventDate} @ ${booking.timeSlot}${booking.location ? ` - ${booking.location}` : ""}) ከመደበኛ የስቱዲዮው የስራ ሰዓት ወይም የአገልግሎት ክልል ውጪ በመሆኑ ጥያቄዎን ማስተናገድ አልተቻለም።

Dear ${booking.clientName}, thank you for your booking request with ${info.name}.
Unfortunately, your requested time or location (${booking.eventDate} @ ${booking.timeSlot}${booking.location ? ` - ${booking.location}` : ""}) is outside our standard studio operating hours or coverage area.

📌 ምክንያት / Reason: ከአገልግሎት ሰዓት ወይም ክልል ውጪ (Outside Operating Hours/Area)
${cleanNote ? `📝 ተጨማሪ ማብራሪያ / Note: ${cleanNote}\n` : ""}
💬 ማስተካከያ ለማድረግ / To Coordinate & Adjust Details:
የስራ ሰዓቱን ወይም ቦታውን ለማስተካከል እባክዎ በቀጥታ ያነጋግሩን / Please contact us directly on Telegram or phone:
👉 @${info.telegramHandle}
📞 ${info.phone}

🔄 በስቱዲዮው መደበኛ ሰዓት አዲስ ቦታ ለማስያዝ / Or book a regular studio session online:
👉 ${rescheduleUrl}

ይቅርታ እየጠየቅን ለማስተናገድ ዝግጁ ነን!
Thank you for your understanding!`
      );
    }

    if (reasonOption === "CUSTOM") {
      return (
`⚠️ የቦታ ማስያዣ ማስታወቂያ / Booking Status Notice

ውድ ${booking.clientName}፣ ለ${info.name} ላቀረቡት የቦታ ማስያዣ ጥያቄ እናመሰግናለን።
ሆኖም ጥያቄዎ (${booking.eventDate} @ ${booking.timeSlot}) በሚከተለው ምክንያት ሊፈቀድ አልቻለም:

Dear ${booking.clientName}, thank you for your booking request with ${info.name}.
Unfortunately, your booking for ${booking.eventDate} @ ${booking.timeSlot} could not be confirmed:

📌 ምክንያት / Reason:
${cleanNote ? cleanNote : "ከስቱዲዮው አሰራርና መርሃ-ግብር ጋር በተያያዘ በልዩ ሁኔታ ማስተናገድ ስላልተቻለ (Special studio operational considerations)."}

💬 ለተጨማሪ መረጃ ወይም አማራጮችን ለመነጋገር / Contact Studio:
👉 @${info.telegramHandle}
📞 ${info.phone}

🔄 በሌላ ቀን አዲስ ቦታ ማስያዝ ከፈለጉ / Or choose an alternative session:
👉 ${rescheduleUrl}

ይቅርታ እየጠየቅን መልካም ጊዜ እንመኛለን!
Thank you for your understanding!`
      );
    }

    // Default Dual: SCHEDULE_CLASH
    return (
`⚠️ የቦታ ማስያዣ ማስታወቂያ / Booking Status Notice

ውድ ${booking.clientName}፣ ለ${info.name} ላቀረቡት የቦታ ማስያዣ ጥያቄ እናመሰግናለን።
ሆኖም የመረጡት ቀንና ሰዓት (${booking.eventDate} @ ${booking.timeSlot}) አስቀድሞ በሌላ ደንበኛ ስለተያዘ (የቀንና የሰዓት መደራረብ ስላለ) ጥያቄዎን በዚህ ሰዓት ማስተናገድ አልቻልንም።

Dear ${booking.clientName}, thank you for your booking request with ${info.name}.
Unfortunately, your requested slot on ${booking.eventDate} at ${booking.timeSlot} has already been reserved by another client (schedule conflict).

📌 ምክንያት / Reason: የቀንና የሰዓት መደራረብ (Schedule Conflict / Slot Already Booked)
${cleanNote ? `📝 ተጨማሪ ማብራሪያ / Note: ${cleanNote}\n` : ""}
🔄 ቀንና ሰዓትዎን ለማስተካከል / To Reschedule Your Session:
ከታች ያለውን ሊንክ በመጫን ሌላ ክፍት ቀን ወይም ሰዓት በቀላሉ መምረጥ ይችላሉ / Click the link below to select an alternative available time slot:
👉 ${rescheduleUrl}

💬 ወይም በቀጥታ በቴሌግራም ያነጋግሩን / Or message us directly on Telegram:
👉 @${info.telegramHandle}
📞 ${info.phone}

ይቅርታ እየጠየቅን በሌላ ቀን ለማስተናገድ በጉጉት እንጠብቅዎታለን!
We apologize for the inconvenience and look forward to capturing your special moments!`
    );
  }

  if (lang === "am") {
    if (reasonOption === "FULLY_BOOKED") {
      return (
`⚠️ የቦታ ማስያዣ ማስታወቂያ (Booking Update)

ውድ ${booking.clientName}፣ ለ${info.name} ላቀረቡት የቦታ ማስያዣ ጥያቄ እናመሰግናለን።
ሆኖም በመረጡት ቀን (${booking.eventDate}) የስቱዲዮው ሁሉም ሰዓቶች አስቀድመው ሙሉ በሙሉ ስለተያዙ ጥያቄዎን በዚህ ቀን ማስተናገድ አልቻልንም።

📌 ምክንያት: በዚህ ቀን ሙሉ በሙሉ ተይዟል (Studio Fully Booked)
${cleanNote ? `📝 ተጨማሪ ማብራሪያ: ${cleanNote}\n` : ""}
🔄 በሌላ ክፍት ቀን ቀጠሮ ለመያዝ (Choose Another Date):
ከታች ያለውን ሊንክ በመጫን በሌላ ክፍት ቀን አዲስ ቀጠሮ በቀላሉ መምረጥ ይችላሉ:
👉 ${rescheduleUrl}

ወይም በቀጥታ በቴሌግራም @${info.telegramHandle} መልእክት በመላክ አብረን አመቺ ቀን መምረጥ እንችላለን።

ይቅርታ እየጠየቅን በሌላ ቀን ለማስተናገድ በደስታ እንጠብቅዎታለን!
📞 ${info.phone}`
      );
    }

    if (reasonOption === "OUTSIDE_HOURS") {
      return (
`⚠️ የቦታ ማስያዣ ማስታወቂያ (Booking Update)

ውድ ${booking.clientName}፣ ለ${info.name} ላቀረቡት የቦታ ማስያዣ ጥያቄ እናመሰግናለን።
ሆኖም የጠየቁት ሰዓት ወይም የስራ ቦታ (${booking.eventDate} @ ${booking.timeSlot}${booking.location ? ` - ${booking.location}` : ""}) ከመደበኛ የስቱዲዮው የስራ ሰዓት ወይም የአገልግሎት ክልል ውጪ በመሆኑ ጥያቄዎን ማስተናገድ አልተቻለም።

📌 ምክንያት: ከአገልግሎት ሰዓት ወይም ክልል ውጪ (Outside Operating Hours/Area)
${cleanNote ? `📝 ተጨማሪ ማብራሪያ: ${cleanNote}\n` : ""}
💬 ማስተካከያ ለማድረግ (Contact Studio):
የስራ ሰዓቱን ወይም ቦታውን ለማስተካከል እና አማራጮችን ለመነጋገር እባክዎ በቀጥታ ያነጋግሩን:
👉 @${info.telegramHandle}
📞 ${info.phone}

ወይም በስቱዲዮው መደበኛ ሰዓት አዲስ ቦታ ለማስያዝ:
👉 ${rescheduleUrl}

ይቅርታ እየጠየቅን ለማስተናገድ ዝግጁ ነን!`
      );
    }

    if (reasonOption === "CUSTOM") {
      return (
`⚠️ የቦታ ማስያዣ ማስታወቂያ (Booking Update)

ውድ ${booking.clientName}፣ ለ${info.name} ላቀረቡት የቦታ ማስያዣ ጥያቄ እናመሰግናለን።
ሆኖም ጥያቄዎ (${booking.eventDate} @ ${booking.timeSlot}) በሚከተለው ምክንያት ሊፈቀድ አልቻለም:

📌 ምክንያት:
${cleanNote ? cleanNote : "ከስቱዲዮው አሰራርና መርሃ-ግብር ጋር በተያያዘ በልዩ ሁኔታ ማስተናገድ ስላልተቻለ።"}

💬 ለተጨማሪ መረጃ ወይም አማራጮችን ለመነጋገር:
እባክዎ በቀጥታ በቴሌግራማችን መልእክት ይላኩልን ወይም በስልክ ይደውሉልን:
👉 @${info.telegramHandle}
📞 ${info.phone}

በሌላ ቀን አዲስ ቦታ ማስያዝ ከፈለጉ:
👉 ${rescheduleUrl}

ይቅርታ እየጠየቅን መልካም ጊዜ እንመኛለን!`
      );
    }

    // Default Amharic: SCHEDULE_CLASH
    return (
`⚠️ የቦታ ማስያዣ ማስታወቂያ (Booking Update)

ውድ ${booking.clientName}፣ ለ${info.name} ላቀረቡት የቦታ ማስያዣ ጥያቄ እናመሰግናለን።
ሆኖም የመረጡት ቀንና ሰዓት (${booking.eventDate} @ ${booking.timeSlot}) አስቀድሞ በሌላ ደንበኛ ስለተያዘ (የቀንና የሰዓት መደራረብ ስላለ) ጥያቄዎን በዚህ ሰዓት ማስተናገድ አልቻልንም።

📌 ምክንያት: የቀንና የሰዓት መደራረብ (Slot Already Booked)
${cleanNote ? `📝 ተጨማሪ ማብራሪያ: ${cleanNote}\n` : ""}
🔄 ቀንና ሰዓትዎን ለማስተካከል (Reschedule):
ከታች ያለውን ሊንክ በመጫን ሌላ ክፍት ቀን ወይም ሰዓት በቀላሉ መምረጥ ይችላሉ:
👉 ${rescheduleUrl}

ወይም በቀጥታ በቴሌግራም @${info.telegramHandle} መልእክት በመላክ አብረን አመቺ ሰዓት ማዘጋጀት እንችላለን።

ይቅርታ እየጠየቅን በሌላ ቀን ለማስተናገድ በጉጉት እንጠብቅዎታለን!
📞 ${info.phone}`
    );
  }

  // English versions
  if (reasonOption === "FULLY_BOOKED") {
    return (
`⚠️ Booking Status Notice

Dear ${booking.clientName}, thank you for your booking request with ${info.name}.
Unfortunately, all slots for your requested date (${booking.eventDate}) are completely booked, so we cannot accommodate this date.

📌 Reason: Studio Fully Booked on this Date
${cleanNote ? `📝 Note: ${cleanNote}\n` : ""}
🔄 Choose Another Date:
Please click the link below to select an alternative available date:
👉 ${rescheduleUrl}

Or message us directly on Telegram @${info.telegramHandle} so we can arrange a convenient date.

We apologize for the inconvenience and look forward to capturing your moments!
📞 ${info.phone}`
    );
  }

  if (reasonOption === "OUTSIDE_HOURS") {
    return (
`⚠️ Booking Status Notice

Dear ${booking.clientName}, thank you for your booking request with ${info.name}.
Unfortunately, your requested time or location (${booking.eventDate} @ ${booking.timeSlot}${booking.location ? ` - ${booking.location}` : ""}) is outside our standard studio operating hours or service coverage area.

📌 Reason: Outside Operating Hours or Coverage Area
${cleanNote ? `📝 Note: ${cleanNote}\n` : ""}
💬 To Adjust Details:
Please contact us directly on Telegram or phone to coordinate an adjusted time or location:
👉 @${info.telegramHandle}
📞 ${info.phone}

Or book a regular studio session slot online:
👉 ${rescheduleUrl}

Thank you for your understanding!`
    );
  }

  if (reasonOption === "CUSTOM") {
    return (
`⚠️ Booking Status Notice

Dear ${booking.clientName}, thank you for your booking request with ${info.name}.
Unfortunately, your booking for ${booking.eventDate} @ ${booking.timeSlot} could not be confirmed due to:

📌 Reason:
${cleanNote ? cleanNote : "Special studio operational considerations."}

💬 Contact Studio:
Please feel free to reach out directly on Telegram or phone for more information or alternative arrangements:
👉 @${info.telegramHandle}
📞 ${info.phone}

Or choose an alternative session:
👉 ${rescheduleUrl}

Thank you for your understanding!`
    );
  }

  // Default English: SCHEDULE_CLASH
  return (
`⚠️ Booking Status Notice

Dear ${booking.clientName}, thank you for your booking request with ${info.name}.
Unfortunately, your requested slot on ${booking.eventDate} at ${booking.timeSlot} has already been reserved by another client (schedule conflict).

📌 Reason: Schedule Conflict / Slot Already Booked
${cleanNote ? `📝 Note: ${cleanNote}\n` : ""}
🔄 To Reschedule Your Session:
Please click the link below to select an alternative available time slot:
👉 ${rescheduleUrl}

Or message us directly on Telegram @${info.telegramHandle} so we can arrange a convenient slot together.

We apologize for the inconvenience and look forward to capturing your special moments!
📞 ${info.phone}`
  );
}

/**
 * Optional server-side push notification via Telegram Bot API
 * If TELEGRAM_BOT_TOKEN and TELEGRAM_ADMIN_CHAT_ID are provided in environment
 */
export async function sendTelegramBotMessage(text: string, chatId?: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const targetChatId = chatId || process.env.TELEGRAM_ADMIN_CHAT_ID;

  if (!token || !targetChatId) {
    return false;
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: targetChatId,
        text,
        parse_mode: "HTML",
      }),
    });
    return res.ok;
  } catch (err) {
    console.error("[Telegram Bot API Error]:", err);
    return false;
  }
}

