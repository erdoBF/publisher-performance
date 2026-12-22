/** Shared types for the publisher-performance pipeline. */

export type PublisherName = "FOCUS" | "CHIP Store";
export type Channel = "teaser" | "newsletter";
export type EtkpPerformance = "Grün" | "Gelb" | "Rot" | "Keine Daten";

export type SourcePlacement = {
  sourceRecordId: string;
  title: string;
  productRaw: string | null;
  product: string;
  publishers: PublisherName[];
  positions: string[];
  channel: Channel;
  startDate: string; // YYYY-MM-DD
  endDate: string | null;
  adImpressions: number | null;
  newsletterOpenRate: number | null;
  sales: number | null;
  margin: number | null;
  durationSeconds: number | null;
  db2: number | null;
  db2PerHour: number | null;
  etkp: number | null;
  etkpPerformance: EtkpPerformance | null;
};

export type WeeklyRow = {
  product: string;
  publisher: PublisherName;
  position: string | null;
  channel: Channel;
  sales: number;
  etkp: number | null;
  openRate: number | null;
  db2: number;
  etkpPerformance: EtkpPerformance | null;
};

export type CumulativeSummary = {
  totalSales: number;
  totalDb2: number;
  avgEtkp: number | null;
  top5BySales: Array<{ product: string; sales: number; db2: number }>;
  ranking: Array<{ product: string; sales: number; db2: number }>;
};

export type PipelineResult = {
  runId: string;
  isoYear: number;
  isoWeek: number;
  weekStart: string;
  weekEnd: string;
  weekly: WeeklyRow[];
  cumulative: CumulativeSummary;
  sourceCount: number;
};
