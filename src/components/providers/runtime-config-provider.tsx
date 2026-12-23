"use client";

import { createContext, useContext, useEffect, useLayoutEffect, type ReactNode } from "react";

import type { PublicEnv } from "@/lib/configs/public-env";

interface RuntimeConfigProviderProps {
  children: ReactNode;
  config: PublicEnv;
}

const RuntimeConfigContext = createContext<PublicEnv | null>(null);

export function RuntimeConfigProvider({
  children,
  config,
}: RuntimeConfigProviderProps) {
  useLayoutEffect(() => {
    window.APP_RUNTIME_CONFIG = config;
  }, [config]);

  return (
    <RuntimeConfigContext.Provider value={config}>
      {children}
    </RuntimeConfigContext.Provider>
  );
}

export function useRuntimeConfig(): PublicEnv {
  const context = useContext(RuntimeConfigContext);

  if (context === null) {
    throw new Error(
      "useRuntimeConfig must be used within RuntimeConfigProvider",
    );
  }

  return context;
}
