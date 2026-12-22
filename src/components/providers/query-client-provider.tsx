"use client";

import {
  QueryClient,
  QueryClientProvider as QCProvider,
} from "@tanstack/react-query";
import { useState } from "react";

import { ApiError, SessionExpiredError } from "@/lib/api/api-errors";

export function QueryClientProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            gcTime: 5 * 60_000,
            refetchOnWindowFocus: true,
            refetchOnReconnect: true,
            // Definite rejections and expired sessions are not worth retrying.
            retry: (count, error) =>
              !(error instanceof ApiError) &&
              !(error instanceof SessionExpiredError) &&
              count < 2,
          },
          // Mutations are retried explicitly by the user with the same client ID.
          mutations: { retry: false },
        },
      }),
  );

  return <QCProvider client={queryClient}>{children}</QCProvider>;
}
