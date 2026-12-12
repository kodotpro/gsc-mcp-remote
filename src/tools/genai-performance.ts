import { boundedText } from "../guardrails.js";
import { fetchAllRows, getDateRange, SearchAnalyticsRow } from "../analytics.js";

/**
 * First date for which Google Search Console exposes scope=generativeAi data
 * (announced 2026-12-09).
 */
export const GENAI_DATA_START = "2026-05-18";

export type GenaiSearchType = "web" | "webMultimodal" | "discover";
export type GenaiDimension = "page" | "country" | "device" | "date";

export interface GenaiPerformanceRow {
  key: string;
  aiClicks: number;
  aiImpressions: number;
  aiCtr: number;
  overallClicks: number;
  overallImpressions: number;
  aiImpressionShare: number;
  aiClickShare: number;
}

export interface GenaiPerformanceTotals {
  aiClicks: number;
  aiImpressions: number;
  aiCtr: number;
  overallClicks: number;
  overallImpressions: number;
  aiImpressionShare: number;
  aiClickShare: number;
}

export interface GenaiPerformanceResult {
  period: { startDate: string; endDate: string };
  dateRangeClamped: boolean;
  clampNote?: string;
  searchType: GenaiSearchType;
  dimension: GenaiDimension;
  totals: GenaiPerformanceTotals;
  rows: GenaiPerformanceRow[];
  totalRows: number;
  summary: string;
}

function pct(numerator: number, denominator: number): number {
  return denominator > 0 ? Math.round((numerator / denominator) * 10000) / 100 : 0;
}

/**
 * Generative AI performance (AI Overviews, AI Mode, Discover AI features)
 * alongside overall Search Console performance for the same period and
 * dimension, so each row carries AI share of impressions and clicks.
 *
 * Google's scope=generativeAi returns clicks, impressions and CTR only
 * (no position, no query dimension), with data starting 2026-05-18.
 */
export async function genaiPerformance(
  days: number = 28,
  searchType: GenaiSearchType = "web",
  dimension: GenaiDimension = "page",
  rowLimit: number = 50,
  siteUrl?: string
): Promise<GenaiPerformanceResult> {
  const requested = getDateRange(days);
  const dateRangeClamped = requested.startDate < GENAI_DATA_START;
  const startDate = dateRangeClamped ? GENAI_DATA_START : requested.startDate;
  const endDate = requested.endDate;
  const clampNote = dateRangeClamped
    ? `Requested start date (${requested.startDate}) is before ${GENAI_DATA_START}, when Search Console generative AI data begins; clamped to ${GENAI_DATA_START}.`
    : undefined;

  const [genaiRows, overallRows] = await Promise.all([
    fetchAllRows(
      {
        startDate,
        endDate,
        dimensions: [dimension],
        type: searchType,
        scope: "generativeAi",
      },
      siteUrl
    ),
    fetchAllRows(
      {
        startDate,
        endDate,
        dimensions: [dimension],
        type: searchType,
        scope: "overall",
      },
      siteUrl
    ),
  ]);

  const totalOverallClicks = overallRows.reduce((sum, r) => sum + r.clicks, 0);
  const totalOverallImpressions = overallRows.reduce((sum, r) => sum + r.impressions, 0);

  if (genaiRows.length === 0) {
    const baseSummary =
      `No generative AI impressions for this property and period (${startDate} to ${endDate}, search_type=${searchType}).`;
    return {
      period: { startDate, endDate },
      dateRangeClamped,
      ...(clampNote ? { clampNote } : {}),
      searchType,
      dimension,
      totals: {
        aiClicks: 0,
        aiImpressions: 0,
        aiCtr: 0,
        overallClicks: totalOverallClicks,
        overallImpressions: totalOverallImpressions,
        aiImpressionShare: 0,
        aiClickShare: 0,
      },
      rows: [],
      totalRows: 0,
      summary: clampNote ? `${baseSummary} ${clampNote}` : baseSummary,
    };
  }

  const totalAiClicks = genaiRows.reduce((sum, r) => sum + r.clicks, 0);
  const totalAiImpressions = genaiRows.reduce((sum, r) => sum + r.impressions, 0);

  const overallByKey = new Map<string, SearchAnalyticsRow>();
  for (const r of overallRows) {
    overallByKey.set(r.keys[0] ?? "", r);
  }

  const combined: GenaiPerformanceRow[] = genaiRows.map((r) => {
    const rawKey = r.keys[0] ?? "";
    const overall = overallByKey.get(rawKey);
    const overallClicks = overall?.clicks ?? 0;
    const overallImpressions = overall?.impressions ?? 0;
    return {
      key: boundedText(rawKey, 500),
      aiClicks: r.clicks,
      aiImpressions: r.impressions,
      aiCtr: Math.round(r.ctr * 10000) / 100,
      overallClicks,
      overallImpressions,
      aiImpressionShare: pct(r.impressions, overallImpressions),
      aiClickShare: pct(r.clicks, overallClicks),
    };
  });

  if (dimension === "date") {
    combined.sort((a, b) => a.key.localeCompare(b.key));
  } else {
    combined.sort((a, b) => b.aiImpressions - a.aiImpressions || b.aiClicks - a.aiClicks);
  }

  const limit = Math.max(1, Math.min(500, Math.floor(rowLimit) || 50));
  const totals: GenaiPerformanceTotals = {
    aiClicks: totalAiClicks,
    aiImpressions: totalAiImpressions,
    aiCtr: pct(totalAiClicks, totalAiImpressions),
    overallClicks: totalOverallClicks,
    overallImpressions: totalOverallImpressions,
    aiImpressionShare: pct(totalAiImpressions, totalOverallImpressions),
    aiClickShare: pct(totalAiClicks, totalOverallClicks),
  };

  const baseSummary =
    `${totalAiClicks} generative AI clicks and ${totalAiImpressions} impressions ` +
    `(${totals.aiCtr}% CTR; ${totals.aiImpressionShare}% of overall impressions, ${totals.aiClickShare}% of overall clicks) ` +
    `for ${startDate} to ${endDate} (search_type=${searchType}, dimension=${dimension}).`;

  return {
    period: { startDate, endDate },
    dateRangeClamped,
    ...(clampNote ? { clampNote } : {}),
    searchType,
    dimension,
    totals,
    rows: combined.slice(0, limit),
    totalRows: combined.length,
    summary: clampNote ? `${baseSummary} ${clampNote}` : baseSummary,
  };
}
