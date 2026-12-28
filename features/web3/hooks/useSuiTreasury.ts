"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useWeb3 } from "../context/Web3Provider";
import {
  buildCreateAllocationTransaction,
  buildDepositTransaction,
  buildDisburseTransaction,
  buildRecordAuditCheckpointTransaction,
  fetchOnChainTreasuryEvents,
  fetchOnChainTreasurySummary,
  fetchSuiAdminCapId,
  isSuiTreasuryConfigured,
  SUI_TREASURY_CONFIG,
} from "../lib/suiTreasuryContract";
import type { SuiTransactionExecutionResult } from "../types/web3.types";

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

/**
 * Checks whether the currently connected Sui wallet owns the `AdminCap` object
 * required for budget allocations, disbursements, and audit checkpoints.
 */
export function useSuiAdminCap() {
  const { session } = useWeb3();
  const ownerAddress = session?.ecosystem === "sui" ? session.address : "";

  return useQuery({
    queryKey: [
      "sui-admin-cap",
      SUI_TREASURY_CONFIG.network,
      SUI_TREASURY_CONFIG.packageId,
      ownerAddress,
    ],
    queryFn: () => fetchSuiAdminCapId(ownerAddress),
    enabled: Boolean(ownerAddress) && isSuiTreasuryConfigured(),
    staleTime: 30_000,
  });
}

/**
 * React Query mutations for signing and executing `open_treasury::treasury`
 * write calls through the connected Sui wallet, automatically invalidating
 * on-chain summary and events caches on success.
 */
export function useSuiTreasuryMutations() {
  const queryClient = useQueryClient();
  const { signAndExecuteSuiTransaction } = useWeb3();

  const invalidateTreasuryQueries = () => {
    void queryClient.invalidateQueries({ queryKey: ["sui-treasury-summary"] });
    void queryClient.invalidateQueries({ queryKey: ["sui-treasury-events"] });
    void queryClient.invalidateQueries({ queryKey: ["sui-admin-cap"] });
  };

  const depositMutation = useMutation<
    SuiTransactionExecutionResult,
    Error,
    { amountMist: bigint; memo: string }
  >({
    mutationFn: async (input) => {
      const tx = buildDepositTransaction(input);
      return signAndExecuteSuiTransaction(tx);
    },
    onSuccess: invalidateTreasuryQueries,
  });

  const createAllocationMutation = useMutation<
    SuiTransactionExecutionResult,
    Error,
    {
      adminCapId: string;
      category: string;
      description: string;
      amountMist: bigint;
    }
  >({
    mutationFn: async (input) => {
      const tx = buildCreateAllocationTransaction(input);
      return signAndExecuteSuiTransaction(tx);
    },
    onSuccess: invalidateTreasuryQueries,
  });

  const disburseMutation = useMutation<
    SuiTransactionExecutionResult,
    Error,
    {
      adminCapId: string;
      allocationId: bigint;
      recipient: string;
      amountMist: bigint;
      purpose: string;
      receiptHashBytes: number[];
    }
  >({
    mutationFn: async (input) => {
      const tx = buildDisburseTransaction(input);
      return signAndExecuteSuiTransaction(tx);
    },
    onSuccess: invalidateTreasuryQueries,
  });

  const recordCheckpointMutation = useMutation<
    SuiTransactionExecutionResult,
    Error,
    {
      adminCapId: string;
      merkleRootBytes: number[];
      reportUri: string;
      summary: string;
    }
  >({
    mutationFn: async (input) => {
      const tx = buildRecordAuditCheckpointTransaction(input);
      return signAndExecuteSuiTransaction(tx);
    },
    onSuccess: invalidateTreasuryQueries,
  });

  return {
    depositMutation,
    createAllocationMutation,
    disburseMutation,
    recordCheckpointMutation,
  };
}
