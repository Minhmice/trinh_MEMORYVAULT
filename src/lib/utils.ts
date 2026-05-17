import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Prefer HTTPS for Supabase public storage URLs returned as http. */
export function normalizeMediaSrc(url: string | undefined): string | undefined {
  if (!url || url.startsWith("blob:")) return url;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:") {
      parsed.protocol = "https:";
      return parsed.toString();
    }
    return url;
  } catch {
    return url;
  }
}
