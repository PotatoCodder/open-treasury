export type TimeframeKey = "7D" | "30D" | "90D" | "ALL";

export type DashboardSectionId =
  | "analytics"
  | "on-chain"
  | "contributions"
  | "cefi-insights";

export type ContributionStatus = "Verified" | "Pending" | "Flagged";

export type ContributionChannel = "Bank Transfer" | "GCash / E-Wallet" | "Maya" | "Treasury Direct";

export type InsightPriority = "High" | "Medium" | "Healthy";

/**
 * Top-level KPI card data for contribution analytics.
 */
export interface DashboardKpi {
  id: string;
  label: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
  subtitle: string;
}

/**
 * Single data point in the contribution trend chart.
 */
export interface ContributionPoint {
  label: string;
  amount: number;
  contributors: number;
}

/**
 * Breakdown of contributions by payment/funding channel.
 */
export interface ChannelBreakdown {
  channel: ContributionChannel;
  amount: number;
  percentage: number;
  transactions: number;
}

/**
 * Individual user contribution record shown in the ledger table.
 */
export interface UserContribution {
  id: string;
  contributorName: string;
  handle: string;
  role: string;
  amount: number;
  sharePercent: number;
  channel: ContributionChannel;
  status: ContributionStatus;
  date: string;
  referenceId: string;
}

/**
 * Centralized finance governance & treasury recommendation item.
 */
export interface CefiInsight {
  id: string;
  title: string;
  category: string;
  priority: InsightPriority;
  summary: string;
  recommendation: string;
  metricBadge: string;
}
