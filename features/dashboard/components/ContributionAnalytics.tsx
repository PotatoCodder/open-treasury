"use client";

import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, CheckCircle2 } from "lucide-react";

import {
  CHANNEL_BREAKDOWN,
  CONTRIBUTION_TRENDS,
  DASHBOARD_KPIS,
  formatPhp,
} from "../data/dashboardData";
import type { TimeframeKey } from "../types/dashboard.types";

const TIMEFRAMES: TimeframeKey[] = ["7D", "30D", "90D", "ALL"];

interface ContributionAnalyticsProps {
  /** Thickens the card borders when selected from the sidebar menu. */
  isHighlighted?: boolean;
}

/**
 * 2x2 white-surface analytics bento grid:
 * Row 1: Total Treasury Pool (+ reserve status) & Active Contributors (+ avg contribution)
 * Row 2: Interactive User Contribution Volume chart & Channel Distribution breakdown
 */
export function ContributionAnalytics({
  isHighlighted = false,
}: ContributionAnalyticsProps) {
  const [timeframe, setTimeframe] = useState<TimeframeKey>("7D");
  const points = CONTRIBUTION_TRENDS[timeframe];
  const maxAmount = Math.max(...points.map((p) => p.amount), 1);
  const periodTotal = points.reduce((sum, p) => sum + p.amount, 0);

  const [totalPool, activeContributors, avgContribution, reserveCoverage] =
    DASHBOARD_KPIS;

  const cardHighlightClass = isHighlighted
    ? "border-[#111B2E] ring-2 ring-[#111B2E]"
    : "border-neutral-200 hover:border-neutral-300";

  return (
    <div id="analytics" className="scroll-mt-20 grid grid-cols-1 gap-5 md:grid-cols-2">
      {/* Box 1 (Top-Left): Total Treasury Pool + Reserve Coverage */}
      <div
        className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition-all duration-200 sm:p-6 ${cardHighlightClass}`}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold tracking-wider text-neutral-500 uppercase">
            {totalPool.label}
          </p>
          <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200">
            {totalPool.trend === "up" && (
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            )}
            {totalPool.trend === "down" && (
              <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
            )}
            {totalPool.change}
          </span>
        </div>

        <div className="mt-4">
          <p className="font-mono text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
            {totalPool.value}
          </p>
          <p className="mt-1 text-xs text-neutral-500">{totalPool.subtitle}</p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-neutral-100 pt-3.5 text-xs">
          <span className="text-neutral-500">{reserveCoverage.label}</span>
          <span className="inline-flex items-center gap-1 font-mono font-semibold text-neutral-900">
            <CheckCircle2
              className="h-3.5 w-3.5 text-emerald-600"
              aria-hidden="true"
            />
            {reserveCoverage.value} · {reserveCoverage.change}
          </span>
        </div>
      </div>

      {/* Box 2 (Top-Right): Active Contributors + Average Contribution */}
      <div
        className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition-all duration-200 sm:p-6 ${cardHighlightClass}`}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold tracking-wider text-neutral-500 uppercase">
            {activeContributors.label}
          </p>
          <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200">
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            {activeContributors.change}
          </span>
        </div>

        <div className="mt-4">
          <p className="font-mono text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
            {activeContributors.value}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            {activeContributors.subtitle}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-neutral-100 pt-3.5 text-xs">
          <span className="text-neutral-500">{avgContribution.label}</span>
          <span className="font-mono font-semibold text-neutral-900">
            {avgContribution.value}{" "}
            <span className="text-emerald-700">({avgContribution.change})</span>
          </span>
        </div>
      </div>

      {/* Box 3 (Bottom-Left): User Contribution Volume Bar Chart */}
      <div
        className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition-all duration-200 sm:p-6 ${cardHighlightClass}`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-100 pb-4">
          <div>
            <h2 className="text-sm font-semibold text-neutral-950 sm:text-base">
              User Contribution Volume
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Total:{" "}
              <span className="font-mono font-semibold text-neutral-900">
                {formatPhp(periodTotal)}
              </span>
            </p>
          </div>

          <div
            role="group"
            aria-label="Select analytics timeframe"
            className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5"
          >
            {TIMEFRAMES.map((key) => {
              const active = key === timeframe;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTimeframe(key)}
                  className={`rounded-md px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                    active
                      ? "bg-[#111B2E] text-white"
                      : "text-neutral-600 hover:text-[#111B2E]"
                  }`}
                >
                  {key}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex h-52 items-end gap-2.5 pt-6 sm:gap-3.5">
          {points.map((point) => {
            const heightPercent = Math.max(
              Math.round((point.amount / maxAmount) * 100),
              10
            );
            return (
              <div
                key={point.label}
                className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <div className="relative flex w-full flex-1 items-end justify-center">
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className="w-full max-w-9 rounded-t-md bg-[#111B2E] transition-all duration-300 group-hover:bg-[#1e3256]"
                  />
                  <span className="pointer-events-none absolute -top-7 hidden rounded-md bg-[#111B2E] px-2 py-0.5 font-mono text-[10px] whitespace-nowrap text-white shadow-sm group-hover:block">
                    {formatPhp(point.amount)}
                  </span>
                </div>
                <div className="text-center">
                  <p className="font-mono text-[11px] font-medium text-neutral-800">
                    {point.label}
                  </p>
                  <p className="text-[10px] text-neutral-400">
                    {point.contributors}u
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Box 4 (Bottom-Right): Channel Distribution */}
      <div
        className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition-all duration-200 sm:p-6 ${cardHighlightClass}`}
      >
        <div className="border-b border-neutral-100 pb-4">
          <h2 className="text-sm font-semibold text-neutral-950 sm:text-base">
            Channel Distribution
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500">
            Incoming PHP contributions by payment rail
          </p>
        </div>

        <div className="mt-5 space-y-4">
          {CHANNEL_BREAKDOWN.map((item) => (
            <div key={item.channel} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-neutral-900">
                  {item.channel}
                </span>
                <span className="font-mono text-neutral-800">
                  {formatPhp(item.amount)}{" "}
                  <span className="text-neutral-400">({item.percentage}%)</span>
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                <div
                  style={{ width: `${item.percentage}%` }}
                  className="h-full rounded-full bg-[#111B2E]"
                />
              </div>
              <p className="text-[11px] text-neutral-500">
                {item.transactions} recorded transactions
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
