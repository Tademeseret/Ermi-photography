export type Category =
  | "WEDDINGS"
  | "BIRTHDAYS"
  | "STUDIO_PORTRAITS"
  | "COMMERCIAL_EVENTS"
  | "VIDEOS"
  | "GRADUATION"
  | "ENGAGEMENT_PREWEDDING"
  | "MATERNITY_BABY"
  | "FAMILY"
  | "TRADITIONAL_CULTURAL"
  | "FASHION_MODEL";

export const STUDIO_CATEGORIES: { id: Category; labelEn: string; labelAm: string }[] = [
  { id: "WEDDINGS", labelEn: "Weddings", labelAm: "ሰርግ" },
  { id: "BIRTHDAYS", labelEn: "Birthdays", labelAm: "ልደት" },
  { id: "STUDIO_PORTRAITS", labelEn: "Studio Portraits", labelAm: "የስቱዲዮ ፎቶ" },
  { id: "GRADUATION", labelEn: "Graduation", labelAm: "ምርቃት" },
  { id: "ENGAGEMENT_PREWEDDING", labelEn: "Engagement & Pre-Wedding", labelAm: "ጥምረት እና መልስ" },
  { id: "MATERNITY_BABY", labelEn: "Maternity & Newborn", labelAm: "እርግዝና እና ጨቅላ ሕፃናት" },
  { id: "FAMILY", labelEn: "Family & Kids", labelAm: "የቤተሰብ እና ልጆች" },
  { id: "COMMERCIAL_EVENTS", labelEn: "Commercial & Events", labelAm: "ንግድ እና ኩነቶች" },
  { id: "TRADITIONAL_CULTURAL", labelEn: "Traditional & Cultural", labelAm: "ባህላዊ እና በዓላት" },
  { id: "FASHION_MODEL", labelEn: "Fashion & Modeling", labelAm: "ፋሽን እና ሞዴሊንግ" },
  { id: "VIDEOS", labelEn: "Videos & Cinema", labelAm: "ቪዲዮ እና ሲኒማ" },
];

export type MediaType = "PHOTO" | "VIDEO";
export type BookingStatus = "PENDING" | "APPROVED" | "REJECTED" | "COMPLETED" | "CANCELLED";

export interface PackageItem {
  id: string;
  title: string;
  titleEn: string;
  titleAm: string;
  description: string;
  descriptionEn: string;
  descriptionAm: string;
  price: number; // in ETB
  durationMin: number;
  image?: string;
  category: Category;
  features: string[];
  featuresEn?: string[];
  featuresAm?: string[];
  active: boolean;
}

export interface MediaItem {
  id: string;
  url: string;
  publicId: string;
  type: MediaType;
  category: Category;
  featured: boolean;
  caption?: string;
  captionEn?: string;
  captionAm?: string;
  width?: number;
  height?: number;
  fit?: "cover" | "contain" | string;
  position?: "top" | "center" | "bottom" | string;
  aspect?: "portrait" | "landscape" | "square" | string;
  images?: string[];
}

export interface BookingItem {
  id: string;
  clientName: string;
  phone: string;
  email: string;
  telegramUsername?: string;
  language?: "en" | "am" | "dual";
  location?: string;
  notes?: string;
  packageId: string;
  packageName?: string;
  eventDate: string; // YYYY-MM-DD
  timeSlot: string;
  status: BookingStatus;
  paymentProofUrl?: string;
  paymentMethod?: string;
  rejectionReason?: string;
  adminNote?: string;
  createdAt: string;
}

export interface ReviewItem {
  id: string;
  clientName: string;
  rating: number;
  comment: string;
  photoUrl?: string;
  approved: boolean;
  createdAt: string;
}

export interface StudioConfig {
  siteName: string;
  phone: string;
  email: string;
  telegramUsername: string;
  addressEn: string;
  addressAm: string;
  workingHoursEn: string;
  workingHoursAm: string;
  telebirrNumber: string;
  telebirrName: string;
  cbeAccount: string;
  cbeName: string;
  boaAccount: string;
  boaName: string;
  amharaAccount: string;
  amharaName: string;
  tiktokUrl?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  youtubeUrl?: string;
}

export const DEFAULT_STUDIO_CONFIG: StudioConfig = {
  siteName: process.env.NEXT_PUBLIC_SITE_NAME || "ERMI PHOTOGRAPHY",
  phone: process.env.NEXT_PUBLIC_PHONE || "+251 937 418 461",
  email: process.env.NEXT_PUBLIC_EMAIL || "e.photogrphy672@gmail.com",
  telegramUsername: process.env.NEXT_PUBLIC_TELEGRAM
    ? process.env.NEXT_PUBLIC_TELEGRAM.replace(/^@/, "")
    : "Ermyas_03",
  addressEn: "Injibara, Amhara, Ethiopia",
  addressAm: "እንጅባራ፣ አማራ፣ ኢትዮጵያ",
  workingHoursEn: "Mon - Sun: 8:00 AM - 7:30 PM",
  workingHoursAm: "ከሰኞ - እሑድ፡ ከጠዋቱ 2:00 - ማታ 1:30",
  telebirrNumber: "+251 937 418 461",
  telebirrName: "ERMIAS / ERMI PHOTOGRAPHY",
  cbeAccount: "1000 1234 5678 9",
  cbeName: "ERMI PHOTOGRAPHY",
  boaAccount: "8877 6655 4433 2",
  boaName: "ERMI PHOTOGRAPHY",
  amharaAccount: "9988 7766 5544 3",
  amharaName: "ERMI PHOTOGRAPHY",
  tiktokUrl: process.env.NEXT_PUBLIC_TIKTOK || "https://www.tiktok.com/@ermi_03",
  instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM || "https://www.instagram.com/ermi_photography_et2",
  facebookUrl: process.env.NEXT_PUBLIC_FACEBOOK || "https://www.facebook.com/profile.php?id=100068259167200",
  youtubeUrl: process.env.NEXT_PUBLIC_YOUTUBE || "https://youtube.com/@ermi_03",
};
