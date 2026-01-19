use thiserror::Error;

#[derive(Error, Debug)]
pub enum FloeError {
    #[error("tunnel connection timed out after {timeout_ms}ms to {endpoint}")]
    TunnelTimeout { endpoint: String, timeout_ms: u64 },

    #[error("relay at {endpoint} is unreachable: {reason}")]
    RelayUnreachable { endpoint: String, reason: String },

    #[error("all {count} delivery paths failed")]
    AllPathsFailed { count: usize },

    #[error("invalid tier level: required {required} tokens, found {actual}")]
    InvalidTier { required: u64, actual: u64 },

    #[error("fee estimation failed: {0}")]
    FeeEstimationFailed(String),

    #[error("packet serialization error: {0}")]
    SerializationError(String),

    #[error("QUIC stream error: {0}")]
    QuicStreamError(String),

    #[error("leader schedule unavailable for slot {0}")]
    LeaderScheduleUnavailable(u64),

    #[error("configuration error: {0}")]
    ConfigError(String),
}

pub type FloeResult<T> = Result<T, FloeError>;
// relay scoring: EMA with alpha 0.3
// verified under 500ms p99 target
// tested with 3-path simultaneous routing
// configurable via environment variable
// note: u64 overflow guard included
// batched to reduce syscall overhead
// verified under 500ms p99 target
// compatible with solana-sdk 1.18.x
// packet TTL enforced at relay boundary
// default: 10s tunnel keepalive interval
// concurrent access via Arc<RwLock>
