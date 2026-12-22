import type { Channel, PublisherName, SourcePlacement } from "./types";
import { pickAllowedPublishers } from "./filter";

/** Mirrors schemas/field-map.json → product_aliases */
const PRODUCT_ALIASES: Record<string, string> = {
  "Lenco Nacken-Lautsprecher": "Lenco Nackenlautsprecher",
  Nackenlautsprecher: "Lenco Nackenlautsprecher",
  "Unold Raclette mit Dunstabzug": "Unold Raclette",
  "Soundbar Comfort": "Soundbar",
};

export function normalizeProductName(
  productField: string | null | undefined,
  title: string
): string {
  const raw = (productField?.trim() || title.trim()).replace(/\s+/g, " ");
  return PRODUCT_ALIASES[raw] ?? raw;
}

export function resolveChannel(
  publishers: PublisherName[],
  positions: string[]
): Channel {
  if (positions.includes("Newsletter") || publishers.includes("CHIP Store")) {
    return "newsletter";
  }
  return "teaser";
}

export type RawAirtablePlacement = {
  id: string;
  title?: string;
  product?: string | null;
  publishers?: Array<{ name: string } | string>;
  positions?: Array<{ name: string } | string>;
  startDate?: string | null;
  endDate?: string | null;
  adImpressions?: number | null;
  newsletterOpenRate?: number | null;
  sales?: number | null;
  margin?: number | null;
  durationSeconds?: number | null;
  db2?: number | null;
  db2PerHour?: number | null;
  etkp?: number | null;
  etkpPerformance?: string | null;
};

function namesOf(
  values: Array<{ name: string } | string> | undefined
): string[] {
  if (!values) return [];
  return values.map((v) => (typeof v === "string" ? v : v.name));
}

/**
 * Map a raw Airtable record into a typed placement.
 * Does not write anything. Drops disallowed publishers via pickAllowedPublishers.
 */
export function normalizePlacement(
  raw: RawAirtablePlacement
): SourcePlacement | null {
  const publishers = pickAllowedPublishers(namesOf(raw.publishers));
  if (publishers.length === 0) return null;
  if (!raw.startDate) return null;

  const positions = namesOf(raw.positions);
  const title = raw.title ?? "";
  const product = normalizeProductName(raw.product, title);
  const channel = resolveChannel(publishers, positions);

  return {
    sourceRecordId: raw.id,
    title,
    productRaw: raw.product ?? null,
    product,
    publishers,
    positions,
    channel,
    startDate: raw.startDate,
    endDate: raw.endDate ?? null,
    adImpressions: raw.adImpressions ?? null,
    newsletterOpenRate: raw.newsletterOpenRate ?? null,
    sales: raw.sales ?? null,
    margin: raw.margin ?? null,
    durationSeconds: raw.durationSeconds ?? null,
    db2: raw.db2 ?? null,
    db2PerHour: raw.db2PerHour ?? null,
    etkp: raw.etkp ?? null,
    etkpPerformance: (raw.etkpPerformance as SourcePlacement["etkpPerformance"]) ?? null,
  };
}
