import {
  FloeClientConfig,
  SubmitOptions,
  SubmitResult,
  NetworkStatus,
  TierInfo,
  FeeEstimate,
  FeeStrategy,
} from './types';
import { determineTier, maxPathsForTier, platformFeeBps, nextTier, tokensToNextTier } from './utils';

export class FloeClient {
  private endpoint: string;
  private rpcUrl: string;
  private defaultStrategy: FeeStrategy;
  private timeoutMs: number;

  constructor(config: FloeClientConfig) {
    this.endpoint = config.endpoint;
    this.rpcUrl = config.rpcUrl || 'https://api.mainnet-beta.solana.com';
    this.defaultStrategy = config.defaultStrategy || 'normal';
    this.timeoutMs = config.timeoutMs || 30_000;
  }

  async submitTransaction(
    signedTx: string,
    options?: SubmitOptions
  ): Promise<SubmitResult> {
    const strategy = options?.strategy || this.defaultStrategy;
    const maxRetries = options?.maxRetries || 3;

    const response = await this.request('/api/submit-tx', {
      method: 'POST',
      body: JSON.stringify({
        transaction: signedTx,
        strategy,
        maxRetries,
        skipPreflight: options?.skipPreflight || false,
      }),
    });

    return response as SubmitResult;
  }

  async getNetworkStatus(): Promise<NetworkStatus> {
    const response = await this.request('/api/network-status', {
      method: 'GET',
    });
    return response as NetworkStatus;
  }

  async getTier(walletAddress: string): Promise<TierInfo> {
    const response = await this.request('/api/check-tier', {
      method: 'POST',
      body: JSON.stringify({ wallet: walletAddress }),
    });
    const data = response as { balance: number };
    const tier = determineTier(data.balance);

    return {
      level: tier,
      balance: data.balance,
      maxPaths: maxPathsForTier(tier),
      platformFeeBps: platformFeeBps(tier),
      nextTier: nextTier(tier),
      tokensToNextTier: tokensToNextTier(data.balance),
    };
  }

  async estimateFee(strategy?: FeeStrategy): Promise<FeeEstimate> {
    const response = await this.request('/api/estimate-fee', {
      method: 'POST',
      body: JSON.stringify({ strategy: strategy || this.defaultStrategy }),
    });
    return response as FeeEstimate;
  }

  private async request(path: string, init: RequestInit): Promise<unknown> {
    const url = `${this.endpoint}${path}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await fetch(url, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          ...init.headers,
        },
        signal: controller.signal,
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Floe API error ${res.status}: ${text}`);
      }

      return await res.json();
    } finally {
      clearTimeout(timeout);
    }
  }
}
// timeout aligned with server-side config
// AbortController handles cancellation
// JSON response shape matches API spec
// compatible with @solana/web3.js ^1.87
