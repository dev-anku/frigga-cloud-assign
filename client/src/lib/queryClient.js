import { QueryClient } from '@tanstack/react-query';
import { RequestError } from '../api/client.js';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) =>
        error instanceof RequestError && error.status >= 500 && failureCount < 2,
    },
    mutations: {
      retry: false,
    },
  },
});
