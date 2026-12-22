import { DATA_START } from "./filter";
import type {
  CumulativeSummary,
  SourcePlacement,
  WeeklyRow,
} from "./types";

/** ISO week helpers for Europe/Berlin calendar dates (YYYY-MM-DD). */
export function isoWeekParts(dateStr: string): {
  isoYear: number;
  isoWeek: number;
  weekStart: string;
  weekEnd: string;
} {
  const d = new Date(`${dateStr}T12:00:00`);
  const day = (d.getUTCDay() + 6) % 7; // Mon=0
  const thursday = new Date(d);
  thursday.setUTCDate(d.getUTCDate() - day + 3);
  const isoYear = thursday.getUTCFullYear();
  const yearStart = new Date(Date.UTC(isoYear, 0, 4));
  const yearStartDay = (yearStart.getUTCDay() + 6) % 7;
  const week1Monday = new Date(yearStart);
  week1Monday.setUTCDate(yearStart.getUTCDate() - yearStartDay);
  const isoWeek =
    Math.floor(
      (Date.UTC(thursday.getUTCFullYear(), thursday.getUTCMonth(), thursday.getUTCDate()) -
        Date.UTC(
          week1Monday.getUTCFullYear(),
          week1Monday.getUTCMonth(),
          week1Monday.getUTCDate()
        )) /
        604800000
    ) + 1;

  const monday = new Date(d);
  monday.setUTCDate(d.getUTCDate() - day);
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);

  const fmt = (x: Date) => x.toISOString().slice(0, 10);
  return {
    isoYear,
    isoWeek,
    weekStart: fmt(monday),
    weekEnd: fmt(sunday),
  };
}

export function filterWeek(
  placements: SourcePlacement[],
  weekStart: string,
  weekEnd: string
): SourcePlacement[] {
  return placements.filter(
    (p) => p.startDate >= weekStart && p.startDate <= weekEnd
  );
}

export function toWeeklyRows(placements: SourcePlacement[]): WeeklyRow[] {
  return placements
    .map((p) => ({
      product: p.product,
      publisher: p.publishers[0],
      position: p.positions[0] ?? null,
      channel: p.channel,
      sales: p.sales ?? 0,
      etkp: p.channel === "teaser" ? p.etkp : null,
      openRate: p.channel === "newsletter" ? p.newsletterOpenRate : null,
      db2: p.db2 ?? 0,
      etkpPerformance: p.etkpPerformance,
    }))
    .sort((a, b) => b.sales - a.sales);
}

export function cumulativeSinceDataStart(
  placements: SourcePlacement[]
): CumulativeSummary {
  const inRange = placements.filter((p) => p.startDate >= DATA_START);
  const byProduct = new Map<string, { sales: number; db2: number; etkps: number[] }>();

  for (const p of inRange) {
    const cur = byProduct.get(p.product) ?? { sales: 0, db2: 0, etkps: [] };
    cur.sales += p.sales ?? 0;
    cur.db2 += p.db2 ?? 0;
    if (p.etkp != null) cur.etkps.push(p.etkp);
    byProduct.set(p.product, cur);
  }

  const ranking = [...byProduct.entries()]
    .map(([product, v]) => ({ product, sales: v.sales, db2: v.db2 }))
    .sort((a, b) => b.sales - a.sales);

  const allEtkp = inRange.map((p) => p.etkp).filter((x): x is number => x != null);
  const avgEtkp =
    allEtkp.length === 0
      ? null
      : allEtkp.reduce((a, b) => a + b, 0) / allEtkp.length;

  return {
    totalSales: ranking.reduce((s, r) => s + r.sales, 0),
    totalDb2: ranking.reduce((s, r) => s + r.db2, 0),
    avgEtkp,
    top5BySales: ranking.slice(0, 5),
    ranking,
  };
}
