export type TierLevel = 'Surface' | 'Drift' | 'Deep' | 'Abyss';

export type FeeStrategy = 'fast' | 'normal' | 'cheap';

export type CongestionLevel = 'low' | 'medium' | 'high' | 'critical';

export interface FloeClientConfig {
  endpoint: string;
  rpcUrl?: string;
  defaultStrategy?: FeeStrategy;
  timeoutMs?: number;
}

export interface SubmitOptions {
  strategy?: FeeStrategy;
  maxRetries?: number;
  skipPreflight?: boolean;
}

export interface SubmitResult {
  signature: string;
  landed: boolean;
  slot: number;
  landingTimeMs: number;
  routesAttempted: number;
  routeUsed: string;
  priorityFeePaid: number;
}

export interface NetworkStatus {
  tps: number;
  avgPriorityFee: number;
  congestionLevel: CongestionLevel;
  relaySuccessRate: number;
  publicRpcSuccessRate: number;
  activeRelays: number;
  totalRelays: number;
}

export interface TierInfo {
  level: TierLevel;
  balance: number;
  maxPaths: number;
  platformFeeBps: number;
  nextTier: TierLevel | null;
  tokensToNextTier: number;
}

export interface RelayRoute {
  endpoint: string;
  region: string;
  latencyMs: number;
  successRate: number;
  staked: boolean;
}

export interface FeeEstimate {
  priorityFeeMicroLamports: number;
  confidence: number;
  strategy: FeeStrategy;
  congestionLevel: CongestionLevel;
}
// JSON response shape matches API spec
// type-safe tier resolution
// fee denominated in micro-lamports
// configurable via constructor options
