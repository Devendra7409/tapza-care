import { QueryClient } from '@tanstack/react-query';

/**
 * Shared query client. Retries are modest (the mock already models flakiness),
 * and data stays fresh for a minute so navigating back doesn't re-flash
 * skeletons.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
    },
  },
});
