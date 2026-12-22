"use client";

import { useQuery } from "@tanstack/react-query";

import {
  fetchOnChainTreasuryEvents,
  fetchOnChainTreasurySummary,
  isSuiTreasuryConfigured,
  SUI_TREASURY_CONFIG,
} from "../lib/suiTreasuryContract";

/**
 * React Query hook that fetches the live on-chain `Treasury` object summary
 * from the Sui Move smart contract.
 */
export function useSuiTreasurySummary(
  objectId = SUI_TREASURY_CONFIG.treasuryObjectId
) {
  return useQuery({
    queryKey: ["sui-treasury-summary", SUI_TREASURY_CONFIG.network, objectId],
    queryFn: () => fetchOnChainTreasurySummary(objectId),
    enabled: Boolean(objectId),
    staleTime: 15_000,
  });
}

/**
 * React Query hook that fetches recent immutable transparency events emitted
 * by the `open_treasury::treasury` Sui Move module.
 */
export function useSuiTreasuryEvents(
  limit = 20,
  packageId = SUI_TREASURY_CONFIG.packageId
) {
  return useQuery({
    queryKey: [
      "sui-treasury-events",
      SUI_TREASURY_CONFIG.network,
      packageId,
      limit,
    ],
    queryFn: () => fetchOnChainTreasuryEvents(limit, packageId),
    enabled: Boolean(packageId) && isSuiTreasuryConfigured(),
    staleTime: 15_000,
  });
}
