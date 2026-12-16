import type { Json } from "@/types/database";
import { themeConfigSchema, type ThemeConfig } from "@/lib/validation";

export const themePresets: Record<string, ThemeConfig> = {
  "everlasting-ivory": {
    palette: "ivory",
    motion: "classic",
    font: "editorial",
  },
  "garden-of-dreams": {
    palette: "garden",
    motion: "organic",
    font: "romantic",
  },
  "champagne-cinema": {
    palette: "cinema",
    motion: "cinematic",
    font: "editorial",
  },
  "rose-atelier": { palette: "blush", motion: "classic", font: "romantic" },
  "moonlit-nocturne": {
    palette: "midnight",
    motion: "cinematic",
    font: "editorial",
  },
  "myanmar-heritage": {
    palette: "heritage",
    motion: "organic",
    font: "romantic",
  },
  "velvet-vow": {
    palette: "ribbon",
    motion: "cinematic",
    font: "romantic",
  },
  "silk-ribbon": {
    palette: "silk",
    motion: "classic",
    font: "romantic",
  },
};

export function parseThemeConfig(config: Json): ThemeConfig {
  const parsed = themeConfigSchema.safeParse(config);
  if (!parsed.success) {
    throw new Error(
      "The selected wedding template has an invalid theme configuration.",
    );
  }
  return parsed.data;
}
