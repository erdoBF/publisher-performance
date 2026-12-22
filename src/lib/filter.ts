import type { PublisherName } from "./types";

/** Mirrors config/source-of-truth.json — keep in sync. */
export const DATA_START = "2026-11-28";
export const ALLOWED_PUBLISHERS = new Set<PublisherName>(["FOCUS", "CHIP Store"]);

/**
 * Keep only FOCUS / CHIP Store placements on/after data_start.
 * Never invent publisher membership — names must match the allowlist.
 */
export function isAllowedPublisher(names: string[]): boolean {
  return names.some((n) => ALLOWED_PUBLISHERS.has(n as PublisherName));
}

export function isOnOrAfterDataStart(startDate: string | null | undefined): boolean {
  if (!startDate) return false;
  return startDate >= DATA_START;
}

export function pickAllowedPublishers(names: string[]): PublisherName[] {
  return names.filter((n): n is PublisherName =>
    ALLOWED_PUBLISHERS.has(n as PublisherName)
  );
}
