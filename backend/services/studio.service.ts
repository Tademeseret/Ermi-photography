import fs from "fs";
import path from "path";
import { StudioConfig, DEFAULT_STUDIO_CONFIG } from "@/database/types";

export type { StudioConfig };
export { DEFAULT_STUDIO_CONFIG };

const DATA_DIR = path.join(process.cwd(), "database", "data");
const CONFIG_FILE = path.join(DATA_DIR, "studio-config.json");

let memoryCache: StudioConfig | null = null;

export function getStudioConfig(): StudioConfig {
  if (memoryCache) {
    return memoryCache;
  }
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const raw = fs.readFileSync(CONFIG_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      const loaded: StudioConfig = { ...DEFAULT_STUDIO_CONFIG, ...parsed };
      memoryCache = loaded;
      return loaded;
    }
  } catch (err) {
    console.error("[getStudioConfig error]:", err);
  }
  const fallback: StudioConfig = { ...DEFAULT_STUDIO_CONFIG };
  memoryCache = fallback;
  return fallback;
}

export function saveStudioConfig(updates: Partial<StudioConfig>): StudioConfig {
  const current = getStudioConfig();
  const merged: StudioConfig = {
    ...current,
    ...updates,
    telegramUsername: updates.telegramUsername
      ? updates.telegramUsername.replace(/^@+/, "").trim()
      : current.telegramUsername,
  };

  memoryCache = merged;

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(merged, null, 2), "utf-8");
  } catch (err) {
    console.warn("[saveStudioConfig disk warning]:", err);
  }
  return merged;
}
