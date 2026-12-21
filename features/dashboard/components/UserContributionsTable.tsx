"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { formatPhp, USER_CONTRIBUTIONS } from "../data/dashboardData";
import type { ContributionStatus } from "../types/dashboard.types";

type StatusFilter = "All" | ContributionStatus;

const STATUS_FILTERS: StatusFilter[] = ["All", "Verified", "Pending", "Flagged"];

const STATUS_BADGE_STYLES: Record<ContributionStatus, string> = {
  Verified: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Pending: "border-amber-200 bg-amber-50 text-amber-700",
  Flagged: "border-rose-200 bg-rose-50 text-rose-700",
};

interface UserContributionsTableProps {
  /** Thickens the card border when selected from the sidebar menu. */
  isHighlighted?: boolean;
}

/**
 * Searchable and filterable white-surface ledger table displaying individual user contributions.
 */
export function UserContributionsTable({
  isHighlighted = false,
}: UserContributionsTableProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  const filteredContributions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return USER_CONTRIBUTIONS.filter((item) => {
      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      if (!matchesStatus) return false;
      if (!normalizedQuery) return true;

      return (
        item.contributorName.toLowerCase().includes(normalizedQuery) ||
        item.handle.toLowerCase().includes(normalizedQuery) ||
        item.referenceId.toLowerCase().includes(normalizedQuery) ||
        item.channel.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [query, statusFilter]);

  return (
    <section
      id="contributions"
      className={`scroll-mt-20 rounded-2xl border bg-white p-5 shadow-xs transition-all duration-200 sm:p-6 ${
        isHighlighted
          ? "border-[#111B2E] ring-2 ring-[#111B2E]"
          : "border-neutral-200"
      }`}
    >
      {/* Header + Controls */}
      <div className="flex flex-col justify-between gap-4 border-b border-neutral-100 pb-5 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-base font-semibold text-neutral-950 sm:text-lg">
            User Contributions
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500">
            Individual member deposits, pool share, and verification status
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, @handle, or ref..."
              aria-label="Search user contributions"
              className="min-h-10 w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2 pr-3 pl-9 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-400 focus:bg-white focus:outline-none sm:w-64"
            />
          </div>

          <div
            role="group"
            aria-label="Filter contributions by status"
            className="inline-flex w-fit rounded-lg border border-neutral-200 bg-neutral-50 p-1"
          >
            {STATUS_FILTERS.map((status) => {
              const active = status === statusFilter;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#111B2E] text-white"
                      : "text-neutral-600 hover:text-[#111B2E]"
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="mt-4 hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-xs font-semibold tracking-wider text-neutral-500 uppercase">
              <th className="py-3 pr-4">Contributor</th>
              <th className="px-4 py-3">Channel</th>
              <th className="px-4 py-3 text-right">Amount (PHP)</th>
              <th className="px-4 py-3 text-right">Pool Share</th>
              <th className="px-4 py-3">Status</th>
              <th className="py-3 pl-4 text-right">Reference</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {filteredContributions.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-10 text-center text-sm text-neutral-500"
                >
                  No contributions match your current filter.
                </td>
              </tr>
            ) : (
              filteredContributions.map((item) => (
                <tr
                  key={item.id}
                  className="transition-colors hover:bg-neutral-50"
                >
                  <td className="py-3.5 pr-4">
                    <div className="font-medium text-neutral-950">
                      {item.contributorName}
                    </div>
                    <div className="text-xs text-neutral-500">
                      {item.handle} · {item.role}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-neutral-700">
                    {item.channel}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-semibold text-neutral-950">
                    {formatPhp(item.amount, 2)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-neutral-600">
                    {item.sharePercent.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE_STYLES[item.status]}`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3.5 pl-4 text-right">
                    <div className="font-mono text-xs font-medium text-neutral-800">
                      {item.referenceId}
                    </div>
                    <div className="text-[11px] text-neutral-500">
                      {item.date}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="mt-4 space-y-3 md:hidden">
        {filteredContributions.length === 0 ? (
          <p className="py-8 text-center text-sm text-neutral-500">
            No contributions match your current filter.
          </p>
        ) : (
          filteredContributions.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-neutral-200 bg-neutral-50 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-neutral-950">
                    {item.contributorName}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {item.handle} · {item.channel}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${STATUS_BADGE_STYLES[item.status]}`}
                >
                  {item.status}
                </span>
              </div>

              <div className="mt-3 flex items-baseline justify-between border-t border-neutral-200 pt-3">
                <span className="font-mono text-base font-bold text-neutral-950">
                  {formatPhp(item.amount, 2)}
                </span>
                <span className="font-mono text-xs text-neutral-600">
                  {item.sharePercent.toFixed(1)}% · {item.referenceId}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
