"use client";

import type { ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";

import { queryClient } from "@/lib/queryClient";

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Wraps the application with global context providers (e.g., TanStack Query).
 * Redux Provider can be added here when the global store is implemented.
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
