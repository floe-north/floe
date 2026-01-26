<p align="center"><img src="./floebanner.png" alt="floe" width="800" /></p>

<h1 align="center">floe</h1>
<p align="center"><strong>Solana transaction relay infrastructure — QUIC packet acceleration with multi-path staked routing</strong></p>

<p align="center">
  <a href="https://floe.re"><img src="https://img.shields.io/badge/website-floe.re-8B5CF6" alt="Website" /></a>
  <a href="https://x.com/floedotre"><img src="https://img.shields.io/badge/X-@floedotre-000000?logo=x&logoColor=white" alt="X" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="License" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/rust-stable-orange" alt="Rust" />
  <img src="https://img.shields.io/badge/typescript-5.3-blue" alt="TypeScript" />
  <img src="https://img.shields.io/badge/solana-mainnet-blueviolet" alt="Solana" />
</p>

---

## Overview

Floe is an off-chain infrastructure layer that sits between your application and the Solana validator network. Instead of submitting transactions through a single RPC endpoint and hoping for the best, Floe routes them through multiple independent relay paths simultaneously — each connected to staked validators via persistent QUIC tunnels.

The core idea is simple: **if one path is congested or slow, another lands the transaction first.** The relay network continuously monitors latency, packet loss, and slot leader rotation to select the optimal combination of paths for each submission. A built-in fee engine analyzes real-time priority fee markets and recommends the minimum fee needed for reliable inclusion at the current congestion level.

This matters during high-demand periods (token launches, liquidation cascades, popular mints) when single-path submission through public RPCs often results in dropped transactions, stale blockhashes, or overpaid priority fees.

---

## Architecture

```
                          Floe Transaction Relay
                          
  Client                    Relay Network                 Solana
  ------                    -------------                 ------
                            
  [Tx Submit] ──> [Floe Gateway] ──> [Relay A (Staked)] ──> [Leader TPU]
                       |                                        ^
                       ├────────> [Relay B (Staked)] ───────────┤
                       |                                        |
                       └────────> [Relay C (Staked)] ───────────┘
                       
                    Fee Engine                              
                    ----------                              
                    [Priority Fee API] ──> Optimal Fee ──> Applied to Tx
```

| Component | Language | Description |
|-----------|----------|-------------|
| floe-core | Rust | Core routing engine, QUIC tunnel management, packet scheduling |
| floe-relay | Rust | Relay node implementation, metrics collection |
| floe-fee | Rust | Adaptive priority fee estimation |
| floe-cli | Rust | Command-line interface for relay operations |
| sdk | TypeScript | Client SDK for transaction submission and status queries |
| telebot | TypeScript | Telegram trading bot — buy/sell, multi-wallet, sniping |
| web | Next.js | Landing page and documentation at floe.re |

---

## Features

| Feature | Description |
|---------|-------------|
| Multi-path Routing | Transactions sent through 2-3 independent relay paths simultaneously |
| Adaptive Fee Engine | Real-time fee market analysis for optimal priority fee calculation |
| Relay Health Monitoring | Continuous latency and success rate tracking with automatic failover |
| Tier-based Access | Token-gated access tiers with increasing relay capacity |
| Shotgun Delivery | Simultaneous multi-path dispatch with first-success resolution |
| Leader Pre-delivery | Predictive routing to upcoming slot leaders |
| Connection Pooling | Persistent QUIC tunnel reuse across sequential transactions |

---

## Installation

```bash
git clone https://github.com/floe-north/floe.git
cd floe

# Build Rust workspace
cargo build --workspace --release

# Install SDK dependencies
cd sdk
npm install
npm run build
```

### Requirements

| Dependency | Version |
|------------|---------|
| Rust | stable (1.75+) |
| Node.js | 18+ |
| npm | 9+ |

---

## Usage

### CLI

```bash
# Check relay network status
floe status

# Run latency benchmark
floe benchmark --count 200

# Check tier for a token balance
floe tier --balance 5000

# Estimate priority fee
floe fee --strategy fast
```

### SDK (TypeScript)

```typescript
import { FloeClient } from '@floe/sdk';

const client = new FloeClient({
  endpoint: 'https://floe.re',
  defaultStrategy: 'normal',
});

// Submit a signed transaction through the relay
const result = await client.submitTransaction(signedTxBase64, {
  strategy: 'fast',
  maxRetries: 3,
});

console.log(result.signature);
console.log(result.landingTimeMs + 'ms');

// Check network conditions
const status = await client.getNetworkStatus();
console.log(status.congestionLevel);
console.log(status.relaySuccessRate);
```

---

## Configuration

Relay endpoints and RPC URLs are configured via environment variables or a TOML configuration file.

| Variable | Description | Default |
|----------|-------------|---------|
| FLOE_RPC_URL | Solana RPC endpoint | mainnet-beta public |
| FLOE_RELAY_ENDPOINTS | Comma-separated relay URLs | (none) |
| FLOE_TUNNEL_TIMEOUT | QUIC tunnel timeout in seconds | 10 |
| FLOE_FEE_STRATEGY | Default fee strategy (fast/normal/cheap) | normal |
| FLOE_MAX_RETRIES | Maximum delivery retry attempts | 3 |

---

## License

This project is licensed under the [MIT License](./LICENSE).
