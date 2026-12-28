"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowDownToLine,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Wallet,
  X,
} from "lucide-react";

import {
  formatWalletAddress,
  parseSuiToMist,
  useSuiTreasuryMutations,
  useWeb3,
  type SuiTransactionExecutionResult,
} from "@/features/web3";

interface SuiDepositModalProps {
  open: boolean;
  onClose: () => void;
}

const PRESET_AMOUNTS = ["0.1", "1", "5", "10"];

/**
 * Interactive modal for executing `open_treasury::treasury::deposit`
 * from the user's connected Sui wallet.
 */
export function SuiDepositModal({ open, onClose }: SuiDepositModalProps) {
  const { session, openWalletModal } = useWeb3();
  const { depositMutation } = useSuiTreasuryMutations();

  const [amountSui, setAmountSui] = useState("1");
  const [memo, setMemo] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [txResult, setTxResult] =
    useState<SuiTransactionExecutionResult | null>(null);

  const isSuiConnected = session?.ecosystem === "sui";
  const isSubmitting = depositMutation.isPending;

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, isSubmitting, onClose]);

  if (!open) {
    return null;
  }

  function handleReset() {
    setAmountSui("1");
    setMemo("");
    setValidationError(null);
    setTxResult(null);
    depositMutation.reset();
  }

  function handleClose() {
    if (isSubmitting) return;
    handleReset();
    onClose();
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);
    depositMutation.reset();

    let amountMist: bigint;
    try {
      amountMist = parseSuiToMist(amountSui);
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : "Invalid SUI amount."
      );
      return;
    }

    const trimmedMemo = memo.trim();
    if (!trimmedMemo) {
      setValidationError(
        "Enter a public deposit memo (stored permanently on-chain)."
      );
      return;
    }

    if (trimmedMemo.length > 200) {
      setValidationError("Memo must be 200 characters or fewer.");
      return;
    }

    try {
      const result = await depositMutation.mutateAsync({
        amountMist,
        memo: trimmedMemo,
      });
      setTxResult(result);
    } catch {
      // Mutation error is rendered in the error banner
    }
  }

  const activeError = validationError || depositMutation.error?.message || null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sui-deposit-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Close deposit modal"
        disabled={isSubmitting}
        onClick={handleClose}
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-neutral-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-[#111B2E]">
              <ArrowDownToLine className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="sui-deposit-modal-title"
                className="text-base font-semibold text-neutral-950"
              >
                Deposit SUI to Treasury
              </h2>
              <p className="text-xs text-neutral-500">
                Public contribution anchored on Sui Move
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        {!isSuiConnected ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
              {session
                ? `You are connected with ${session.walletName} (${session.ecosystem.toUpperCase()}). Switch to a Sui wallet (Slush, Suiet, Phantom Sui, or Nightly) to deposit SUI.`
                : "Connect a Sui wallet extension first to sign and execute a public deposit."}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  openWalletModal();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#111B2E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a2944]"
              >
                <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Connect Sui Wallet</span>
              </button>
            </div>
          </div>
        ) : txResult ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Deposit Confirmed On-Chain</span>
              </div>
              <p className="mt-1.5 text-xs text-emerald-700">
                Your SUI contribution has been recorded in the shared Treasury
                and emitted as an immutable{" "}
                <code className="font-mono">FundsDeposited</code> event.
              </p>
              <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs">
                <span className="font-mono text-neutral-700">
                  {formatWalletAddress(txResult.digest, 10, 8)}
                </span>
                <a
                  href={txResult.explorerTxUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#111B2E] hover:underline"
                >
                  <span>Explorer</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
              >
                New Deposit
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-lg bg-[#111B2E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a2944]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            {/* Connected Wallet Pill */}
            <div className="flex items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-xs">
              <span className="text-neutral-500">
                Signing with{" "}
                <span className="font-semibold text-neutral-900">
                  {session.walletName}
                </span>
              </span>
              <span className="font-mono font-medium text-neutral-800">
                {session.balanceFormatted !== null
                  ? `${session.balanceFormatted} SUI`
                  : formatWalletAddress(session.address)}
              </span>
            </div>

            {/* Amount */}
            <div className="space-y-1.5">
              <label
                htmlFor="deposit-sui-amount"
                className="block text-xs font-semibold text-neutral-800"
              >
                Amount (SUI)
              </label>
              <input
                id="deposit-sui-amount"
                type="text"
                inputMode="decimal"
                value={amountSui}
                onChange={(e) => {
                  setValidationError(null);
                  setAmountSui(e.target.value);
                }}
                placeholder="1.0"
                disabled={isSubmitting}
                className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 font-mono text-sm text-neutral-950 focus:border-[#111B2E] focus:ring-2 focus:ring-[#111B2E]/15 focus:outline-none disabled:opacity-60"
              />
              <div className="flex flex-wrap gap-1.5">
                {PRESET_AMOUNTS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => {
                      setValidationError(null);
                      setAmountSui(preset);
                    }}
                    className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                      amountSui === preset
                        ? "border-[#111B2E] bg-[#111B2E] text-white"
                        : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100"
                    }`}
                  >
                    {preset} SUI
                  </button>
                ))}
              </div>
            </div>

            {/* Memo */}
            <div className="space-y-1.5">
              <label
                htmlFor="deposit-memo"
                className="block text-xs font-semibold text-neutral-800"
              >
                Public Memo
              </label>
              <textarea
                id="deposit-memo"
                rows={3}
                maxLength={200}
                value={memo}
                onChange={(e) => {
                  setValidationError(null);
                  setMemo(e.target.value);
                }}
                placeholder="e.g. Q1 Public Infrastructure Grant"
                disabled={isSubmitting}
                className="w-full resize-none rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-[#111B2E] focus:ring-2 focus:ring-[#111B2E]/15 focus:outline-none disabled:opacity-60"
              />
              <p className="text-right font-mono text-[10px] text-neutral-400">
                {memo.length}/200
              </p>
            </div>

            {activeError && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">
                <AlertCircle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{activeError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleClose}
                className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-lg bg-[#111B2E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1a2944] disabled:opacity-60"
              >
                {isSubmitting && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                )}
                <span>
                  {isSubmitting
                    ? "Awaiting Wallet Approval..."
                    : "Sign & Deposit"}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
