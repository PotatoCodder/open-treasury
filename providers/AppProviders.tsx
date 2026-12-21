"use client";

import type { ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";

import { WalletConnectModal, Web3Provider } from "@/features/web3";
import { queryClient } from "@/lib/queryClient";

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Wraps the application with global context providers (TanStack Query and Web3 Wallet).
 * Redux Provider can be added here when the global store is implemented.
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <Web3Provider>
        {children}
        <WalletConnectModal />
      </Web3Provider>
    </QueryClientProvider>
  );
}
