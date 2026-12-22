import { getSuiNetworkInfo, type SuiNetworkConfig } from "./chains";
import { formatMistBalance } from "./walletUtils";

/**
 * Sui Move package and module configuration for OpenTreasury.
 * Override via `NEXT_PUBLIC_SUI_*` environment variables once published.
 */
export const SUI_TREASURY_CONFIG = {
  network:
    (process.env.NEXT_PUBLIC_SUI_NETWORK as SuiNetworkConfig["chainId"]) ||
    "sui:testnet",
  packageId: process.env.NEXT_PUBLIC_SUI_PACKAGE_ID || "",
  treasuryObjectId: process.env.NEXT_PUBLIC_SUI_TREASURY_OBJECT_ID || "",
  moduleName: "treasury",
} as const;

/**
 * On-chain summary parsed from the shared `open_treasury::treasury::Treasury` Sui object.
 */
export interface OnChainTreasurySummary {
  objectId: string;
  name: string;
  balanceMist: string;
  balanceSui: string;
  totalDepositedMist: string;
  totalDepositedSui: string;
  totalAllocatedMist: string;
  totalAllocatedSui: string;
  totalDisbursedMist: string;
  totalDisbursedSui: string;
  allocationCount: number;
  disbursementCount: number;
  checkpointCount: number;
  explorerUrl: string;
}

/**
 * Normalized transparency event emitted by `open_treasury::treasury`.
 */
export interface OnChainTreasuryEvent {
  txDigest: string;
  eventSeq: string;
  type:
    | "TreasuryCreated"
    | "FundsDeposited"
    | "BudgetAllocated"
    | "FundsDisbursed"
    | "AuditCheckpointRecorded"
    | "Unknown";
  timestampMs: number;
  parsedJson: Record<string, unknown>;
  explorerTxUrl: string;
}

/**
 * Returns `true` when both the Sui package ID and shared Treasury object ID are configured.
 */
export function isSuiTreasuryConfigured(): boolean {
  return Boolean(
    SUI_TREASURY_CONFIG.packageId && SUI_TREASURY_CONFIG.treasuryObjectId
  );
}

/**
 * Returns the fully-qualified Move target string (e.g. `0x...::treasury::deposit`).
 */
export function getMoveTarget(
  functionName:
    | "deposit"
    | "create_allocation"
    | "disburse"
    | "record_audit_checkpoint"
): string {
  return `${SUI_TREASURY_CONFIG.packageId}::${SUI_TREASURY_CONFIG.moduleName}::${functionName}`;
}

/**
 * Fetches live on-chain accounting state from the shared `Treasury` Sui object via JSON-RPC.
 */
export async function fetchOnChainTreasurySummary(
  objectId = SUI_TREASURY_CONFIG.treasuryObjectId,
  networkId: SuiNetworkConfig["chainId"] = SUI_TREASURY_CONFIG.network
): Promise<OnChainTreasurySummary | null> {
  if (!objectId) {
    return null;
  }

  const network = getSuiNetworkInfo(networkId);
  const response = await fetch(network.rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "sui_getObject",
      params: [objectId, { showContent: true }],
    }),
  });

  if (!response.ok) {
    throw new Error(`Sui RPC returned HTTP ${response.status}`);
  }

  const payload = (await response.json()) as {
    result?: {
      data?: {
        content?: {
          fields?: Record<string, unknown>;
        };
      };
    };
  };

  const fields = payload.result?.data?.content?.fields;
  if (!fields) {
    return null;
  }

  const balanceMist = String(fields.balance ?? "0");
  const totalDepositedMist = String(fields.total_deposited ?? "0");
  const totalAllocatedMist = String(fields.total_allocated ?? "0");
  const totalDisbursedMist = String(fields.total_disbursed ?? "0");

  return {
    objectId,
    name: String(fields.name ?? "OpenTreasury Public Ledger"),
    balanceMist,
    balanceSui: formatMistBalance(balanceMist),
    totalDepositedMist,
    totalDepositedSui: formatMistBalance(totalDepositedMist),
    totalAllocatedMist,
    totalAllocatedSui: formatMistBalance(totalAllocatedMist),
    totalDisbursedMist,
    totalDisbursedSui: formatMistBalance(totalDisbursedMist),
    allocationCount: Number(fields.allocation_count ?? 0),
    disbursementCount: Number(fields.disbursement_count ?? 0),
    checkpointCount: Number(fields.checkpoint_count ?? 0),
    explorerUrl: `${network.explorerBaseUrl}/object/${objectId}`,
  };
}

/**
 * Fetches recent immutable transparency events emitted by `open_treasury::treasury`.
 */
export async function fetchOnChainTreasuryEvents(
  limit = 20,
  packageId = SUI_TREASURY_CONFIG.packageId,
  networkId: SuiNetworkConfig["chainId"] = SUI_TREASURY_CONFIG.network
): Promise<OnChainTreasuryEvent[]> {
  if (!packageId) {
    return [];
  }

  const network = getSuiNetworkInfo(networkId);
  const response = await fetch(network.rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "suix_queryEvents",
      params: [
        {
          MoveModule: {
            package: packageId,
            module: SUI_TREASURY_CONFIG.moduleName,
          },
        },
        null,
        limit,
        true,
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Sui RPC returned HTTP ${response.status}`);
  }

  const payload = (await response.json()) as {
    result?: {
      data?: Array<{
        id: { txDigest: string; eventSeq: string };
        type: string;
        timestampMs?: string;
        parsedJson?: Record<string, unknown>;
      }>;
    };
  };

  const rawEvents = payload.result?.data ?? [];

  return rawEvents.map((ev) => {
    const structName = ev.type.split("::").pop() ?? "Unknown";
    const allowedTypes = [
      "TreasuryCreated",
      "FundsDeposited",
      "BudgetAllocated",
      "FundsDisbursed",
      "AuditCheckpointRecorded",
    ] as const;

    const normalizedType = allowedTypes.includes(
      structName as (typeof allowedTypes)[number]
    )
      ? (structName as OnChainTreasuryEvent["type"])
      : "Unknown";

    return {
      txDigest: ev.id.txDigest,
      eventSeq: ev.id.eventSeq,
      type: normalizedType,
      timestampMs: Number(ev.timestampMs ?? 0),
      parsedJson: ev.parsedJson ?? {},
      explorerTxUrl: `${network.explorerBaseUrl}/tx/${ev.id.txDigest}`,
    };
  });
}
