// SHARED CONTRACT between Person A (UI) and Person B (API).
// Agree on this file first. If you change it, tell your teammate.
import { z } from "zod";

export const LANGUAGES = {
  en: "English",
  es: "Spanish (Miami Spanish, warm and plain)",
  ht: "Haitian Creole (Kreyòl ayisyen)",
} as const;
export type Lang = keyof typeof LANGUAGES;

export type RadarRequest = {
  address: string;
  businessType: string; // e.g. "cafecito window", "bakery", "hair salon"
  lang: Lang;
  // Optional fallback if the geocoder can't find the address (used by demo presets)
  lat?: number;
  lon?: number;
};

// What Claude must return. Every item carries a sourceUrl so judges can verify it.
export const BriefSchema = z.object({
  headline: z.string().describe("One sentence: the most important thing for this owner this week"),
  actions: z
    .array(z.object({ text: z.string(), sourceUrl: z.string() }))
    .describe("Exactly 3 concrete things the owner should do this week"),
  newNeighbors: z.array(
    z.object({
      name: z.string(),
      category: z.string(),
      address: z.string(),
      opened: z.string().describe("Date opened, e.g. Dec 11, 2026"),
      isCompetitor: z.boolean(),
      why: z.string().describe("One short line on why it matters to this owner"),
      sourceUrl: z.string(),
    }),
  ),
  thisWeek: z.array(
    z.object({
      kind: z.enum(["event", "closure", "other"]),
      title: z.string(),
      detail: z.string(),
      when: z.string().nullable(),
      sourceUrl: z.string(),
    }),
  ),
  moneyAndRules: z.array(
    z.object({
      kind: z.enum(["grant", "rule", "other"]),
      title: z.string(),
      detail: z.string(),
      deadline: z.string().nullable(),
      sourceUrl: z.string(),
    }),
  ),
});
export type Brief = z.infer<typeof BriefSchema>;

export type RadarResponse =
  | {
      ok: true;
      brief: Brief;
      meta: { lat: number; lon: number; countyRecords: number; webSources: number; seconds: number };
    }
  | { ok: false; error: string };
