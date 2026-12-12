import type { searchconsole_v1 } from "googleapis";
import { getSearchConsoleClient, resolveSiteUrl } from "./auth.js";
import { googleFetchLimiter } from "./concurrency.js";
import { withGoogleRetry } from "./google-errors.js";

export type SearchAnalyticsType =
  | "web"
  | "webMultimodal"
  | "image"
  | "video"
  | "news"
  | "discover"
  | "googleNews";

export type SearchAnalyticsScope = "overall" | "generativeAi";

/**
 * googleapis 191 does not yet declare `scope` on Schema$SearchAnalyticsQueryRequest;
 * the field passes through at runtime.
 */
type SearchAnalyticsQueryRequestBody = searchconsole_v1.Schema$SearchAnalyticsQueryRequest & {
  scope?: SearchAnalyticsScope;
};

export interface SearchAnalyticsRow {
  keys: string[];
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  /** False when the API omitted `position` (e.g. `scope: "generativeAi"`). */
  hasPosition?: boolean;
}

export interface QueryParams {
  startDate: string;
  endDate: string;
  dimensions: string[];
  dimensionFilterGroups?: Array<{
    filters: Array<{
      dimension: string;
      operator: string;
      expression: string;
    }>;
  }>;
  rowLimit?: number;
  // GSC Search Analytics `type` filter. Values: web (default), webMultimodal,
  // image, video, news, discover, googleNews.
  type?: SearchAnalyticsType;
  // GSC Search Analytics `scope` filter: overall (default) or generativeAi
  // (AI Overviews, AI Mode, Discover AI features only).
  scope?: SearchAnalyticsScope;
  /** Hard ceiling on accumulated rows; defaults to MAX_TOTAL_ROWS. */
  maxTotalRows?: number;
}

/**
 * Ceiling on rows held in memory by one call.
 *
 * Pagination used to run until Google ran out of rows, accumulating every one
 * in an array. A high-cardinality query (query+page dimensions over 16 months)
 * can return hundreds of thousands of rows, and on a shared host that is
 * enough to take the whole process — and every other tenant — down. Callers
 * that legitimately need more can raise it per call. fetchRows reports when a
 * cut happened, but most tools call fetchAllRows, which discards that flag, so
 * their responses do not yet say so; raise the ceiling for large properties.
 *
 * Why 25,000 and not more. Measured on the default container (384 MB heap):
 * 100,000 rows cost ~24 MB as objects, plus ~44 MB transient while the tool
 * serialises its result to JSON — roughly 68 MB for a single query, so four
 * concurrent ones came within reach of the ceiling. At 25,000 the same query
 * costs ~17 MB all-in, which is four times the headroom. It also shortens the
 * event-loop stall: serialising a huge payload is CPU-bound and synchronous,
 * so on a shared 2-vCPU host one enormous query made every other tenant wait.
 *
 * 25,000 is still far more than an analysis question needs — Google's own
 * per-page maximum is 25,000. Raise GSC_MAX_TOTAL_ROWS on a box with memory to
 * spare.
 */
export const MAX_TOTAL_ROWS = Number(process.env.GSC_MAX_TOTAL_ROWS ?? 25000);

/** Set when the last fetchAllRows call stopped early. */
export interface RowFetchResult {
  rows: SearchAnalyticsRow[];
  truncated: boolean;
  limit: number;
}

function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

export function getDateRange(days: number): { startDate: string; endDate: string } {
  const end = new Date();
  end.setDate(end.getDate() - 1); // yesterday (latest available)
  const start = new Date(end);
  start.setDate(start.getDate() - days + 1);
  return {
    startDate: formatDate(start),
    endDate: formatDate(end),
  };
}

export function getPriorDateRange(days: number): { startDate: string; endDate: string } {
  const currentEnd = new Date();
  currentEnd.setDate(currentEnd.getDate() - 1);
  const currentStart = new Date(currentEnd);
  currentStart.setDate(currentStart.getDate() - days + 1);

  const priorEnd = new Date(currentStart);
  priorEnd.setDate(priorEnd.getDate() - 1);
  const priorStart = new Date(priorEnd);
  priorStart.setDate(priorStart.getDate() - days + 1);

  return {
    startDate: formatDate(priorStart),
    endDate: formatDate(priorEnd),
  };
}

/**
 * Fetches all rows from the Search Analytics API with automatic pagination.
 * Uses dataState: 'all' so data matches the GSC dashboard exactly.
 */
export async function fetchAllRows(params: QueryParams, siteUrlOverride?: string): Promise<SearchAnalyticsRow[]> {
  const { rows } = await fetchRows(params, siteUrlOverride);
  return rows;
}

/**
 * Same fetch, but reports whether the row ceiling cut the result short.
 * Tools that surface totals should prefer this and pass the flag on.
 */
export async function fetchRows(params: QueryParams, siteUrlOverride?: string): Promise<RowFetchResult> {
  const client = await getSearchConsoleClient();
  const siteUrl = resolveSiteUrl(siteUrlOverride);
  const allRows: SearchAnalyticsRow[] = [];
  const maxTotal = Math.max(1, params.maxTotalRows ?? MAX_TOTAL_ROWS);
  const pageSize = Math.min(params.rowLimit || 25000, maxTotal);
  let startRow = 0;
  let truncated = false;

  while (true) {
    // One permit per page, released before the rows are processed. Bounds how
    // many ~17 MB row sets can exist at once across every concurrent tool
    // call, including generate_report's six parallel sub-tools.
    // The retry wraps the limiter, not the other way round: a call waiting out
    // its backoff must not sit on a permit other tenants could be using.
    const requestBody: SearchAnalyticsQueryRequestBody = {
      startDate: params.startDate,
      endDate: params.endDate,
      dimensions: params.dimensions,
      dimensionFilterGroups: params.dimensionFilterGroups,
      rowLimit: pageSize,
      startRow,
      dataState: "all",
      // Pass through the type and scope filters when provided. Both default
      // server-side (`web` and `overall`) when omitted, matching prior behaviour.
      ...(params.type ? { type: params.type } : {}),
      ...(params.scope ? { scope: params.scope } : {}),
    };
    const response = await withGoogleRetry(() => googleFetchLimiter(() => client.searchanalytics.query({
      siteUrl,
      requestBody,
    })));

    const rows = response.data.rows;
    if (!rows || rows.length === 0) break;

    for (const row of rows) {
      allRows.push({
        keys: row.keys || [],
        clicks: row.clicks || 0,
        impressions: row.impressions || 0,
        ctr: row.ctr || 0,
        position: row.position || 0,
        hasPosition: typeof row.position === "number",
      });
    }

    if (allRows.length >= maxTotal) {
      // Stop before the next page rather than after it: the point is to bound
      // peak memory, not to report a tidy number.
      truncated = allRows.length > maxTotal || rows.length === pageSize;
      allRows.length = Math.min(allRows.length, maxTotal);
      break;
    }
    if (rows.length < pageSize) break;
    startRow += pageSize;
  }

  return { rows: allRows, truncated, limit: maxTotal };
}
