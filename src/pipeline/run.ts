/**
 * Orchestrates the four pipeline steps.
 *
 * IMPORTANT: This module must never update KPI fields on the source table.
 * Writes (when enabled) go only to the snapshot target in config/source-of-truth.json.
 */

import {
  cumulativeSinceDataStart,
  filterWeek,
  isoWeekParts,
  toWeeklyRows,
} from "../lib/aggregate";
import { isOnOrAfterDataStart } from "../lib/filter";
import {
  normalizePlacement,
  type RawAirtablePlacement,
} from "../lib/normalize";
import type { PipelineResult, SourcePlacement } from "../lib/types";

export type RunOptions = {
  /** When true (default), no Airtable writes are performed. */
  dryRun?: boolean;
  /** Anchor date for "previous ISO week" (YYYY-MM-DD). Defaults to today UTC date. */
  asOfDate?: string;
  fetchPlacements: () => Promise<RawAirtablePlacement[]>;
  writeSnapshots?: (result: PipelineResult, rows: SourcePlacement[]) => Promise<void>;
};

function previousIsoWeek(asOfDate: string): {
  isoYear: number;
  isoWeek: number;
  weekStart: string;
  weekEnd: string;
} {
  const d = new Date(`${asOfDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 7);
  return isoWeekParts(d.toISOString().slice(0, 10));
}

export async function runPipeline(options: RunOptions): Promise<PipelineResult> {
  const dryRun = options.dryRun !== false;
  const asOf = options.asOfDate ?? new Date().toISOString().slice(0, 10);
  const week = previousIsoWeek(asOf);
  const runId = `run_${asOf}_${week.isoYear}W${String(week.isoWeek).padStart(2, "0")}`;

  // 01 Abruf
  const raw = await options.fetchPlacements();

  // 02 Normalisieren + Allowlist / data_start
  const placements: SourcePlacement[] = [];
  for (const r of raw) {
    const n = normalizePlacement(r);
    if (!n) continue;
    if (!isOnOrAfterDataStart(n.startDate)) continue;
    placements.push(n);
  }

  // 03 Auswerten
  const weekPlacements = filterWeek(placements, week.weekStart, week.weekEnd);
  const result: PipelineResult = {
    runId,
    isoYear: week.isoYear,
    isoWeek: week.isoWeek,
    weekStart: week.weekStart,
    weekEnd: week.weekEnd,
    weekly: toWeeklyRows(weekPlacements),
    cumulative: cumulativeSinceDataStart(placements),
    sourceCount: placements.length,
  };

  // 04 Schreiben (nur wenn freigegeben und nicht dry-run)
  if (!dryRun && options.writeSnapshots) {
    await options.writeSnapshots(result, weekPlacements);
  }

  return result;
}
