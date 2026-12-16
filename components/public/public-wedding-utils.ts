import type { PublicLanguage } from "./language-switch";
import type { Json } from "@/types/database";

export function localizedText(content: Json | null, key: string): string {
  if (typeof content !== "object" || content === null || Array.isArray(content))
    return "";
  const value = content[key];
  return typeof value === "string" ? value : "";
}

export function safeDirectionsUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function formatWeddingDate(
  value: string,
  language: PublicLanguage,
  timeZone: string,
): string {
  return new Intl.DateTimeFormat(language === "my" ? "my-MM" : "en-US", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone,
  }).format(new Date(value));
}
