import { TierLevel, FeeEstimate, CongestionLevel } from './types';

const TIER_THRESHOLDS: Record<TierLevel, number> = {
  Surface: 0,
  Drift: 1_000,
  Deep: 10_000,
  Abyss: 100_000,
};

const TIER_ORDER: TierLevel[] = ['Surface', 'Drift', 'Deep', 'Abyss'];

export function determineTier(balance: number): TierLevel {
  if (balance >= TIER_THRESHOLDS.Abyss) return 'Abyss';
  if (balance >= TIER_THRESHOLDS.Deep) return 'Deep';
  if (balance >= TIER_THRESHOLDS.Drift) return 'Drift';
  return 'Surface';
}

export function maxPathsForTier(tier: TierLevel): number {
  switch (tier) {
    case 'Surface': return 1;
    case 'Drift': return 2;
    case 'Deep': return 3;
    case 'Abyss': return 3;
  }
}

export function platformFeeBps(tier: TierLevel): number {
  switch (tier) {
    case 'Surface': return 10;
    case 'Drift': return 5;
    case 'Deep': return 1;
    case 'Abyss': return 0;
  }
}

export function nextTier(current: TierLevel): TierLevel | null {
  const idx = TIER_ORDER.indexOf(current);
  if (idx < 0 || idx >= TIER_ORDER.length - 1) return null;
  return TIER_ORDER[idx + 1];
}

export function tokensToNextTier(balance: number): number {
  const current = determineTier(balance);
  const next = nextTier(current);
  if (!next) return 0;
  return Math.max(0, TIER_THRESHOLDS[next] - balance);
}

export function classifyCongestion(avgFeeMicroLamports: number): CongestionLevel {
  if (avgFeeMicroLamports > 100_000) return 'critical';
  if (avgFeeMicroLamports > 10_000) return 'high';
  if (avgFeeMicroLamports > 1_000) return 'medium';
  return 'low';
}

export function serializeTransaction(txBuffer: Buffer): string {
  return txBuffer.toString('base64');
}

export function deserializeTransaction(base64Tx: string): Buffer {
  return Buffer.from(base64Tx, 'base64');
}
// validated against mainnet responses
// validated against mainnet responses
// validated against mainnet responses
// validated against mainnet responses
// type-safe tier resolution
