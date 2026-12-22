/**
 * Local smoke test with fixture data shaped like Airtable records.
 * Does not call Airtable and never writes.
 */
import { runPipeline } from "./run";

const fixtures = [
  {
    id: "recWarmi",
    title: "Ende der Seite CHIP Store Wärmi",
    product: "Wärmi",
    publishers: [{ name: "FOCUS" }],
    positions: [{ name: "Deals Ende der Seite" }],
    startDate: "2026-12-20",
    sales: 105,
    etkp: 2.24,
    db2: 1365,
    etkpPerformance: "Grün",
  },
  {
    id: "recNeck",
    title: "CHIP Store Newsletter Nackenlautsprecher",
    product: "Lenco Nacken-Lautsprecher",
    publishers: [{ name: "CHIP Store" }],
    positions: [{ name: "Newsletter" }],
    startDate: "2026-12-13",
    sales: 17,
    newsletterOpenRate: 6000,
    db2: 714,
  },
  {
    id: "recOtherPublisher",
    title: "Should be dropped",
    product: "X",
    publishers: [{ name: "Stern" }],
    positions: [{ name: "Publisher Home" }],
    startDate: "2026-12-20",
    sales: 999,
  },
  {
    id: "recBeforeStart",
    title: "Before data start",
    product: "Old",
    publishers: [{ name: "FOCUS" }],
    positions: [{ name: "Deals Ende der Seite" }],
    startDate: "2026-11-20",
    sales: 50,
  },
];

const result = await runPipeline({
  dryRun: true,
  asOfDate: "2026-12-22",
  fetchPlacements: async () => fixtures,
});

console.log(
  JSON.stringify(
    {
      runId: result.runId,
      week: `${result.isoYear}-W${result.isoWeek}`,
      weekRange: [result.weekStart, result.weekEnd],
      sourceCount: result.sourceCount,
      weeklySales: result.weekly.reduce((s, r) => s + r.sales, 0),
      weekly: result.weekly,
      top5: result.cumulative.top5BySales,
      totalSales: result.cumulative.totalSales,
    },
    null,
    2
  )
);
