import { QueryClient } from "@tanstack/react-query";

/**
 * Shared TanStack Query client instance.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
    },
  },
});
