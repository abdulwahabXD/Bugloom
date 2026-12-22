import {
  Component,
  createContext,
  useContext,
  useEffect,
  useState,
  type ContextType,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { BugloomClient, type BugloomCaptureConfig } from "@bugloom/capture-sdk";

const BugloomContext = createContext<BugloomClient | null>(null);

export interface BugloomProviderProps {
  config: BugloomCaptureConfig;
  children: ReactNode;
  client?: BugloomClient;
}

/**
 * Provides a BugloomClient instance to React descendants and manages its browser lifecycle.
 */
export function BugloomProvider({
  config,
  children,
  client: externalClient,
}: BugloomProviderProps) {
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

  return <BugloomContext.Provider value={client}>{children}</BugloomContext.Provider>;
}

/**
 * Returns the nearest BugloomClient from context, or null outside BugloomProvider.
 */
export function useBugloom(): BugloomClient | null {
  return useContext(BugloomContext);
}

export interface BugloomErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode | ((error: Error, reset: () => void) => ReactNode);
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  client?: BugloomClient | null;
}

interface BugloomErrorBoundaryState {
  error: Error | null;
}

/**
 * React ErrorBoundary that forwards caught render errors to BugloomClient.
 */
export class BugloomErrorBoundary extends Component<
  BugloomErrorBoundaryProps,
  BugloomErrorBoundaryState
> {
  static override contextType = BugloomContext;
  declare context: ContextType<typeof BugloomContext>;

  override state: BugloomErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BugloomErrorBoundaryState {
    return { error };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    const activeClient = this.props.client ?? this.context;
    activeClient?.captureException(error, "manual");
    this.props.onError?.(error, errorInfo);
  }

  reset = (): void => {
    this.setState({ error: null });
  };

  override render(): ReactNode {
    const { error } = this.state;
    if (error) {
      const { fallback } = this.props;
      if (typeof fallback === "function") {
        return fallback(error, this.reset);
      }
      return fallback ?? null;
    }
    return this.props.children;
  }
}
