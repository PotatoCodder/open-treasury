"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Hash,
  Loader2,
  ShieldCheck,
  X,
} from "lucide-react";

import {
  formatWalletAddress,
  parseHexBytes,
  parseSuiToMist,
  useSuiTreasuryMutations,
  type SuiTransactionExecutionResult,
} from "@/features/web3";

type AdminTab = "allocate" | "disburse" | "checkpoint";

interface SuiAdminActionsModalProps {
  open: boolean;
  adminCapId: string;
  unallocatedMist: bigint;
  unallocatedSui: string;
  onClose: () => void;
}

const TABS: { key: AdminTab; label: string }[] = [
  { key: "allocate", label: "Allocate Budget" },
  { key: "disburse", label: "Disburse Funds" },
  { key: "checkpoint", label: "Audit Checkpoint" },
];

const SUI_ADDRESS_REGEX = /^0x[0-9a-fA-F]{1,64}$/;

/**
 * Computes a 32-byte SHA-256 hex digest using the browser Web Crypto API.
 */
async function sha256Hex(input: string): Promise<string> {
  const encoded = new TextEncoder().encode(input);
  const digestBuffer = await crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(digestBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * AdminCap-gated modal exposing the three administrative Move calls on
 * `open_treasury::treasury`: `create_allocation`, `disburse`, and
 * `record_audit_checkpoint`.
 */
export function SuiAdminActionsModal({
  open,
  adminCapId,
  unallocatedMist,
  unallocatedSui,
  onClose,
}: SuiAdminActionsModalProps) {
  const {
    createAllocationMutation,
    disburseMutation,
    recordCheckpointMutation,
  } = useSuiTreasuryMutations();

  const [activeTab, setActiveTab] = useState<AdminTab>("allocate");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [txResult, setTxResult] =
    useState<SuiTransactionExecutionResult | null>(null);

  // Allocate state
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [allocAmountSui, setAllocAmountSui] = useState("");

  // Disburse state
  const [allocationId, setAllocationId] = useState("1");
  const [recipient, setRecipient] = useState("");
  const [disburseAmountSui, setDisburseAmountSui] = useState("");
  const [purpose, setPurpose] = useState("");
  const [receiptHash, setReceiptHash] = useState("");

  // Audit checkpoint state
  const [merkleRoot, setMerkleRoot] = useState("");
  const [reportUri, setReportUri] = useState("");
  const [summary, setSummary] = useState("");

  const isSubmitting =
    createAllocationMutation.isPending ||
    disburseMutation.isPending ||
    recordCheckpointMutation.isPending;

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

  function clearFeedback() {
    setValidationError(null);
    setTxResult(null);
    createAllocationMutation.reset();
    disburseMutation.reset();
    recordCheckpointMutation.reset();
  }

  function handleTabChange(nextTab: AdminTab) {
    if (isSubmitting) return;
    setActiveTab(nextTab);
    clearFeedback();
  }

  function handleClose() {
    if (isSubmitting) return;
    clearFeedback();
    onClose();
  }

  async function handleAllocateSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearFeedback();

    const trimmedCategory = category.trim();
    const trimmedDescription = description.trim();
    if (!trimmedCategory) {
      setValidationError("Budget category is required.");
      return;
    }
    if (!trimmedDescription) {
      setValidationError("Budget description is required.");
      return;
    }

    let amountMist: bigint;
    try {
      amountMist = parseSuiToMist(allocAmountSui);
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : "Invalid SUI amount."
      );
      return;
    }

    if (amountMist > unallocatedMist) {
      setValidationError(
        `Amount exceeds currently unallocated balance (${unallocatedSui} SUI).`
      );
      return;
    }

    try {
      const result = await createAllocationMutation.mutateAsync({
        adminCapId,
        category: trimmedCategory,
        description: trimmedDescription,
        amountMist,
      });
      setTxResult(result);
    } catch {
      // Handled via mutation error state
    }
  }

  async function handleDisburseSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearFeedback();

    const trimmedAllocId = allocationId.trim();
    if (!/^[1-9]\d*$/.test(trimmedAllocId)) {
      setValidationError("Enter a valid positive allocation ID (e.g. 1).");
      return;
    }

    const trimmedRecipient = recipient.trim();
    if (!SUI_ADDRESS_REGEX.test(trimmedRecipient)) {
      setValidationError(
        "Enter a valid Sui recipient address starting with 0x."
      );
      return;
    }

    let amountMist: bigint;
    try {
      amountMist = parseSuiToMist(disburseAmountSui);
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : "Invalid SUI amount."
      );
      return;
    }

    const trimmedPurpose = purpose.trim();
    if (!trimmedPurpose) {
      setValidationError("Disbursement purpose is required.");
      return;
    }

    let receiptHashBytes: number[];
    try {
      receiptHashBytes = parseHexBytes(receiptHash);
    } catch (err) {
      setValidationError(
        err instanceof Error
          ? err.message
          : "Receipt hash must be valid hexadecimal."
      );
      return;
    }

    try {
      const result = await disburseMutation.mutateAsync({
        adminCapId,
        allocationId: BigInt(trimmedAllocId),
        recipient: trimmedRecipient,
        amountMist,
        purpose: trimmedPurpose,
        receiptHashBytes,
      });
      setTxResult(result);
    } catch {
      // Handled via mutation error state
    }
  }

  async function handleCheckpointSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    clearFeedback();

    let merkleRootBytes: number[];
    try {
      merkleRootBytes = parseHexBytes(merkleRoot, 32);
    } catch (err) {
      setValidationError(
        err instanceof Error
          ? err.message
          : "Merkle root must be a 32-byte (64 hex character) value."
      );
      return;
    }

    const trimmedUri = reportUri.trim();
    if (
      !trimmedUri.startsWith("https://") &&
      !trimmedUri.startsWith("ipfs://")
    ) {
      setValidationError(
        "Report URI must start with https:// or ipfs:// for safe public verification."
      );
      return;
    }

    const trimmedSummary = summary.trim();
    if (!trimmedSummary) {
      setValidationError("Checkpoint summary is required.");
      return;
    }

    try {
      const result = await recordCheckpointMutation.mutateAsync({
        adminCapId,
        merkleRootBytes,
        reportUri: trimmedUri,
        summary: trimmedSummary,
      });
      setTxResult(result);
    } catch {
      // Handled via mutation error state
    }
  }

  async function handleGenerateMerkleRoot() {
    const seed = `${reportUri.trim() || "open-treasury"}:${summary.trim() || "checkpoint"}:${Date.now()}`;
    const hex = await sha256Hex(seed);
    setMerkleRoot(`0x${hex}`);
    setValidationError(null);
  }

  async function handleGenerateReceiptHash() {
    const seed = `${allocationId.trim()}:${recipient.trim()}:${purpose.trim() || "receipt"}:${Date.now()}`;
    const hex = await sha256Hex(seed);
    setReceiptHash(`0x${hex}`);
    setValidationError(null);
  }

  const activeMutationError =
    createAllocationMutation.error?.message ||
    disburseMutation.error?.message ||
    recordCheckpointMutation.error?.message ||
    null;
  const activeError = validationError || activeMutationError;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sui-admin-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Close admin operations modal"
        disabled={isSubmitting}
        onClick={handleClose}
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
      />

      <div className="relative z-10 max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-neutral-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="sui-admin-modal-title"
                className="text-base font-semibold text-neutral-950"
              >
                Treasury Admin Controls
              </h2>
              <p className="font-mono text-[11px] text-neutral-500">
                AdminCap {formatWalletAddress(adminCapId, 8, 6)}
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

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Admin treasury operations"
          className="mt-4 grid grid-cols-3 gap-1 rounded-xl border border-neutral-200 bg-neutral-50 p-1"
        >
          {TABS.map((tab) => {
            const active = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                disabled={isSubmitting}
                onClick={() => handleTabChange(tab.key)}
                className={`rounded-lg px-2 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#111B2E] text-white shadow-2xs"
                    : "text-neutral-600 hover:text-neutral-950"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Success State */}
        {txResult ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Transaction Confirmed On-Chain</span>
              </div>
              <p className="mt-1.5 text-xs text-emerald-700">
                The Sui Move call succeeded and the on-chain treasury summary
                and event feed have been refreshed.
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
                onClick={clearFeedback}
                className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
              >
                Another Action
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
          <div className="mt-5">
            {/* TAB 1: CREATE ALLOCATION */}
            {activeTab === "allocate" && (
              <form
                onSubmit={handleAllocateSubmit}
                className="space-y-4"
                noValidate
              >
                <div className="flex items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-xs">
                  <span className="text-neutral-500">Available Unallocated</span>
                  <span className="font-mono font-semibold text-emerald-700">
                    {unallocatedSui} SUI
                  </span>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="alloc-category"
                    className="block text-xs font-semibold text-neutral-800"
                  >
                    Budget Category
                  </label>
                  <input
                    id="alloc-category"
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Infrastructure"
                    disabled={isSubmitting}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-950 focus:border-[#111B2E] focus:ring-2 focus:ring-[#111B2E]/15 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="alloc-description"
                    className="block text-xs font-semibold text-neutral-800"
                  >
                    Description
                  </label>
                  <textarea
                    id="alloc-description"
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Community road repair & drainage upgrade"
                    disabled={isSubmitting}
                    className="w-full resize-none rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-950 focus:border-[#111B2E] focus:ring-2 focus:ring-[#111B2E]/15 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="alloc-amount"
                    className="block text-xs font-semibold text-neutral-800"
                  >
                    Allocation Amount (SUI)
                  </label>
                  <input
                    id="alloc-amount"
                    type="text"
                    inputMode="decimal"
                    value={allocAmountSui}
                    onChange={(e) => setAllocAmountSui(e.target.value)}
                    placeholder="0.5"
                    disabled={isSubmitting}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 font-mono text-sm text-neutral-950 focus:border-[#111B2E] focus:ring-2 focus:ring-[#111B2E]/15 focus:outline-none"
                  />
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
                    className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#111B2E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a2944] disabled:opacity-60"
                  >
                    {isSubmitting && (
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      {isSubmitting
                        ? "Awaiting Wallet..."
                        : "Create Allocation"}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {/* TAB 2: DISBURSE FUNDS */}
            {activeTab === "disburse" && (
              <form
                onSubmit={handleDisburseSubmit}
                className="space-y-3.5"
                noValidate
              >
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="disburse-alloc-id"
                      className="block text-xs font-semibold text-neutral-800"
                    >
                      Allocation ID
                    </label>
                    <input
                      id="disburse-alloc-id"
                      type="text"
                      inputMode="numeric"
                      value={allocationId}
                      onChange={(e) => setAllocationId(e.target.value)}
                      placeholder="1"
                      disabled={isSubmitting}
                      className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 font-mono text-sm text-neutral-950 focus:border-[#111B2E] focus:ring-2 focus:ring-[#111B2E]/15 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="disburse-amount"
                      className="block text-xs font-semibold text-neutral-800"
                    >
                      Amount (SUI)
                    </label>
                    <input
                      id="disburse-amount"
                      type="text"
                      inputMode="decimal"
                      value={disburseAmountSui}
                      onChange={(e) => setDisburseAmountSui(e.target.value)}
                      placeholder="0.25"
                      disabled={isSubmitting}
                      className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 font-mono text-sm text-neutral-950 focus:border-[#111B2E] focus:ring-2 focus:ring-[#111B2E]/15 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="disburse-recipient"
                    className="block text-xs font-semibold text-neutral-800"
                  >
                    Recipient Sui Address
                  </label>
                  <input
                    id="disburse-recipient"
                    type="text"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder="0x..."
                    disabled={isSubmitting}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 font-mono text-xs text-neutral-950 focus:border-[#111B2E] focus:ring-2 focus:ring-[#111B2E]/15 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="disburse-purpose"
                    className="block text-xs font-semibold text-neutral-800"
                  >
                    Purpose
                  </label>
                  <input
                    id="disburse-purpose"
                    type="text"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    placeholder="e.g. Contractor Milestone #1"
                    disabled={isSubmitting}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-950 focus:border-[#111B2E] focus:ring-2 focus:ring-[#111B2E]/15 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="disburse-receipt"
                      className="block text-xs font-semibold text-neutral-800"
                    >
                      Receipt Hash (Hex, optional)
                    </label>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => void handleGenerateReceiptHash()}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#111B2E] hover:underline"
                    >
                      <Hash className="h-3 w-3" aria-hidden="true" />
                      Generate SHA-256
                    </button>
                  </div>
                  <input
                    id="disburse-receipt"
                    type="text"
                    value={receiptHash}
                    onChange={(e) => setReceiptHash(e.target.value)}
                    placeholder="0x..."
                    disabled={isSubmitting}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 font-mono text-xs text-neutral-950 focus:border-[#111B2E] focus:ring-2 focus:ring-[#111B2E]/15 focus:outline-none"
                  />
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
                    className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#111B2E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a2944] disabled:opacity-60"
                  >
                    {isSubmitting && (
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      {isSubmitting ? "Awaiting Wallet..." : "Disburse SUI"}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {/* TAB 3: AUDIT CHECKPOINT */}
            {activeTab === "checkpoint" && (
              <form
                onSubmit={handleCheckpointSubmit}
                className="space-y-4"
                noValidate
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="checkpoint-merkle"
                      className="block text-xs font-semibold text-neutral-800"
                    >
                      32-Byte Merkle Root (64 hex chars)
                    </label>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => void handleGenerateMerkleRoot()}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#111B2E] hover:underline"
                    >
                      <Hash className="h-3 w-3" aria-hidden="true" />
                      Generate SHA-256
                    </button>
                  </div>
                  <input
                    id="checkpoint-merkle"
                    type="text"
                    value={merkleRoot}
                    onChange={(e) => setMerkleRoot(e.target.value)}
                    placeholder="0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
                    disabled={isSubmitting}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 font-mono text-xs text-neutral-950 focus:border-[#111B2E] focus:ring-2 focus:ring-[#111B2E]/15 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="checkpoint-uri"
                    className="block text-xs font-semibold text-neutral-800"
                  >
                    Public Report URI (`https://` or `ipfs://`)
                  </label>
                  <input
                    id="checkpoint-uri"
                    type="url"
                    value={reportUri}
                    onChange={(e) => setReportUri(e.target.value)}
                    placeholder="https://example.org/reports/q4-audit.pdf"
                    disabled={isSubmitting}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 font-mono text-xs text-neutral-950 focus:border-[#111B2E] focus:ring-2 focus:ring-[#111B2E]/15 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="checkpoint-summary"
                    className="block text-xs font-semibold text-neutral-800"
                  >
                    Audit Summary
                  </label>
                  <textarea
                    id="checkpoint-summary"
                    rows={2}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="e.g. Monthly verified receipts & reserve reconciliation"
                    disabled={isSubmitting}
                    className="w-full resize-none rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-950 focus:border-[#111B2E] focus:ring-2 focus:ring-[#111B2E]/15 focus:outline-none"
                  />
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
                    className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#111B2E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a2944] disabled:opacity-60"
                  >
                    {isSubmitting && (
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      {isSubmitting
                        ? "Awaiting Wallet..."
                        : "Record Checkpoint"}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
