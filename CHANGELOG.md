# Changelog

All notable changes to this project will be documented in this file.

## [0.4.0] - 2026-02-15

### Added
- Telegram trading bot with multi-wallet support and pump.fun integration
- Next.js landing page at floe.re
- Jupiter swap routing with QuickNode Metis support

### Changed
- Optimized QUIC connection pool reuse strategy
- Improved relay path selection with latency-weighted scoring
- Reduced fee estimation RPC round trips via batching

### Fixed
- Tunnel timeout handling on high-latency relay paths
- Race condition in multi-path response aggregation
- Relay health check false positives during network jitter

## [0.3.0] - 2026-01-08

### Added
- TypeScript SDK with FloeClient class
- Tier-based access control (Surface, Drift, Deep, Abyss)
- CLI tool for relay status and benchmarking
- GitHub Actions CI for Rust and TypeScript

### Changed
- Refactored relay pool into trait-based architecture
- Unified error types across crates

### Fixed
- Fee calculation overflow for large transaction amounts
- SDK connection lifecycle cleanup on disconnect

## [0.2.0] - 2025-12-11

### Added
- Adaptive priority fee estimation engine
- Relay node health monitoring and automatic failover
- Shotgun delivery strategy with first-success resolution
- Leader schedule prediction for pre-delivery routing

### Changed
- Switched relay scoring from round-robin to latency-weighted
- Reduced memory allocations in packet serialization path

### Fixed
- QUIC stream reset handling during relay disconnect
- Path selection deadlock when all relays report equal latency

## [0.1.0] - 2025-11-15

### Added
- Initial workspace structure with Cargo workspace
- QUIC tunnel manager with connection pooling
- Multi-path routing engine with configurable path count
- Relay path selection algorithm
- Core error types and configuration module
- Basic CLI skeleton
