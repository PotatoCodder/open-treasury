import type {
  CefiInsight,
  ChannelBreakdown,
  ContributionPoint,
  DashboardKpi,
  TimeframeKey,
  UserContribution,
} from "../types/dashboard.types";

/**
 * Formats a numeric amount in Philippine Pesos (`₱`).
 */
export function formatPhp(amount: number, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits,
  }).format(amount);
}

export const DASHBOARD_KPIS: DashboardKpi[] = [
  {
    id: "total-pool",
    label: "Total Treasury Pool",
    value: formatPhp(2485000),
    change: "+14.2%",
    trend: "up",
    subtitle: "vs. previous 30-day cycle",
  },
  {
    id: "active-contributors",
    label: "Active Contributors",
    value: "48",
    change: "+6",
    trend: "up",
    subtitle: "verified member accounts",
  },
  {
    id: "average-contribution",
    label: "Avg. User Contribution",
    value: formatPhp(51771),
    change: "+4.8%",
    trend: "up",
    subtitle: "per active member",
  },
  {
    id: "reserve-coverage",
    label: "Reserve Coverage Ratio",
    value: "100.0%",
    change: "Reconciled",
    trend: "neutral",
    subtitle: "1:1 central ledger backing",
  },
];

export const CONTRIBUTION_TRENDS: Record<TimeframeKey, ContributionPoint[]> = {
  "7D": [
    { label: "Mon", amount: 64000, contributors: 9 },
    { label: "Tue", amount: 82500, contributors: 12 },
    { label: "Wed", amount: 71000, contributors: 10 },
    { label: "Thu", amount: 115000, contributors: 16 },
    { label: "Fri", amount: 142000, contributors: 21 },
    { label: "Sat", amount: 96000, contributors: 13 },
    { label: "Sun", amount: 118500, contributors: 15 },
  ],
  "30D": [
    { label: "Wk 1", amount: 465000, contributors: 31 },
    { label: "Wk 2", amount: 540000, contributors: 36 },
    { label: "Wk 3", amount: 688000, contributors: 42 },
    { label: "Wk 4", amount: 792000, contributors: 48 },
  ],
  "90D": [
    { label: "Oct", amount: 1620000, contributors: 35 },
    { label: "Nov", amount: 2175000, contributors: 42 },
    { label: "Dec", amount: 2485000, contributors: 48 },
  ],
  ALL: [
    { label: "Q1", amount: 980000, contributors: 18 },
    { label: "Q2", amount: 1450000, contributors: 27 },
    { label: "Q3", amount: 1940000, contributors: 38 },
    { label: "Q4", amount: 2485000, contributors: 48 },
  ],
};

export const CHANNEL_BREAKDOWN: ChannelBreakdown[] = [
  {
    channel: "Bank Transfer",
    amount: 1292200,
    percentage: 52,
    transactions: 28,
  },
  {
    channel: "GCash / E-Wallet",
    amount: 646100,
    percentage: 26,
    transactions: 41,
  },
  {
    channel: "Maya",
    amount: 347900,
    percentage: 14,
    transactions: 19,
  },
  {
    channel: "Treasury Direct",
    amount: 198800,
    percentage: 8,
    transactions: 6,
  },
];

export const USER_CONTRIBUTIONS: UserContribution[] = [
  {
    id: "contrib-01",
    contributorName: "Camille Reyes",
    handle: "@creyes",
    role: "Core Member",
    amount: 250000,
    sharePercent: 10.1,
    channel: "Bank Transfer",
    status: "Verified",
    date: "Dec 21, 2026 · 10:42 AM",
    referenceId: "OT-2026-8841",
  },
  {
    id: "contrib-02",
    contributorName: "Marco Villanueva",
    handle: "@mvillanueva",
    role: "Treasury Lead",
    amount: 185000,
    sharePercent: 7.4,
    channel: "Treasury Direct",
    status: "Verified",
    date: "Dec 20, 2026 · 04:15 PM",
    referenceId: "OT-2026-8837",
  },
  {
    id: "contrib-03",
    contributorName: "Sofia Bautista",
    handle: "@sbautista",
    role: "Contributor",
    amount: 120000,
    sharePercent: 4.8,
    channel: "GCash / E-Wallet",
    status: "Verified",
    date: "Dec 20, 2026 · 01:08 PM",
    referenceId: "OT-2026-8829",
  },
  {
    id: "contrib-04",
    contributorName: "Rafael Mendoza",
    handle: "@rmendoza",
    role: "Contributor",
    amount: 95000,
    sharePercent: 3.8,
    channel: "Bank Transfer",
    status: "Pending",
    date: "Dec 19, 2026 · 06:50 PM",
    referenceId: "OT-2026-8821",
  },
  {
    id: "contrib-05",
    contributorName: "Bianca Lim",
    handle: "@blim",
    role: "Auditor",
    amount: 75000,
    sharePercent: 3.0,
    channel: "Maya",
    status: "Verified",
    date: "Dec 19, 2026 · 11:22 AM",
    referenceId: "OT-2026-8814",
  },
  {
    id: "contrib-06",
    contributorName: "Daniel Santos",
    handle: "@dsantos",
    role: "Contributor",
    amount: 45000,
    sharePercent: 1.8,
    channel: "GCash / E-Wallet",
    status: "Flagged",
    date: "Dec 18, 2026 · 09:05 PM",
    referenceId: "OT-2026-8802",
  },
  {
    id: "contrib-07",
    contributorName: "Andrea Cruz",
    handle: "@acruz",
    role: "Contributor",
    amount: 60000,
    sharePercent: 2.4,
    channel: "Bank Transfer",
    status: "Verified",
    date: "Dec 18, 2026 · 02:30 PM",
    referenceId: "OT-2026-8795",
  },
];

export const CEFI_INSIGHTS: CefiInsight[] = [
  {
    id: "cefi-dual-control",
    title: "Enforce Dual-Control Approvals",
    category: "Access Governance",
    priority: "High",
    summary:
      "Single-admin payouts create custody risk in centralized treasuries.",
    recommendation:
      "Require 2-of-3 signer approval on any disbursement above ₱100,000 before bank or e-wallet settlement.",
    metricBadge: "Threshold: ₱100,000",
  },
  {
    id: "cefi-reconciliation",
    title: "Automate Daily Reserve Reconciliation",
    category: "Solvency & Reserves",
    priority: "Healthy",
    summary:
      "Centralized balances match recorded member contributions at 100.0% coverage.",
    recommendation:
      "Schedule nightly bank/e-wallet statement checks to flag unmatched deposits within 24 hours.",
    metricBadge: "1:1 Backed",
  },
  {
    id: "cefi-concentration",
    title: "Monitor Channel & Contributor Concentration",
    category: "Risk Management",
    priority: "Medium",
    summary:
      "52% of total funds currently flow through a single bank transfer rail.",
    recommendation:
      "Cap single-custodian exposure below 40% and maintain a secondary settlement account for liquidity.",
    metricBadge: "52% Bank Rail",
  },
  {
    id: "cefi-audit-export",
    title: "Publish Verifiable Fee & Audit Statements",
    category: "Transparency",
    priority: "Medium",
    summary:
      "One flagged entry (OT-2026-8802) is awaiting receipt verification.",
    recommendation:
      "Separate principal contributions from platform fees and generate signed monthly CSV/PDF audit snapshots.",
    metricBadge: "1 Flagged Entry",
  },
];
