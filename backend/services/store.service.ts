import { prisma, isDatabaseAvailable } from "@/database/client";
import fs from "fs/promises";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "fs";
import path from "path";

import {
  Category,
  STUDIO_CATEGORIES,
  MediaType,
  BookingStatus,
  PackageItem,
  MediaItem,
  BookingItem,
  ReviewItem,
} from "@/database/types";

export type { Category, MediaType, BookingStatus, PackageItem, MediaItem, BookingItem, ReviewItem };
export { STUDIO_CATEGORIES };

const DATA_DIR = path.join(process.cwd(), "database", "data");
const MEDIA_FILE = path.join(DATA_DIR, "media-store.json");
const PACKAGES_FILE = path.join(DATA_DIR, "packages-store.json");
const BOOKINGS_FILE = path.join(DATA_DIR, "bookings-store.json");

const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "demo";
const cld = (id: string, t = "q_auto,f_auto") =>
  `https://res.cloudinary.com/${CLOUD}/image/upload/${t}/${id}`;

// Default packages
const DEFAULT_PACKAGES: PackageItem[] = [
  {
    id: "pkg-1",
    title: "መሰረታዊ የስቱዲዮ ፎቶ",
    titleEn: "Essential Studio Portrait",
    titleAm: "መሰረታዊ የስቱዲዮ ፎቶ",
    description: "ለማህበራዊ ሚዲያ፣ ለስራ ማመልከቻ (CV) ወይም ለግል ማስታወሻ የሚሆን ጥራት ያለው ፈጣን የስቱዲዮ ፎቶ ቀረፃ።",
    descriptionEn: "High-quality studio headshots and portraits perfect for profile pictures, CV/job applications, or personal memories.",
    descriptionAm: "ለማህበራዊ ሚዲያ፣ ለስራ ማመልከቻ (CV) ወይም ለግል ማስታወሻ የሚሆን ጥራት ያለው ፈጣን የስቱዲዮ ፎቶ ቀረፃ።",
    price: 1500,
    durationMin: 30,
    category: "STUDIO_PORTRAITS",
    features: [
      "8 በከፍተኛ ጥራት ኤዲት የተደረጉ ፎቶዎች (8 Edited Photos)",
      "1 የታተመና የተለበጠ (Laminated) ፎቶ በስጦታ",
      "1 የአልባሳት ለውጥ (1 Outfit change)",
      "ሙሉ ፎቶዎች በቴሌግራም ወይም በፍላሽ በ24 ሰዓት ውስጥ"
    ],
    featuresEn: [
      "8 High-res retouched digital photos",
      "1 Free laminated keepsake photo print",
      "1 Outfit change in studio",
      "Delivery via Telegram or Flash in 24 hours"
    ],
    featuresAm: [
      "8 በከፍተኛ ጥራት ኤዲት የተደረጉ ፎቶዎች",
      "1 የታተመና የተለበጠ (Laminated) ፎቶ በስጦታ",
      "1 የአልባሳት ለውጥ",
      "ሙሉ ፎቶዎች በቴሌግራም ወይም በፍላሽ በ24 ሰዓት ውስጥ"
    ],
    active: true,
    image: cld("samples/people/smiling-man.jpg"),
  },
  {
    id: "pkg-2",
    title: "ቪአይፒ የቅንጦት ስቱዲዮ ፎቶ",
    titleEn: "VIP Glamour Studio Session",
    titleAm: "ቪአይፒ የቅንጦት ስቱዲዮ ፎቶ",
    description: "በዘመናዊ መብራቶችና በተለያዩ የጀርባ ቀለሞች የሚነሳ፣ ለሞዴሊንግና ለየት ላሉ የግል ማስታወሻዎች የሚሆን ልዩ ቀረፃ።",
    descriptionEn: "Premium studio lighting, artistic color backdrops, and creative posing for models and style enthusiasts.",
    descriptionAm: "በዘመናዊ መብራቶችና በተለያዩ የጀርባ ቀለሞች የሚነሳ፣ ለሞዴሊንግና ለየት ላሉ የግል ማስታወሻዎች የሚሆን ልዩ ቀረፃ።",
    price: 3500,
    durationMin: 60,
    category: "STUDIO_PORTRAITS",
    features: [
      "20 በከፍተኛ ጥራት የተስተካከሉ (Skin-retouched) ፎቶዎች",
      "3 የአልባሳት ለውጥ ከተለያዩ የጀርባ ቀለሞች ጋር",
      "1 መካከለኛ የሳሎን ግድግዳ ፍሬም ፎቶ (Medium Wall Frame)",
      "አጭር የቲክቶክ/ሪልስ ቪዲዮ (Behind the Scenes Reel)",
      "ሙሉ ፎቶዎች በኦሪጅናል ጥራት በፍላሽ"
    ],
    featuresEn: [
      "20 Professional skin-retouched photos",
      "3 Outfit changes with varied studio backdrops",
      "1 Medium wall-hanging frame print",
      "Short Behind-The-Scenes video for TikTok/Reels",
      "Full resolution delivery on USB flash drive"
    ],
    featuresAm: [
      "20 በከፍተኛ ጥራት የተስተካከሉ (Skin-retouched) ፎቶዎች",
      "3 የአልባሳት ለውጥ ከተለያዩ የጀርባ ቀለሞች ጋር",
      "1 መካከለኛ የሳሎን ግድግዳ ፍሬም ፎቶ",
      "አጭር የቲክቶክ/ሪልስ ቪዲዮ (Behind the Scenes Reel)",
      "ሙሉ ፎቶዎች በኦሪጅናል ጥራት በፍላሽ"
    ],
    active: true,
    image: cld("samples/people/girl-urban-view.jpg"),
  },
  {
    id: "pkg-3",
    title: "የሰርግ ሙሉ ቀን የክብር ቀረፃ",
    titleEn: "Gold Wedding Photo & Cinema",
    titleAm: "የሰርግ ሙሉ ቀን የክብር ቀረፃ",
    description: "ከጠዋት መልበስ ጀምሮ፣ በቤተክርስቲያን/ኒካህ፣ ፓርክ እና የምሽት የሆቴል ድግስ እስከ ኬክ መቁረጥ ድረስ ያለውን የማይረሳ ቀን በሙሉ የሚያስቀር።",
    descriptionEn: "Full-day comprehensive wedding coverage from morning bridal prep, ceremony, park shoot, to grand hall reception.",
    descriptionAm: "ከጠዋት መልበስ ጀምሮ፣ በቤተክርስቲያን/ኒካህ፣ ፓርክ እና የምሽት የሆቴል ድግስ እስከ ኬክ መቁረጥ ድረስ ያለውን የማይረሳ ቀን በሙሉ የሚያስቀር።",
    price: 38000,
    durationMin: 480,
    category: "WEDDINGS",
    features: [
      "2 የፎቶ ባለሙያዎች + 1 የቪዲዮ ባለሙያ ከሙሉ ማቴሪያል ጋር",
      "300+ የተመረጡና ኤዲት የተደረጉ ጥርት ያሉ ፎቶዎች",
      "1 ትልቅ የቅንጦት የሰርግ ፎቶ አልበም (Leather Luxury Album)",
      "1 ትልቅ የሳሎን ግድግዳ ፍሬም (Large Laminated Canvas Frame)",
      "የሲኒማቲክ አጭር ቪዲዮ (Highlight Reel) + ሙሉ ቪዲዮ በፍላሽ",
      "የሙሽሮች የፓርክ የፎቶና ቪዲዮ ቀረፃ"
    ],
    featuresEn: [
      "2 Senior Photographers + 1 Cinematic Videographer",
      "300+ Fully edited high-resolution photos",
      "1 Premium leather-bound wedding photo album",
      "1 Large living room wall frame print",
      "Cinematic highlight reel (3-5 min) + Full documentary video",
      "Scenic outdoor park photoshoot included"
    ],
    featuresAm: [
      "2 የፎቶ ባለሙያዎች + 1 የቪዲዮ ባለሙያ ከሙሉ ማቴሪያል ጋር",
      "300+ የተመረጡና ኤዲት የተደረጉ ጥርት ያሉ ፎቶዎች",
      "1 ትልቅ የቅንጦት የሰርግ ፎቶ አልበም (Leather Luxury Album)",
      "1 ትልቅ የሳሎን ግድግዳ ፍሬም (Large Laminated Canvas Frame)",
      "የሲኒማቲክ አጭር ቪዲዮ (Highlight Reel) + ሙሉ ቪዲዮ በፍላሽ",
      "የሙሽሮች የፓርክ የፎቶና ቪዲዮ ቀረፃ"
    ],
    active: true,
    image: cld("samples/people/bicycle.jpg"),
  },
  {
    id: "pkg-4",
    title: "የመልስ እና የጥምረት ባህላዊ ቀረፃ",
    titleEn: "Melse & Pre-Wedding Cultural Package",
    titleAm: "የመልስ እና የጥምረት ባህላዊ ቀረፃ",
    description: "የሀበሻ ባህላዊ አልባሳት ድምቀትን፣ ቄንጠኛ የጥምረት ቀረፃን እና የመልስ ደስታን የሚያስቀር ምርጥ ፓኬጅ።",
    descriptionEn: "Honoring Ethiopian heritage, Habesha Kemis, Kaba, and romantic pre-wedding moments.",
    descriptionAm: "የሀበሻ ባህላዊ አልባሳት ድምቀትን፣ ቄንጠኛ የጥምረት ቀረፃን እና የመልስ ደስታን የሚያስቀር ምርጥ ፓኬጅ።",
    price: 16000,
    durationMin: 240,
    category: "ENGAGEMENT_PREWEDDING",
    features: [
      "የባህላዊ አልባሳትና ጌጣጌጥ ያማከለ የስቱዲዮና የውጪ ቀረፃ",
      "100+ በከፍተኛ ጥራት የተስተካከሉ ፎቶዎች",
      "1 ውብ የጠረጴዛ ወይም የግድግዳ ፍሬም ፎቶ",
      "አጭር ማራኪ የባህላዊ ቪዲዮ ቅንብር (Cultural Reel)",
      "ሙሉ ፎቶዎች በኦሪጅናል ጥራት በፍላሽ"
    ],
    featuresEn: [
      "Studio & outdoor session celebrating traditional Habesha attire",
      "100+ High-res retouched photos",
      "1 Elegant keepsake photo frame",
      "Cinematic cultural music reel for social media",
      "Full resolution delivery on USB flash drive"
    ],
    featuresAm: [
      "የባህላዊ አልባሳትና ጌጣጌጥ ያማከለ የስቱዲዮና የውጪ ቀረፃ",
      "100+ በከፍተኛ ጥራት የተስተካከሉ ፎቶዎች",
      "1 ውብ የጠረጴዛ ወይም የግድግዳ ፍሬም ፎቶ",
      "አጭር ማራኪ የባህላዊ ቪዲዮ ቅንብር (Cultural Reel)",
      "ሙሉ ፎቶዎች በኦሪጅናል ጥራት በፍላሽ"
    ],
    active: true,
    image: cld("samples/landscapes/beach-boat.jpg"),
  },
  {
    id: "pkg-5",
    title: "የምርቃት ልዩ ፓኬጅ",
    titleEn: "Graduation Milestone Gold",
    titleAm: "የምርቃት ልዩ ፓኬጅ",
    description: "የዓመታት ድካም ፍሬ የሚከበርበትን የምርቃት ቀን በጋዎን፣ ከቤተሰብ እና ከወዳጅ ዘመድ ጋር በደስታ የሚያስቀር።",
    descriptionEn: "Honoring academic success with professional cap & gown portraits and celebratory family sessions.",
    descriptionAm: "የዓመታት ድካም ፍሬ የሚከበርበትን የምርቃት ቀን በጋዎን፣ ከቤተሰብ እና ከወዳጅ ዘመድ ጋር በደስታ የሚያስቀር።",
    price: 4500,
    durationMin: 60,
    category: "GRADUATION",
    features: [
      "በስቱዲዮ የክብር ጋዎንና ቆብ ለብሰው የሚነሱት ውብ ፎቶ",
      "ከቤተሰብ፣ እናት/አባት እና ጓደኞች ጋር የሚደረግ የቡድን ፎቶ",
      "18 በከፍተኛ ጥራት ኤዲት የተደረጉ ፎቶዎች",
      "1 ትልቅ የተለበጠ (Laminated) የምርቃት ግድግዳ ፍሬም ፎቶ",
      "ሙሉ ዲጂታል ፎቶዎች በቴሌግራም ወይም በፍላሽ"
    ],
    featuresEn: [
      "Studio cap & gown portrait session with pro lighting",
      "Group portraits with parents, family, and close friends",
      "18 Edited high-res portraits",
      "1 Free large laminated graduation wall frame",
      "Digital delivery via Telegram or Flash in 48 hours"
    ],
    featuresAm: [
      "በስቱዲዮ የክብር ጋዎንና ቆብ ለብሰው የሚነሱት ውብ ፎቶ",
      "ከቤተሰብ፣ እናት/አባት እና ጓደኞች ጋር የሚደረግ የቡድን ፎቶ",
      "18 በከፍተኛ ጥራት ኤዲት የተደረጉ ፎቶዎች",
      "1 ትልቅ የተለበጠ (Laminated) የምርቃት ግድግዳ ፍሬም ፎቶ",
      "ሙሉ ዲጂታል ፎቶዎች በቴሌግራም ወይም በፍላሽ"
    ],
    active: true,
    image: cld("samples/people/smiling-man.jpg"),
  },
  {
    id: "pkg-6",
    title: "የልደት በዓል እና የፓርቲ ድግስ",
    titleEn: "Birthday & Celebration Party",
    titleAm: "የልደት በዓል እና የፓርቲ ድግስ",
    description: "የልደት ኬክ መቁረጥን፣ ጭፈራን፣ የጓደኞች ሳቅ እና የድግሱን ድምቀት በስቱዲዮ ወይም በካፌ/ሬስቶራንት ቀርፆ የሚያስቀር።",
    descriptionEn: "Fun, vibrant live event coverage capturing cake cutting, cheerful toasts, and joyful moments with loved ones.",
    descriptionAm: "የልደት ኬክ መቁረጥን፣ ጭፈራን፣ የጓደኞች ሳቅ እና የድግሱን ድምቀት በስቱዲዮ ወይም በካፌ/ሬስቶራንት ቀርፆ የሚያስቀር።",
    price: 5500,
    durationMin: 150,
    category: "BIRTHDAYS",
    features: [
      "በስቱዲዮ ወይም በካፌ/ሆቴል የሚደረግ የቀጥታ ስነ-ስርዓት ቀረፃ",
      "60+ የተመረጡና ኤዲት የተደረጉ ጥርት ያሉ ፎቶዎች",
      "አጭር የቲክቶክ/ኢንስታግራም ቪዲዮ (Birthday Highlights)",
      "1 የታተመ የልደት ማስታወሻ ፍሬም ፎቶ",
      "ሙሉ ፎቶዎች በቴሌግራም ወይም በፍላሽ"
    ],
    featuresEn: [
      "Live coverage at studio, cafe, or party hall",
      "60+ High-res edited photos",
      "Snappy video highlights reel for TikTok / Instagram",
      "1 Free birthday keepsake photo frame",
      "Fast digital delivery via Telegram or Flash"
    ],
    featuresAm: [
      "በስቱዲዮ ወይም በካፌ/ሆቴል የሚደረግ የቀጥታ ስነ-ስርዓት ቀረፃ",
      "60+ የተመረጡና ኤዲት የተደረጉ ጥርት ያሉ ፎቶዎች",
      "አጭር የቲክቶክ/ኢንስታግራም ቪዲዮ (Birthday Highlights)",
      "1 የታተመ የልደት ማስታወሻ ፍሬም ፎቶ",
      "ሙሉ ፎቶዎች በቴሌግራም ወይም በፍላሽ"
    ],
    active: true,
    image: cld("samples/people/boy-snow-hoodie.jpg"),
  },
  {
    id: "pkg-7",
    title: "የጨቅላ ህፃናት እና የእርግዝና ማስታወሻ",
    titleEn: "Maternity & Newborn Baby",
    titleAm: "የጨቅላ ህፃናት እና የእርግዝና ማስታወሻ",
    description: "ለእናትና አባት የህይወት ልዩ ምዕራፍ የሆነውን የእርግዝና ወቅት እና የተወለዱ ህፃናት የመጀመሪያ ወራት ፍቅር የሚያሳይ።",
    descriptionEn: "Tender, peaceful portraits celebrating pregnancy milestones and newborn baby milestones.",
    descriptionAm: "ለእናትና አባት የህይወት ልዩ ምዕራፍ የሆነውን የእርግዝና ወቅት እና የተወለዱ ህፃናት የመጀመሪያ ወራት ፍቅር የሚያሳይ።",
    price: 3800,
    durationMin: 75,
    category: "MATERNITY_BABY",
    features: [
      "ለህፃናት ምቹ፣ ሞቃት እና ፀጥ ያለ የስቱዲዮ ድባብ",
      "ለጨቅላ ህፃናት ተስማሚ ማራኪ አልባሳትና ቅርጫቶች",
      "ከእናትና ከአባት ጋር የሚደረጉ የፍቅር ፎቶዎች",
      "15 በልዩ ጥንቃቄ ኤዲት የተደረጉ ፎቶዎች",
      "1 ውብ የጠረጴዛ ፍሬም ፎቶ በስጦታ"
    ],
    featuresEn: [
      "Warm, cozy, and sanitized studio environment tailored for babies",
      "Cute baby milestone props, wraps, and baskets",
      "Heartwarming portraits with mother, father, and siblings",
      "15 Delicately retouched milestone photos",
      "1 Free elegant desk keepsake frame"
    ],
    featuresAm: [
      "ለህፃናት ምቹ፣ ሞቃት እና ፀጥ ያለ የስቱዲዮ ድባብ",
      "ለጨቅላ ህፃናት ተስማሚ ማራኪ አልባሳትና ቅርጫቶች",
      "ከእናትና ከአባት ጋር የሚደረጉ የፍቅር ፎቶዎች",
      "15 በልዩ ጥንቃቄ ኤዲት የተደረጉ ፎቶዎች",
      "1 ውብ የጠረጴዛ ፍሬም ፎቶ በስጦታ"
    ],
    active: true,
    image: cld("samples/people/girl-urban-view.jpg"),
  },
  {
    id: "pkg-8",
    title: "4K ሲኒማቲክ ቪዲዮ እና የድሮን ቀረፃ",
    titleEn: "4K Cinema & Aerial Drone",
    titleAm: "4K ሲኒማቲክ ቪዲዮ እና የድሮን ቀረፃ",
    description: "ለትላልቅ ኩነቶች፣ ለሰርግ አጀብ እና ለንግድ ድርጅቶች በዘመናዊ 4K ካሜራዎች እና በድሮን የሚሰራ የላቀ የቪዲዮ ስራ።",
    descriptionEn: "Ultra HD 4K video production with aerial drone captures, cinematic color grading, and pro audio.",
    descriptionAm: "ለትላልቅ ኩነቶች፣ ለሰርግ አጀብ እና ለንግድ ድርጅቶች በዘመናዊ 4K ካሜራዎች እና በድሮን የሚሰራ የላቀ የቪዲዮ ስራ።",
    price: 24000,
    durationMin: 360,
    category: "VIDEOS",
    features: [
      "ፍቃድ ያለው የድሮን የአየር ላይ እይታ (የሙሽራ መኪና አጀብ እና የቦታ እይታ)",
      "4K ሲኒማ ካሜራ ከጊምባል ስቴቢላይዘር ጋር",
      "ፕሮፌሽናል የድምፅና የከለር እርማት (Color Grading)",
      "የሲኒማቲክ አጭር ቪዲዮ (Highlight Reel) + ሙሉ ቪዲዮ",
      "በኦሪጅናል ጥራት በዩኤስቢ ፍላሽ (USB Flash) ርክክብ"
    ],
    featuresEn: [
      "Licensed aerial drone coverage for wedding convoys and event halls",
      "4K cinema camera with gimbal stabilization",
      "Studio-grade audio recording and cinematic color grading",
      "Short cinematic highlight reel + Full documentary video",
      "Delivered in original 4K on a custom USB flash drive"
    ],
    featuresAm: [
      "ፍቃድ ያለው የድሮን የአየር ላይ እይታ (የሙሽራ መኪና አጀብ እና የቦታ እይታ)",
      "4K ሲኒማ ካሜራ ከጊምባል ስቴቢላይዘር ጋር",
      "ፕሮፌሽናል የድምፅና የከለር እርማት (Color Grading)",
      "የሲኒማቲክ አጭር ቪዲዮ (Highlight Reel) + ሙሉ ቪዲዮ",
      "በኦሪጅናል ጥራት በዩኤስቢ ፍላሽ (USB Flash) ርክክብ"
    ],
    active: true,
    image: cld("samples/people/kitchen-bar.jpg"),
  },
];

// Default media items
const DEFAULT_MEDIA: MediaItem[] = [
  { id: "m-1", url: cld("samples/people/bicycle.jpg"), images: [cld("samples/people/bicycle.jpg"), cld("samples/landscapes/beach-boat.jpg")], publicId: "samples/people/bicycle", type: "PHOTO", category: "WEDDINGS", caption: "Golden hour vows in nature", captionEn: "Golden hour vows in nature", captionAm: "በተፈጥሮ ውበት ውስጥ ያለ የሰርግ ቃል ኪዳን", featured: true, position: "top" },
  { id: "m-2", url: cld("samples/people/smiling-man.jpg"), images: [cld("samples/people/smiling-man.jpg"), cld("samples/people/boy-snow-hoodie.jpg"), cld("samples/landscapes/girl-urban-view.jpg")], publicId: "samples/people/smiling-man", type: "PHOTO", category: "STUDIO_PORTRAITS", caption: "Classic studio headshot series", captionEn: "Classic studio headshot series", captionAm: "ዘመናዊ የስቱዲዮ ግላዊ ፎቶ ስብስብ", featured: true, position: "top" },
  { id: "m-3", url: cld("samples/landscapes/beach-boat.jpg"), publicId: "samples/landscapes/beach-boat", type: "PHOTO", category: "COMMERCIAL_EVENTS", caption: "Product launch branding", captionEn: "Product launch branding", captionAm: "የንግድ ምርት ማስተዋወቂያ ቀረፃ", featured: false },
  { id: "m-4", url: cld("samples/people/boy-snow-hoodie.jpg"), publicId: "samples/people/boy-snow-hoodie", type: "PHOTO", category: "BIRTHDAYS", caption: "Birthday joy & smile", captionEn: "Birthday joy & smile", captionAm: "የልደት በዓል ደስታ እና ፈገግታ", featured: true, position: "top" },
  { id: "m-5", url: cld("samples/people/kitchen-bar.jpg"), publicId: "samples/people/kitchen-bar", type: "PHOTO", category: "COMMERCIAL_EVENTS", caption: "Restaurant interior & food shoot", captionEn: "Restaurant interior & food shoot", captionAm: "የምግብ ቤቶች እና የምግብ አሰራር ፎቶግራፍ", featured: false },
  { id: "m-6", url: cld("samples/landscapes/girl-urban-view.jpg"), publicId: "samples/landscapes/girl-urban-view", type: "PHOTO", category: "STUDIO_PORTRAITS", caption: "Urban outdoor portrait", captionEn: "Urban outdoor portrait", captionAm: "የከተማ የቤት ውጪ ግላዊ ፎቶ", featured: true, position: "top" },
  { id: "m-7", url: cld("samples/food/dessert.jpg"), publicId: "samples/food/dessert", type: "PHOTO", category: "BIRTHDAYS", caption: "Celebration dessert table", captionEn: "Celebration dessert table", captionAm: "የበዓል ኬክ እና ጣፋጭ ምግቦች ማዕድ", featured: false },
  { id: "m-9", url: cld("samples/people/boy-snow-hoodie.jpg"), publicId: "samples/graduation-sample", type: "PHOTO", category: "GRADUATION", caption: "Graduation Honor & Cap Toss", captionEn: "Graduation Honor & Cap Toss", captionAm: "የምርቃት በዓል ክብር እና ደስታ", featured: true, position: "top" },
  { id: "m-10", url: cld("samples/people/bicycle.jpg"), publicId: "samples/engagement-sample", type: "PHOTO", category: "ENGAGEMENT_PREWEDDING", caption: "Romantic Sunset Engagement", captionEn: "Romantic Sunset Engagement", captionAm: "የጥምረት እና የፍቅር ቃል ኪዳን", featured: true, position: "top" },
  { id: "m-11", url: cld("samples/people/smiling-man.jpg"), publicId: "samples/maternity-sample", type: "PHOTO", category: "MATERNITY_BABY", caption: "Newborn Baby Milestone", captionEn: "Newborn Baby Milestone", captionAm: "የጨቅላ ህፃን የመጀመሪያ ወራት ማስታወሻ", featured: false, position: "top" },
  { id: "m-12", url: cld("samples/people/kitchen-bar.jpg"), publicId: "samples/family-sample", type: "PHOTO", category: "FAMILY", caption: "Happy Family Gathering", captionEn: "Happy Family Gathering", captionAm: "የቤተሰብ ፍቅር እና ህብረት", featured: false, position: "center" },
  { id: "m-13", url: cld("samples/landscapes/beach-boat.jpg"), publicId: "samples/traditional-sample", type: "PHOTO", category: "TRADITIONAL_CULTURAL", caption: "Cultural Holiday Celebration", captionEn: "Cultural Holiday Celebration", captionAm: "የባህላዊ እና ሃይማኖታዊ በዓል ድምቀት", featured: true, position: "top" },
  { id: "m-14", url: cld("samples/landscapes/girl-urban-view.jpg"), publicId: "samples/fashion-sample", type: "PHOTO", category: "FASHION_MODEL", caption: "Editorial Fashion Shoot", captionEn: "Editorial Fashion Shoot", captionAm: "ዘመናዊ የፋሽን እና ሞዴሊንግ ፎቶ", featured: true, position: "top" },
  {
    id: "m-8",
    url: `https://res.cloudinary.com/${CLOUD}/video/upload/q_auto,f_auto/samples/sea-turtle.mp4`,
    publicId: "samples/sea-turtle",
    type: "VIDEO",
    category: "VIDEOS",
    caption: "Cinematic Event Highlights",
    captionEn: "Cinematic Event Highlights",
    captionAm: "የሲኒማቲክ ኩነቶች አጭር ቪዲዮ",
    featured: true,
  },
];

// Default bookings
const DEFAULT_BOOKINGS: BookingItem[] = [
  {
    id: "bk-101",
    clientName: "Abebe Bikila",
    phone: "+251 911 234 567",
    email: "abebe@example.com",
    location: "Injibara Cultural Center",
    notes: "Outdoor shoot requested before sunset.",
    packageId: "pkg-1",
    packageName: "Essential Studio Session",
    eventDate: new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0],
    timeSlot: "10:30 AM",
    status: "APPROVED",
    paymentProofUrl: cld("samples/landscapes/beach-boat.jpg"),
    paymentMethod: "TELEBIRR",
    createdAt: new Date().toISOString(),
  },
  {
    id: "bk-102",
    clientName: "Tigist Haile",
    phone: "+251 912 345 678",
    email: "tigist@example.com",
    location: "Haile Resort Hall",
    notes: "Wedding prep photography starting 9 AM.",
    packageId: "pkg-3",
    packageName: "Wedding Grand Special",
    eventDate: new Date(Date.now() + 86400000 * 5).toISOString().split("T")[0],
    timeSlot: "09:00 AM",
    status: "PENDING",
    paymentProofUrl: cld("samples/food/dessert.jpg"),
    paymentMethod: "CBE",
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: "rev-1",
    clientName: "Selamawit & Dawit",
    rating: 5,
    comment: "They captured our wedding so beautifully! The video showreel still brings tears of joy to our eyes.",
    photoUrl: cld("samples/people/bicycle.jpg"),
    approved: true,
    createdAt: "2026-09-15",
  },
  {
    id: "rev-2",
    clientName: "Ermias Tadesse",
    rating: 5,
    comment: "Super professional studio team in Injibara. Fast turnaround and unmatched image crispness.",
    photoUrl: cld("samples/people/smiling-man.jpg"),
    approved: true,
    createdAt: "2026-09-20",
  },
  {
    id: "rev-3",
    clientName: "Bethlehem Worku",
    rating: 5,
    comment: "Booked the VIP package for my 25th birthday. Best investment! Photos were ready in 48 hours.",
    photoUrl: cld("samples/people/boy-snow-hoodie.jpg"),
    approved: true,
    createdAt: "2026-10-01",
  },
];

/* ---------- Persistent File Storage Helpers ---------- */

function ensureDataDir() {
  try {
    if (!existsSync(DATA_DIR)) {
      mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch {
    // Ignore
  }
}

/**
 * Deduplicates an array of MediaItem by normalized URL or publicId.
 * Guarantees no photo or video appears more than once.
 * Seamlessly merges richer metadata when duplicates are encountered.
 */
export function deduplicateMedia(items: MediaItem[]): MediaItem[] {
  const map = new Map<string, MediaItem>();
  for (const item of items) {
    if (!item) continue;
    // Normalized key: strip query params and whitespace, lower-cased
    const rawUrl = (item.url || item.publicId || item.id || "").trim();
    if (!rawUrl) continue;
    const cleanKey = rawUrl.split("?")[0].toLowerCase();

    const existing = map.get(cleanKey);
    if (!existing) {
      map.set(cleanKey, { ...item });
    } else {
      // Merge properties: preserve the best/richest metadata
      map.set(cleanKey, {
        ...existing,
        ...item,
        id: existing.id || item.id,
        caption: item.caption || existing.caption,
        captionEn: item.captionEn || existing.captionEn,
        captionAm: item.captionAm || existing.captionAm,
        width: item.width || existing.width,
        height: item.height || existing.height,
        position: item.position || existing.position,
        fit: item.fit || existing.fit,
        aspect: item.aspect || existing.aspect,
        category: item.category || existing.category,
        featured: Boolean(item.featured || existing.featured),
        images: (item.images && item.images.length > 0) ? item.images : existing.images,
      });
    }
  }
  return Array.from(map.values());
}

function loadMediaListFromDisk(): MediaItem[] {
  ensureDataDir();
  try {
    if (existsSync(MEDIA_FILE)) {
      const raw = readFileSync(MEDIA_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return deduplicateMedia(parsed);
      }
    }
  } catch (err) {
    console.warn("Failed to read media-store.json:", err);
  }

  // Initialize with DEFAULT_MEDIA and scan for existing uploaded files
  const initial = [...DEFAULT_MEDIA];
  try {
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    if (existsSync(uploadDir)) {
      const { readdirSync } = require("fs");
      const files = readdirSync(uploadDir).filter((f: string) => f !== ".gitkeep");
      for (const f of files) {
        const isVid = /\.(mp4|webm|mov|mkv)$/i.test(f);
        const url = `/uploads/${f}`;
        if (!initial.some((m) => m.url === url)) {
          initial.unshift({
            id: `m-upload-${f.replace(/[^a-zA-Z0-9]/g, "_")}`,
            url,
            publicId: `local_${f}`,
            type: isVid ? "VIDEO" : "PHOTO",
            category: isVid ? "VIDEOS" : "WEDDINGS",
            featured: false,
            caption: "Studio upload",
            captionEn: "Studio upload",
            captionAm: "የስቱዲዮ ፎቶ",
            position: "top",
            aspect: "portrait",
          });
        }
      }
    }
  } catch {
    // Ignore
  }

  const clean = deduplicateMedia(initial);
  saveMediaListToDisk(clean);
  return clean;
}

function saveMediaListToDisk(items: MediaItem[]) {
  ensureDataDir();
  try {
    const clean = deduplicateMedia(items);
    writeFileSync(MEDIA_FILE, JSON.stringify(clean, null, 2), "utf-8");
  } catch (err) {
    console.warn("Failed to write media-store.json:", err);
  }
}

function loadPackagesFromDisk(): PackageItem[] {
  ensureDataDir();
  try {
    if (existsSync(PACKAGES_FILE)) {
      const raw = readFileSync(PACKAGES_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore
  }
  savePackagesToDisk(DEFAULT_PACKAGES);
  return DEFAULT_PACKAGES;
}

function savePackagesToDisk(items: PackageItem[]) {
  ensureDataDir();
  try {
    writeFileSync(PACKAGES_FILE, JSON.stringify(items, null, 2), "utf-8");
  } catch {
    // Ignore
  }
}

function loadBookingsFromDisk(): BookingItem[] {
  ensureDataDir();
  try {
    if (existsSync(BOOKINGS_FILE)) {
      const raw = readFileSync(BOOKINGS_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore
  }
  saveBookingsToDisk(DEFAULT_BOOKINGS);
  return DEFAULT_BOOKINGS;
}

function saveBookingsToDisk(items: BookingItem[]) {
  ensureDataDir();
  try {
    writeFileSync(BOOKINGS_FILE, JSON.stringify(items, null, 2), "utf-8");
  } catch {
    // Ignore
  }
}

/* ---------- Public Store Methods ---------- */

export async function getPackages(): Promise<PackageItem[]> {
  const disk = loadPackagesFromDisk();
  if (!(await isDatabaseAvailable())) {
    return disk;
  }

  try {
    const dbPackages = await prisma.package.findMany({ orderBy: { sortOrder: "asc" } });
    if (dbPackages && dbPackages.length > 0) {
      const map = new Map<string, PackageItem>();
      for (const p of disk) map.set(p.id, p);
      for (const p of dbPackages as any[]) {
        const diskItem = map.get(p.id);
        map.set(p.id, {
          id: p.id,
          title: p.titleEn || p.title || diskItem?.title || "Untitled Package",
          titleEn: p.titleEn || p.title || diskItem?.titleEn || "",
          titleAm: p.titleAm || diskItem?.titleAm || "",
          description: p.descriptionEn || p.description || diskItem?.description || "",
          descriptionEn: p.descriptionEn || p.description || diskItem?.descriptionEn || "",
          descriptionAm: p.descriptionAm || diskItem?.descriptionAm || "",
          price: Number(p.price),
          durationMin: p.durationMin,
          category: (p.category as Category) || diskItem?.category || "STUDIO_PORTRAITS",
          features: Array.isArray(p.features) && p.features.length > 0 ? (p.features as string[]) : (diskItem?.features || []),
          featuresEn: diskItem?.featuresEn,
          featuresAm: diskItem?.featuresAm,
          active: p.active,
          image: p.image || diskItem?.image || undefined,
        });
      }
      const merged = Array.from(map.values());
      savePackagesToDisk(merged);
      return merged;
    }
  } catch {
    // DB offline fallback
  }
  return disk;
}

export async function savePackage(pkg: Partial<PackageItem>): Promise<PackageItem> {
  const current = loadPackagesFromDisk();
  const newPkg: PackageItem = {
    id: pkg.id || `pkg-${Date.now()}`,
    title: pkg.titleEn || pkg.title || "Untitled Package",
    titleEn: pkg.titleEn || pkg.title || "Untitled Package",
    titleAm: pkg.titleAm || "",
    description: pkg.descriptionEn || pkg.description || "",
    descriptionEn: pkg.descriptionEn || pkg.description || "",
    descriptionAm: pkg.descriptionAm || "",
    price: pkg.price || 0,
    durationMin: pkg.durationMin || 60,
    category: pkg.category || "STUDIO_PORTRAITS",
    features: pkg.features || [],
    active: pkg.active ?? true,
    image: pkg.image,
  };

  if (await isDatabaseAvailable()) {
    try {
      await (prisma.package as any).upsert({
        where: { id: newPkg.id },
        update: {
          title: newPkg.title,
          titleEn: newPkg.titleEn,
          titleAm: newPkg.titleAm,
          description: newPkg.description,
          descriptionEn: newPkg.descriptionEn,
          descriptionAm: newPkg.descriptionAm,
          price: newPkg.price,
          durationMin: newPkg.durationMin,
          category: newPkg.category,
          features: newPkg.features,
          active: newPkg.active,
          image: newPkg.image,
        },
        create: {
          id: newPkg.id,
          title: newPkg.title,
          titleEn: newPkg.titleEn,
          titleAm: newPkg.titleAm,
          description: newPkg.description,
          descriptionEn: newPkg.descriptionEn,
          descriptionAm: newPkg.descriptionAm,
          price: newPkg.price,
          durationMin: newPkg.durationMin,
          category: newPkg.category,
          features: newPkg.features,
          active: newPkg.active,
          image: newPkg.image,
        },
      });
    } catch {
      // DB offline fallback
    }
  }

  const existingIdx = current.findIndex((p) => p.id === newPkg.id);
  if (existingIdx >= 0) {
    current[existingIdx] = newPkg;
  } else {
    current.unshift(newPkg);
  }
  savePackagesToDisk(current);
  return newPkg;
}

export async function deletePackage(id: string): Promise<boolean> {
  if (await isDatabaseAvailable()) {
    try {
      await (prisma.package as any).delete({ where: { id } });
    } catch {
      // Fallback
    }
  }
  const current = loadPackagesFromDisk().filter((p) => p.id !== id);
  savePackagesToDisk(current);
  return true;
}

/**
 * Returns the full media collection, seamlessly merging persistent disk storage
 * (including default sample photos/videos and uploaded files) with any DB items.
 * Previous media items NEVER disappear when new media is added.
 */
export async function getMediaList(): Promise<MediaItem[]> {
  const disk = loadMediaListFromDisk();

  if (!(await isDatabaseAvailable())) {
    return disk;
  }

  try {
    const dbMedia = await (prisma.media as any).findMany({ orderBy: { createdAt: "desc" } });
    if (dbMedia && dbMedia.length > 0) {
      const urlMap = new Map<string, MediaItem>();

      // 1. Add all items from disk
      for (const item of disk) {
        const key = (item.url || item.publicId || item.id || "").trim().toLowerCase();
        urlMap.set(key, item);
      }

      // 2. Add or update items from DB matching by URL or ID
      for (const m of dbMedia as any[]) {
        const key = (m.url || m.publicId || m.id || "").trim().toLowerCase();
        const existing = urlMap.get(key) || disk.find((d) => d.id === m.id);
        const mergedItem: MediaItem = {
          id: existing?.id || m.id,
          url: m.url || existing?.url,
          publicId: m.publicId || existing?.publicId,
          type: (m.type as MediaType) || existing?.type || "PHOTO",
          category: (m.category as Category) || existing?.category || "WEDDINGS",
          featured: m.featured ?? existing?.featured ?? false,
          caption: m.captionEn || m.caption || existing?.caption,
          captionEn: m.captionEn || m.caption || existing?.captionEn,
          captionAm: m.captionAm || existing?.captionAm,
          width: m.width || existing?.width,
          height: m.height || existing?.height,
          fit: m.fit || existing?.fit,
          position: m.position || existing?.position || (m.category === "WEDDINGS" || m.category === "STUDIO_PORTRAITS" ? "top" : undefined),
          aspect: m.aspect || existing?.aspect,
          images: (existing?.images && existing.images.length > 0) ? existing.images : (Array.isArray(m.images) ? m.images : (m.url ? [m.url] : undefined)),
        };
        urlMap.set(key, mergedItem);
      }

      const merged = deduplicateMedia(Array.from(urlMap.values()));
      saveMediaListToDisk(merged);
      return merged;
    }
  } catch {
    // DB offline fallback: disk storage is authoritative
  }

  const clean = deduplicateMedia(disk);
  return clean;
}

export async function addMedia(item: Omit<MediaItem, "id">): Promise<MediaItem> {
  const current = loadMediaListFromDisk();

  // Deduplication check: if photo with identical URL or publicId already exists, update in-place
  const cleanUrl = (item.url || "").trim().toLowerCase();
  const cleanPub = (item.publicId || "").trim().toLowerCase();
  const existingIdx = current.findIndex((m) => {
    if (cleanUrl && m.url && m.url.trim().toLowerCase() === cleanUrl) return true;
    if (cleanPub && m.publicId && m.publicId.trim().toLowerCase() === cleanPub) return true;
    return false;
  });

  if (existingIdx !== -1) {
    const existing = current[existingIdx];
    const updated: MediaItem = {
      ...existing,
      ...item,
      id: existing.id,
      caption: item.captionEn || item.caption || existing.caption,
      captionEn: item.captionEn || item.caption || existing.captionEn,
      captionAm: item.captionAm || existing.captionAm,
      width: item.width || existing.width,
      height: item.height || existing.height,
      position: item.position || existing.position,
      fit: item.fit || existing.fit,
      aspect: item.aspect || existing.aspect,
      category: item.category || existing.category,
      images: item.images && item.images.length > 0 ? item.images : existing.images,
    };
    current[existingIdx] = updated;
    saveMediaListToDisk(current);
    return updated;
  }

  const uniqueId = `m-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const newItem: MediaItem = {
    ...item,
    id: uniqueId,
    caption: item.captionEn || item.caption,
  };

  if (await isDatabaseAvailable()) {
    try {
      await (prisma.media as any).create({
        data: {
          id: newItem.id,
          url: newItem.url,
          publicId: newItem.publicId,
          type: newItem.type,
          category: newItem.category,
          featured: newItem.featured,
          caption: newItem.caption,
          captionEn: newItem.captionEn || newItem.caption,
          captionAm: newItem.captionAm,
        },
      });
    } catch {
      // DB offline fallback
    }
  }

  current.unshift(newItem);
  saveMediaListToDisk(current);
  return newItem;
}

export async function addManyMedia(items: Omit<MediaItem, "id">[]): Promise<MediaItem[]> {
  const current = loadMediaListFromDisk();
  const createdList: MediaItem[] = [];

  for (const item of items) {
    const cleanUrl = (item.url || "").trim().toLowerCase();
    const cleanPub = (item.publicId || "").trim().toLowerCase();

    const existingIdx = current.findIndex((m) => {
      if (cleanUrl && m.url && m.url.trim().toLowerCase() === cleanUrl) return true;
      if (cleanPub && m.publicId && m.publicId.trim().toLowerCase() === cleanPub) return true;
      return false;
    });

    if (existingIdx !== -1) {
      const existing = current[existingIdx];
      const updated: MediaItem = {
        ...existing,
        ...item,
        id: existing.id,
        caption: item.captionEn || item.caption || existing.caption,
        captionEn: item.captionEn || item.caption || existing.captionEn,
        captionAm: item.captionAm || existing.captionAm,
        width: item.width || existing.width,
        height: item.height || existing.height,
        position: item.position || existing.position,
        fit: item.fit || existing.fit,
        aspect: item.aspect || existing.aspect,
        category: item.category || existing.category,
        images: item.images && item.images.length > 0 ? item.images : existing.images,
      };
      current[existingIdx] = updated;
      createdList.push(updated);
    } else {
      const uniqueId = `m-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const newItem: MediaItem = {
        ...item,
        id: uniqueId,
        caption: item.captionEn || item.caption,
      };

      if (await isDatabaseAvailable()) {
        try {
          await (prisma.media as any).create({
            data: {
              id: newItem.id,
              url: newItem.url,
              publicId: newItem.publicId,
              type: newItem.type,
              category: newItem.category,
              featured: newItem.featured,
              caption: newItem.caption,
              captionEn: newItem.captionEn || newItem.caption,
              captionAm: newItem.captionAm,
            },
          });
        } catch {
          // DB offline fallback
        }
      }

      current.unshift(newItem);
      createdList.push(newItem);
    }
  }

  saveMediaListToDisk(current);
  return createdList;
}

export async function updateMedia(id: string, updates: Partial<MediaItem>): Promise<MediaItem | null> {
  const current = loadMediaListFromDisk();
  const item = current.find((m) => m.id === id);

  if (item) {
    if (updates.caption !== undefined) item.caption = updates.caption;
    if (updates.captionEn !== undefined) item.captionEn = updates.captionEn;
    if (updates.captionAm !== undefined) item.captionAm = updates.captionAm;
    if (updates.featured !== undefined) item.featured = updates.featured;
    if (updates.category !== undefined) item.category = updates.category;
    if (updates.fit !== undefined) item.fit = updates.fit;
    if (updates.position !== undefined) item.position = updates.position;
    if (updates.aspect !== undefined) item.aspect = updates.aspect;
    if (updates.images !== undefined) {
      item.images = updates.images;
      if (updates.images.length > 0 && !updates.url) {
        item.url = updates.images[0];
      }
    }
    if (updates.url !== undefined) item.url = updates.url;
    saveMediaListToDisk(current);
  }

  if (await isDatabaseAvailable()) {
    try {
      await (prisma.media as any).update({
        where: { id },
        data: {
          caption: updates.captionEn || updates.caption,
          captionEn: updates.captionEn,
          captionAm: updates.captionAm,
          featured: updates.featured,
          category: updates.category,
        },
      });
    } catch {
      // DB offline fallback
    }
  }

  return item || null;
}

export async function mergeMedia(primaryId: string, mergeIds: string[]): Promise<MediaItem | null> {
  const current = loadMediaListFromDisk();
  const primary = current.find((m) => m.id === primaryId);
  if (!primary) return null;

  const validMergeIds = mergeIds.filter((id) => id !== primaryId);
  const itemsToMerge = current.filter((m) => validMergeIds.includes(m.id));

  const allPhotos: string[] = [];
  const collectPhotos = (m: MediaItem) => {
    if (m.images && Array.isArray(m.images) && m.images.length > 0) {
      for (const img of m.images) {
        if (img && !allPhotos.includes(img)) allPhotos.push(img);
      }
    } else if (m.url && !allPhotos.includes(m.url)) {
      allPhotos.push(m.url);
    }
  };

  collectPhotos(primary);
  for (const other of itemsToMerge) {
    collectPhotos(other);
  }

  primary.images = allPhotos;
  if (allPhotos.length > 0) {
    primary.url = allPhotos[0];
  }

  // Remove merged individual items
  const updatedList = current.filter((m) => !validMergeIds.includes(m.id));
  saveMediaListToDisk(updatedList);

  // Attempt DB cleanup
  if (await isDatabaseAvailable()) {
    try {
      for (const id of validMergeIds) {
        await (prisma.media as any).delete({ where: { id } }).catch(() => {});
      }
    } catch {
      // DB offline fallback
    }
  }

  return primary;
}

export async function deleteMedia(id: string): Promise<boolean> {
  const current = loadMediaListFromDisk();
  const target = current.find((m) => m.id === id);

  if (target?.url && target.url.startsWith("/uploads/")) {
    try {
      const fileName = path.basename(target.url);
      const filePath = path.join(process.cwd(), "public", "uploads", fileName);
      await fs.unlink(filePath).catch(() => {});
    } catch {
      // Ignore
    }
  }

  if (await isDatabaseAvailable()) {
    try {
      await (prisma.media as any).delete({ where: { id } });
    } catch {
      // DB offline fallback
    }
  }

  const updated = current.filter((m) => m.id !== id);
  saveMediaListToDisk(updated);
  return true;
}

export async function getBookings(): Promise<BookingItem[]> {
  const disk = loadBookingsFromDisk();
  if (!(await isDatabaseAvailable())) {
    return disk;
  }

  try {
    const dbBookings = await prisma.booking.findMany({
      include: { package: true },
      orderBy: { createdAt: "desc" },
    });
    if (dbBookings && dbBookings.length > 0) {
      const map = new Map<string, BookingItem>();
      for (const b of disk) map.set(b.id, b);
      for (const b of dbBookings as any[]) {
        const existing = map.get(b.id);
        map.set(b.id, {
          id: b.id,
          clientName: b.clientName,
          phone: b.phone,
          email: b.email,
          telegramUsername: existing?.telegramUsername || (b.telegramUsername ?? undefined),
          language: existing?.language || (b.language ?? "en"),
          location: b.location || undefined,
          notes: b.notes || undefined,
          packageId: b.packageId,
          packageName: b.package?.titleEn || b.package?.title || existing?.packageName || "Studio Package",
          eventDate: b.eventDate.toISOString().split("T")[0],
          timeSlot: b.timeSlot,
          status: b.status as BookingStatus,
          paymentProofUrl: b.paymentProofUrl || undefined,
          paymentMethod: b.paymentMethod || undefined,
          rejectionReason: existing?.rejectionReason,
          adminNote: b.adminNote || existing?.adminNote,
          createdAt: b.createdAt.toISOString(),
        });
      }
      const merged = Array.from(map.values());
      saveBookingsToDisk(merged);
      return merged;
    }
  } catch {
    // Fallback
  }
  return disk;
}

export async function getBookedSlotsForDate(dateStr: string): Promise<string[]> {
  const bookings = await getBookings();
  return bookings
    .filter((b) => b.eventDate === dateStr && b.status !== "CANCELLED" && b.status !== "REJECTED")
    .map((b) => b.timeSlot);
}

export async function createBooking(data: Omit<BookingItem, "id" | "createdAt" | "status">): Promise<BookingItem> {
  const pkgs = await getPackages();
  const pkg = pkgs.find((p) => p.id === data.packageId);
  const current = loadBookingsFromDisk();

  const newBooking: BookingItem = {
    ...data,
    id: `bk-${Date.now()}`,
    packageName: pkg?.titleEn || pkg?.title || "Studio Package",
    status: "PENDING",
    createdAt: new Date().toISOString(),
  };

  if (await isDatabaseAvailable()) {
    try {
      await prisma.booking.create({
        data: {
          id: newBooking.id,
          clientName: newBooking.clientName,
          phone: newBooking.phone,
          email: newBooking.email,
          location: newBooking.location,
          notes: newBooking.notes,
          packageId: newBooking.packageId,
          eventDate: new Date(newBooking.eventDate),
          timeSlot: newBooking.timeSlot,
          status: "PENDING",
          paymentProofUrl: newBooking.paymentProofUrl,
          paymentMethod: newBooking.paymentMethod,
          adminNote: newBooking.telegramUsername ? `Telegram: @${newBooking.telegramUsername}` : undefined,
        },
      });
    } catch {
      // Fallback
    }
  }

  current.unshift(newBooking);
  saveBookingsToDisk(current);
  return newBooking;
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatus,
  rejectionReason?: string,
  adminNote?: string
): Promise<BookingItem | null> {
  if (await isDatabaseAvailable()) {
    try {
      await prisma.booking.update({
        where: { id },
        data: {
          status,
          adminNote: rejectionReason ? `Reason: ${rejectionReason}` : adminNote,
        },
      });
    } catch {
      // Fallback
    }
  }

  const current = loadBookingsFromDisk();
  const booking = current.find((b) => b.id === id);
  if (booking) {
    booking.status = status;
    if (rejectionReason !== undefined) booking.rejectionReason = rejectionReason;
    if (adminNote !== undefined) booking.adminNote = adminNote;
    saveBookingsToDisk(current);
    return booking;
  }
  return null;
}

export async function getReviews(): Promise<ReviewItem[]> {
  if (!(await isDatabaseAvailable())) {
    return DEFAULT_REVIEWS;
  }

  try {
    const dbReviews = await prisma.review.findMany({
      where: { approved: true },
      orderBy: { createdAt: "desc" },
    });
    if (dbReviews && dbReviews.length > 0) {
      return dbReviews.map((r: any) => ({
        id: r.id,
        clientName: r.clientName,
        rating: r.rating,
        comment: r.comment,
        photoUrl: r.photoUrl || undefined,
        approved: r.approved,
        createdAt: r.createdAt.toISOString(),
      }));
    }
  } catch {
    // Fallback
  }
  return DEFAULT_REVIEWS;
}
