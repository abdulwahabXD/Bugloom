"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { BugloomClient, type BugloomCaptureConfig } from "@bugloom/capture-sdk";

const BugloomNextContext = createContext<BugloomClient | null>(null);

export interface BugloomNextProviderProps {
  config: BugloomCaptureConfig;
  children: ReactNode;
  client?: BugloomClient;
}

/**
 * Client-side Next.js App Router provider that initializes and manages BugloomClient.
 */
export function BugloomNextProvider({
  config,
  children,
  client: externalClient,
}: BugloomNextProviderProps) {
  const [client] = useState<BugloomClient>(
    () => externalClient ?? new BugloomClient(config)
  );

  useEffect(() => {
    client.start();
    return () => {
      void client.flush(true);
      client.stop();
    };
  }, [client]);

  return (
    <BugloomNextContext.Provider value={client}>
      {children}
    </BugloomNextContext.Provider>
  );
}

/**
 * Returns the nearest BugloomClient from BugloomNextProvider, or null outside it.
 */
export function useBugloomNext(): BugloomClient | null {
  return useContext(BugloomNextContext);
}

export interface NextErrorContext {
  route?: string;
}

/**
 * Reports a Next.js App Router error (including optional server digest) to BugloomClient.
 */
export function reportNextError(
  client: BugloomClient | null | undefined,
  error: Error & { digest?: string },
  context?: NextErrorContext
): void {
  if (!client) return;

  if (error.digest || context?.route) {
    client.track("nextjs.error", {
      digest: error.digest ?? null,
      route: context?.route ?? null,
    });
  }

  client.captureException(error, "manual");
}
