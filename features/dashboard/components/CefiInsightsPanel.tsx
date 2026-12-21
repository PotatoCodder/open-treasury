import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";

import { CEFI_INSIGHTS } from "../data/dashboardData";
import type { InsightPriority } from "../types/dashboard.types";

const PRIORITY_STYLES: Record<
  InsightPriority,
  { badge: string; icon: typeof ShieldAlert }
> = {
  High: {
    badge: "border-rose-200 bg-rose-50 text-rose-700",
    icon: ShieldAlert,
  },
  Medium: {
    badge: "border-amber-200 bg-amber-50 text-amber-700",
    icon: AlertTriangle,
  },
  Healthy: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    icon: CheckCircle2,
  },
};

interface CefiInsightsPanelProps {
  /** Thickens the panel border when selected from the sidebar menu. */
  isHighlighted?: boolean;
}

/**
 * Right-column tall panel displaying centralized finance (CeFi) governance,
 * solvency, and risk recommendations alongside the 2x2 analytics bento grid.
 */
export function CefiInsightsPanel({
  isHighlighted = false,
}: CefiInsightsPanelProps) {
  return (
    <section
      id="cefi-insights"
      className={`scroll-mt-20 flex h-full flex-col rounded-2xl border bg-white p-5 shadow-xs transition-all duration-200 sm:p-6 ${
        isHighlighted
          ? "border-[#111B2E] ring-2 ring-[#111B2E]"
          : "border-neutral-200"
      }`}
    >
      <div className="border-b border-neutral-100 pb-4">
        <p className="font-mono text-[11px] font-medium tracking-wider text-neutral-500 uppercase">
          Centralized Finance
        </p>
        <h2 className="mt-1 text-base font-semibold text-neutral-950">
          CeFi Health &amp; Controls
        </h2>
        <p className="mt-0.5 text-xs text-neutral-500">
          Safeguards for custody, reconciliation, and transparent reporting
        </p>
      </div>

      <div className="mt-4 flex flex-1 flex-col gap-3.5">
        {CEFI_INSIGHTS.map((insight) => {
          const { badge, icon: Icon } = PRIORITY_STYLES[insight.priority];
          return (
            <article
              key={insight.id}
              className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4 transition-colors hover:border-neutral-300 hover:bg-neutral-50"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-medium tracking-wider text-neutral-500 uppercase">
                  {insight.category}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge}`}
                >
                  <Icon className="h-3 w-3" aria-hidden="true" />
                  {insight.priority}
                </span>
              </div>

              <h3 className="mt-2 text-sm font-semibold text-neutral-950">
                {insight.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                {insight.recommendation}
              </p>

              <span className="mt-2.5 inline-block rounded-md border border-neutral-200 bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-neutral-700">
                {insight.metricBadge}
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
}
