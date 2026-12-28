import { Transaction } from "@mysten/sui/transactions";

import { getSuiNetworkInfo, type SuiNetworkConfig } from "./chains";
import { formatMistBalance } from "./walletUtils";

/**
 * Shared Sui system Clock object ID required by `open_treasury::treasury` calls.
 */
export const SUI_CLOCK_OBJECT_ID = "0x6";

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

/**
 * Converts a decimal SUI amount string (e.g. `"1.25"`) into exact MIST (`bigint`)
 * without floating-point rounding errors. Throws if invalid or `<= 0`.
 */
export function parseSuiToMist(suiAmount: string): bigint {
  const trimmed = suiAmount.trim();
  if (!/^\d+(\.\d{1,9})?$/.test(trimmed)) {
    throw new Error(
      "Enter a valid positive SUI amount (up to 9 decimal places)."
    );
  }

  const [wholePart, fractionalPart = ""] = trimmed.split(".");
  const paddedFraction = fractionalPart.padEnd(9, "0");
  const mist = BigInt(wholePart) * BigInt(10 ** 9) + BigInt(paddedFraction);

  if (mist <= BigInt(0)) {
    throw new Error("Amount must be greater than 0 SUI.");
  }

  return mist;
}

/**
 * Parses a hex string (with or without `0x` prefix) into a `number[]` byte vector
 * suitable for Sui Move `vector<u8>` arguments.
 */
export function parseHexBytes(hexInput: string, expectedBytes?: number): number[] {
  const clean = hexInput.trim().replace(/^0x/i, "");

  if (!clean) {
    if (expectedBytes && expectedBytes > 0) {
      throw new Error(`Expected a ${expectedBytes}-byte hex string.`);
    }
    return [];
  }

  if (clean.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(clean)) {
    throw new Error("Enter a valid even-length hexadecimal string.");
  }

  const byteLength = clean.length / 2;
  if (expectedBytes !== undefined && byteLength !== expectedBytes) {
    throw new Error(
      `Expected exactly ${expectedBytes} bytes (${expectedBytes * 2} hex characters), got ${byteLength} bytes.`
    );
  }

  const bytes: number[] = [];
  for (let i = 0; i < clean.length; i += 2) {
    bytes.push(parseInt(clean.slice(i, i + 2), 16));
  }
  return bytes;
}

/**
 * Queries Sui RPC to check whether `ownerAddress` owns the `open_treasury::treasury::AdminCap`.
 * Returns the `AdminCap` object ID if found, or `null` otherwise.
 */
export async function fetchSuiAdminCapId(
  ownerAddress: string,
  packageId = SUI_TREASURY_CONFIG.packageId,
  networkId: SuiNetworkConfig["chainId"] = SUI_TREASURY_CONFIG.network
): Promise<string | null> {
  if (!ownerAddress || !packageId) {
    return null;
  }

  const network = getSuiNetworkInfo(networkId);
  const structType = `${packageId}::${SUI_TREASURY_CONFIG.moduleName}::AdminCap`;

  const response = await fetch(network.rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "suix_getOwnedObjects",
      params: [
        ownerAddress,
        {
          filter: { StructType: structType },
          options: { showType: true },
        },
        null,
        1,
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Sui RPC returned HTTP ${response.status}`);
  }

  const payload = (await response.json()) as {
    result?: {
      data?: Array<{
        data?: { objectId?: string };
      }>;
    };
  };

  return payload.result?.data?.[0]?.data?.objectId ?? null;
}

/**
 * Builds a Sui `Transaction` calling `open_treasury::treasury::deposit`.
 */
export function buildDepositTransaction(params: {
  amountMist: bigint;
  memo: string;
  packageId?: string;
  treasuryObjectId?: string;
}): Transaction {
  const packageId = params.packageId ?? SUI_TREASURY_CONFIG.packageId;
  const treasuryObjectId =
    params.treasuryObjectId ?? SUI_TREASURY_CONFIG.treasuryObjectId;

  if (!packageId || !treasuryObjectId) {
    throw new Error("Sui treasury package or object ID is not configured.");
  }

  const tx = new Transaction();
  const [paymentCoin] = tx.splitCoins(tx.gas, [
    tx.pure.u64(params.amountMist),
  ]);

  tx.moveCall({
    target: `${packageId}::${SUI_TREASURY_CONFIG.moduleName}::deposit`,
    arguments: [
      tx.object(treasuryObjectId),
      paymentCoin,
      tx.pure.string(params.memo),
      tx.object(SUI_CLOCK_OBJECT_ID),
    ],
  });

  return tx;
}

/**
 * Builds a Sui `Transaction` calling `open_treasury::treasury::create_allocation`.
 */
export function buildCreateAllocationTransaction(params: {
  adminCapId: string;
  category: string;
  description: string;
  amountMist: bigint;
  packageId?: string;
  treasuryObjectId?: string;
}): Transaction {
  const packageId = params.packageId ?? SUI_TREASURY_CONFIG.packageId;
  const treasuryObjectId =
    params.treasuryObjectId ?? SUI_TREASURY_CONFIG.treasuryObjectId;

  if (!packageId || !treasuryObjectId) {
    throw new Error("Sui treasury package or object ID is not configured.");
  }

  const tx = new Transaction();
  tx.moveCall({
    target: `${packageId}::${SUI_TREASURY_CONFIG.moduleName}::create_allocation`,
    arguments: [
      tx.object(params.adminCapId),
      tx.object(treasuryObjectId),
      tx.pure.string(params.category),
      tx.pure.string(params.description),
      tx.pure.u64(params.amountMist),
      tx.object(SUI_CLOCK_OBJECT_ID),
    ],
  });

  return tx;
}

/**
 * Builds a Sui `Transaction` calling `open_treasury::treasury::disburse`.
 */
export function buildDisburseTransaction(params: {
  adminCapId: string;
  allocationId: bigint;
  recipient: string;
  amountMist: bigint;
  purpose: string;
  receiptHashBytes: number[];
  packageId?: string;
  treasuryObjectId?: string;
}): Transaction {
  const packageId = params.packageId ?? SUI_TREASURY_CONFIG.packageId;
  const treasuryObjectId =
    params.treasuryObjectId ?? SUI_TREASURY_CONFIG.treasuryObjectId;

  if (!packageId || !treasuryObjectId) {
    throw new Error("Sui treasury package or object ID is not configured.");
  }

  const tx = new Transaction();
  tx.moveCall({
    target: `${packageId}::${SUI_TREASURY_CONFIG.moduleName}::disburse`,
    arguments: [
      tx.object(params.adminCapId),
      tx.object(treasuryObjectId),
      tx.pure.u64(params.allocationId),
      tx.pure.address(params.recipient),
      tx.pure.u64(params.amountMist),
      tx.pure.string(params.purpose),
      tx.pure.vector("u8", params.receiptHashBytes),
      tx.object(SUI_CLOCK_OBJECT_ID),
    ],
  });

  return tx;
}

/**
 * Builds a Sui `Transaction` calling `open_treasury::treasury::record_audit_checkpoint`.
 */
export function buildRecordAuditCheckpointTransaction(params: {
  adminCapId: string;
  merkleRootBytes: number[];
  reportUri: string;
  summary: string;
  packageId?: string;
  treasuryObjectId?: string;
}): Transaction {
  const packageId = params.packageId ?? SUI_TREASURY_CONFIG.packageId;
  const treasuryObjectId =
    params.treasuryObjectId ?? SUI_TREASURY_CONFIG.treasuryObjectId;

  if (!packageId || !treasuryObjectId) {
    throw new Error("Sui treasury package or object ID is not configured.");
  }

  const tx = new Transaction();
  tx.moveCall({
    target: `${packageId}::${SUI_TREASURY_CONFIG.moduleName}::record_audit_checkpoint`,
    arguments: [
      tx.object(params.adminCapId),
      tx.object(treasuryObjectId),
      tx.pure.vector("u8", params.merkleRootBytes),
      tx.pure.string(params.reportUri),
      tx.pure.string(params.summary),
      tx.object(SUI_CLOCK_OBJECT_ID),
    ],
  });

  return tx;
}
