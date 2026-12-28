"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownToLine,
  Blocks,
  ExternalLink,
  FileCheck2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import {
  formatMistBalance,
  formatWalletAddress,
  isSuiTreasuryConfigured,
  SUI_TREASURY_CONFIG,
  useSuiAdminCap,
  useSuiTreasuryEvents,
  useSuiTreasurySummary,
  useWeb3,
  type OnChainTreasuryEvent,
} from "@/features/web3";

import { SuiAdminActionsModal } from "./SuiAdminActionsModal";
import { SuiDepositModal } from "./SuiDepositModal";

interface OnChainTreasuryPanelProps {
  /** Thickens the panel border when selected from the sidebar menu. */
  isHighlighted?: boolean;
}

type EventFilter =
  | "All"
  | "FundsDeposited"
  | "BudgetAllocated"
  | "FundsDisbursed"
  | "AuditCheckpointRecorded";

const EVENT_FILTERS: { key: EventFilter; label: string }[] = [
  { key: "All", label: "All" },
  { key: "FundsDeposited", label: "Deposits" },
  { key: "BudgetAllocated", label: "Allocations" },
  { key: "FundsDisbursed", label: "Disbursements" },
  { key: "AuditCheckpointRecorded", label: "Checkpoints" },
];

const EVENT_BADGE_STYLES: Record<OnChainTreasuryEvent["type"], string> = {
  TreasuryCreated: "border-neutral-200 bg-neutral-100 text-neutral-700",
  FundsDeposited: "border-emerald-200 bg-emerald-50 text-emerald-700",
  BudgetAllocated: "border-sky-200 bg-sky-50 text-sky-700",
  FundsDisbursed: "border-amber-200 bg-amber-50 text-amber-700",
  AuditCheckpointRecorded: "border-indigo-200 bg-indigo-50 text-indigo-700",
  Unknown: "border-neutral-200 bg-neutral-100 text-neutral-600",
};

/**
 * Formats an optional `vector<u8>` array or hex string into a short hex preview.
 */
function formatBytePreview(raw: unknown): string | null {
  if (typeof raw === "string" && raw.trim()) {
    const clean = raw.startsWith("0x") ? raw : `0x${raw}`;
    return clean.length > 18 ? `${clean.slice(0, 10)}...${clean.slice(-6)}` : clean;
  }

  if (Array.isArray(raw) && raw.length > 0) {
    const hex = raw
      .map((byte) => Number(byte).toString(16).padStart(2, "0"))
      .join("");
    const full = `0x${hex}`;
    return full.length > 18 ? `${full.slice(0, 10)}...${full.slice(-6)}` : full;
  }

  return null;
}

/**
 * Validates `report_uri` so only safe `https://` or `ipfs://` URLs are linked.
 */
function resolveSafeReportUri(rawUri: unknown): string | null {
  if (typeof rawUri !== "string") return null;
  const trimmed = rawUri.trim();
  if (trimmed.startsWith("https://")) {
    return trimmed;
  }
  if (trimmed.startsWith("ipfs://")) {
    return `https://ipfs.io/ipfs/${trimmed.slice("ipfs://".length)}`;
  }
  return null;
}

function formatEventTimestamp(timestampMs: number): string {
  if (!timestampMs) return "Timestamp unavailable";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(timestampMs));
}

function describeEvent(ev: OnChainTreasuryEvent): {
  title: string;
  detail: string;
  reportHref: string | null;
} {
  const data = ev.parsedJson;

  switch (ev.type) {
    case "FundsDeposited": {
      const amount = formatMistBalance(String(data.amount ?? "0"));
      const depositor = formatWalletAddress(String(data.depositor ?? ""));
      const memo = String(data.memo ?? "No memo");
      return {
        title: `+${amount} SUI deposited`,
        detail: `From ${depositor || "Unknown"} · "${memo}"`,
        reportHref: null,
      };
    }
    case "BudgetAllocated": {
      const amount = formatMistBalance(String(data.amount ?? "0"));
      const category = String(data.category ?? "Uncategorized");
      const allocationId = String(data.allocation_id ?? "—");
      return {
        title: `${amount} SUI allocated to ${category}`,
        detail: `Allocation #${allocationId} · ${String(data.description ?? "")}`,
        reportHref: null,
      };
    }
    case "FundsDisbursed": {
      const amount = formatMistBalance(String(data.amount ?? "0"));
      const recipient = formatWalletAddress(String(data.recipient ?? ""));
      const receipt = formatBytePreview(data.receipt_hash);
      return {
        title: `-${amount} SUI disbursed`,
        detail: `To ${recipient || "Unknown"} · ${String(data.purpose ?? "")}${
          receipt ? ` · Receipt ${receipt}` : ""
        }`,
        reportHref: null,
      };
    }
    case "AuditCheckpointRecorded": {
      const checkpointId = String(data.checkpoint_id ?? "—");
      const root = formatBytePreview(data.merkle_root);
      const summary = String(data.summary ?? "Periodic audit checkpoint");
      return {
        title: `Audit Checkpoint #${checkpointId}`,
        detail: `${summary}${root ? ` · Root ${root}` : ""}`,
        reportHref: resolveSafeReportUri(data.report_uri),
      };
    }
    case "TreasuryCreated": {
      const admin = formatWalletAddress(String(data.admin ?? ""));
      return {
        title: "Treasury initialized on-chain",
        detail: `AdminCap issued to ${admin || "deployer"}`,
        reportHref: null,
      };
    }
    default:
      return {
        title: "On-chain treasury event",
        detail: `Tx ${formatWalletAddress(ev.txDigest)}`,
        reportHref: null,
      };
  }
}

/**
 * Displays live Sui Move `open_treasury::treasury` on-chain balances and
 * immutable transparency events, or a graceful setup card if env vars are unset.
 */
export function OnChainTreasuryPanel({
  isHighlighted = false,
}: OnChainTreasuryPanelProps) {
  const configured = isSuiTreasuryConfigured();
  const { session } = useWeb3();
  const [eventFilter, setEventFilter] = useState<EventFilter>("All");
  const [depositOpen, setDepositOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const summaryQuery = useSuiTreasurySummary();
  const eventsQuery = useSuiTreasuryEvents(20);
  const adminCapQuery = useSuiAdminCap();

  const summary = summaryQuery.data;
  const adminCapId = adminCapQuery.data ?? null;
  const isSuiWalletConnected = session?.ecosystem === "sui";

  const { unallocatedMist, unallocatedSui } = useMemo(() => {
    if (!summary) {
      return { unallocatedMist: BigInt(0), unallocatedSui: "0" };
    }
    try {
      const deposited = BigInt(summary.totalDepositedMist);
      const allocated = BigInt(summary.totalAllocatedMist);
      const diff = deposited > allocated ? deposited - allocated : BigInt(0);
      return { unallocatedMist: diff, unallocatedSui: formatMistBalance(diff) };
    } catch {
      return { unallocatedMist: BigInt(0), unallocatedSui: "0" };
    }
  }, [summary]);

  const filteredEvents = useMemo(() => {
    const events = eventsQuery.data ?? [];
    if (eventFilter === "All") return events;
    return events.filter((ev) => ev.type === eventFilter);
  }, [eventsQuery.data, eventFilter]);

  const isRefreshing = summaryQuery.isFetching || eventsQuery.isFetching;

  return (
    <section
      id="on-chain"
      className={`scroll-mt-20 rounded-2xl border bg-white p-5 shadow-xs transition-all duration-200 sm:p-6 ${
        isHighlighted
          ? "border-[#111B2E] ring-2 ring-[#111B2E]"
          : "border-neutral-200"
      }`}
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-neutral-100 pb-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Blocks className="h-4 w-4 text-[#111B2E]" aria-hidden="true" />
            <p className="font-mono text-[11px] font-medium tracking-wider text-neutral-500 uppercase">
              Sui Move Public Ledger · {SUI_TREASURY_CONFIG.network}
            </p>
          </div>
          <h2 className="mt-1 text-base font-semibold text-neutral-950 sm:text-lg">
            {summary?.name || "On-Chain Treasury & Transparency Events"}
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500">
            Live balances and immutable events queried directly from{" "}
            <code className="font-mono text-[11px] text-neutral-700">
              open_treasury::treasury
            </code>
          </p>
        </div>

        {configured && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDepositOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#111B2E] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1a2944]"
            >
              <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Deposit SUI</span>
            </button>

            {adminCapId ? (
              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Admin Controls</span>
              </button>
            ) : (
              isSuiWalletConnected &&
              !adminCapQuery.isLoading && (
                <span
                  title="Only the wallet holding AdminCap can allocate, disburse, or record audit checkpoints."
                  className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 font-mono text-[11px] text-neutral-500"
                >
                  Contributor View
                </span>
              )
            )}

            <button
              type="button"
              onClick={() => {
                void summaryQuery.refetch();
                void eventsQuery.refetch();
                void adminCapQuery.refetch();
              }}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>

            {summary?.explorerUrl && (
              <a
                href={summary.explorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-neutral-950"
              >
                <span>Explorer</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>

      {/* Unconfigured Setup Notice */}
      {!configured ? (
        <div className="mt-5 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-5">
          <div className="flex items-start gap-3">
            <ShieldAlert
              className="mt-0.5 h-5 w-5 shrink-0 text-[#111B2E]"
              aria-hidden="true"
            />
            <div>
              <h3 className="text-sm font-semibold text-neutral-950">
                Sui Move Contract Not Configured Yet
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                Publish{" "}
                <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px] ring-1 ring-neutral-200">
                  contracts/open_treasury
                </code>{" "}
                and set{" "}
                <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px] ring-1 ring-neutral-200">
                  NEXT_PUBLIC_SUI_PACKAGE_ID
                </code>{" "}
                and{" "}
                <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px] ring-1 ring-neutral-200">
                  NEXT_PUBLIC_SUI_TREASURY_OBJECT_ID
                </code>{" "}
                in <code className="font-mono text-[11px]">.env.local</code> to
                stream live on-chain balances and events.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-6">
          {/* Error Banner */}
          {(summaryQuery.isError || eventsQuery.isError) && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
              <span>
                Unable to reach Sui RPC right now. Check your network or object
                IDs and try again.
              </span>
              <button
                type="button"
                onClick={() => {
                  void summaryQuery.refetch();
                  void eventsQuery.refetch();
                }}
                className="shrink-0 rounded-md border border-rose-200 bg-white px-2.5 py-1 font-medium text-rose-700 hover:bg-rose-100"
              >
                Retry
              </button>
            </div>
          )}

          {/* Summary Metrics */}
          {summaryQuery.isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="h-20 animate-pulse rounded-xl border border-neutral-200 bg-neutral-100"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5">
                <p className="font-mono text-[10px] font-medium tracking-wider text-neutral-500 uppercase">
                  Vault Balance
                </p>
                <p className="mt-1.5 font-mono text-lg font-bold text-[#111B2E]">
                  {summary?.balanceSui ?? "0"} SUI
                </p>
              </div>

              <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5">
                <p className="font-mono text-[10px] font-medium tracking-wider text-neutral-500 uppercase">
                  Total Deposited
                </p>
                <p className="mt-1.5 font-mono text-lg font-bold text-neutral-950">
                  {summary?.totalDepositedSui ?? "0"} SUI
                </p>
              </div>

              <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5">
                <p className="font-mono text-[10px] font-medium tracking-wider text-neutral-500 uppercase">
                  Total Allocated
                </p>
                <p className="mt-1.5 font-mono text-lg font-bold text-neutral-950">
                  {summary?.totalAllocatedSui ?? "0"} SUI
                </p>
                <p className="mt-0.5 text-[11px] text-neutral-500">
                  {summary?.allocationCount ?? 0} budgets
                </p>
              </div>

              <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5">
                <p className="font-mono text-[10px] font-medium tracking-wider text-neutral-500 uppercase">
                  Total Disbursed
                </p>
                <p className="mt-1.5 font-mono text-lg font-bold text-neutral-950">
                  {summary?.totalDisbursedSui ?? "0"} SUI
                </p>
                <p className="mt-0.5 text-[11px] text-neutral-500">
                  {summary?.disbursementCount ?? 0} payouts
                </p>
              </div>

              <div className="col-span-2 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 sm:col-span-1">
                <p className="font-mono text-[10px] font-medium tracking-wider text-neutral-500 uppercase">
                  Unallocated
                </p>
                <p className="mt-1.5 font-mono text-lg font-bold text-emerald-700">
                  {unallocatedSui} SUI
                </p>
                <p className="mt-0.5 text-[11px] text-neutral-500">
                  {summary?.checkpointCount ?? 0} checkpoints
                </p>
              </div>
            </div>
          )}

          {/* Transparency Events Feed */}
          <div>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h3 className="text-sm font-semibold text-neutral-950">
                Immutable Transparency Events
              </h3>

              <div
                role="group"
                aria-label="Filter on-chain events"
                className="inline-flex flex-wrap rounded-lg border border-neutral-200 bg-neutral-50 p-1"
              >
                {EVENT_FILTERS.map((filter) => {
                  const active = filter.key === eventFilter;
                  return (
                    <button
                      key={filter.key}
                      type="button"
                      onClick={() => setEventFilter(filter.key)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        active
                          ? "bg-[#111B2E] text-white"
                          : "text-neutral-600 hover:text-[#111B2E]"
                      }`}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {eventsQuery.isLoading ? (
              <div className="mt-3 space-y-2.5">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-16 animate-pulse rounded-xl border border-neutral-200 bg-neutral-100"
                  />
                ))}
              </div>
            ) : filteredEvents.length === 0 ? (
              <p className="mt-3 rounded-xl border border-neutral-200 bg-neutral-50 py-8 text-center text-xs text-neutral-500">
                No on-chain events found for this filter yet.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-neutral-100 rounded-xl border border-neutral-200">
                {filteredEvents.map((ev) => {
                  const info = describeEvent(ev);
                  return (
                    <li
                      key={`${ev.txDigest}-${ev.eventSeq}`}
                      className="flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-neutral-50 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${EVENT_BADGE_STYLES[ev.type]}`}
                          >
                            {ev.type}
                          </span>
                          <span className="text-xs font-semibold text-neutral-950">
                            {info.title}
                          </span>
                        </div>
                        <p className="truncate text-xs text-neutral-600">
                          {info.detail}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-3 text-xs">
                        <span className="font-mono text-[11px] text-neutral-400">
                          {formatEventTimestamp(ev.timestampMs)}
                        </span>

                        {info.reportHref && (
                          <a
                            href={info.reportHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-100"
                          >
                            <FileCheck2
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                            Report
                          </a>
                        )}

                        <a
                          href={ev.explorerTxUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950"
                        >
                          <span>View Tx</span>
                          <ExternalLink
                            className="h-3 w-3"
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}

      <SuiDepositModal
        open={depositOpen}
        onClose={() => setDepositOpen(false)}
      />

      {adminCapId && (
        <SuiAdminActionsModal
          open={adminOpen}
          adminCapId={adminCapId}
          unallocatedMist={unallocatedMist}
          unallocatedSui={unallocatedSui}
          onClose={() => setAdminOpen(false)}
        />
      )}
    </section>
  );
}
