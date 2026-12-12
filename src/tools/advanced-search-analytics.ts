import {
  fetchAllRows,
  getDateRange,
  SearchAnalyticsRow,
  SearchAnalyticsScope,
  SearchAnalyticsType,
} from "../analytics.js";

interface Filter {
  dimension: string;
  operator: string;
  expression: string;
}

interface AdvancedSearchRow {
  keys: string[];
  clicks: number;
  impressions: number;
  ctr: number;
  position?: number;
}

interface AdvancedSearchResult {
  rows: AdvancedSearchRow[];
  totalRows: number;
  dimensions: string[];
  period: { startDate: string; endDate: string };
  filtersApplied: Filter[];
  searchType: string;
  scope: SearchAnalyticsScope;
}

const GENAI_SUPPORTED_TYPES = new Set<SearchAnalyticsType>(["web", "webMultimodal", "discover"]);

export async function advancedSearchAnalytics(
  days: number = 28,
  dimensions: string[] = ["query"],
  filters: Filter[] = [],
  rowLimit: number = 100,
  orderBy: string = "clicks",
  orderDirection: string = "descending",
  siteUrl?: string,
  searchType?: SearchAnalyticsType,
  scope?: SearchAnalyticsScope
): Promise<AdvancedSearchResult> {
  const effectiveSearchType: SearchAnalyticsType = searchType || "web";
  const effectiveScope: SearchAnalyticsScope = scope || "overall";

  if (effectiveScope === "generativeAi") {
    if (!GENAI_SUPPORTED_TYPES.has(effectiveSearchType)) {
      throw new Error(
        `scope="generativeAi" is only supported when search_type is "web", "webMultimodal", or "discover" (got "${effectiveSearchType}").`
      );
    }
    if (dimensions.includes("query") || filters.some((f) => f.dimension === "query")) {
      throw new Error(
        `scope="generativeAi" does not support the "query" dimension or query filters. Use page, country, device, or date instead (or genai_conversation_queries for query-level AI traces).`
      );
    }
    if (orderBy === "position") {
      throw new Error(
        `scope="generativeAi" does not return position data, so order_by="position" is not valid. Use clicks, impressions, or ctr.`
      );
    }
  }

  const { startDate, endDate } = getDateRange(days);

  // Build dimension filter groups from user-provided filters
  const dimensionFilterGroups = filters.length > 0
    ? [{
        filters: filters.map((f) => ({
          dimension: f.dimension,
          operator: f.operator,
          expression: f.expression,
        })),
      }]
    : undefined;

  const rows = await fetchAllRows(
    {
      startDate,
      endDate,
      dimensions,
      dimensionFilterGroups,
      type: searchType,
      scope,
    },
    siteUrl
  );

  // Sort
  const sortKey = orderBy as keyof SearchAnalyticsRow;
  const multiplier = orderDirection === "ascending" ? 1 : -1;
  rows.sort((a, b) => {
    const aVal = typeof a[sortKey] === "number" ? (a[sortKey] as number) : 0;
    const bVal = typeof b[sortKey] === "number" ? (b[sortKey] as number) : 0;
    return (aVal - bVal) * multiplier;
  });

  const limited = rows.slice(0, Math.min(rowLimit, 500));

  return {
    rows: limited.map((r) => {
      const base: AdvancedSearchRow = {
        keys: r.keys,
        clicks: r.clicks,
        impressions: r.impressions,
        ctr: Math.round(r.ctr * 10000) / 100,
      };
      if (effectiveScope !== "generativeAi" && r.hasPosition !== false) {
        base.position = Math.round(r.position * 10) / 10;
      }
      return base;
    }),
    totalRows: rows.length,
    dimensions,
    period: { startDate, endDate },
    filtersApplied: filters,
    searchType: effectiveSearchType,
    scope: effectiveScope,
  };
}
