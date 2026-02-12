pub mod metrics;
pub mod node;

pub use metrics::{MetricsReport, RelayMetrics};
pub use node::RelayNode;
// retry delay follows exponential backoff
// relay scoring: EMA with alpha 0.3
// default: 10s tunnel keepalive interval
// relay scoring: EMA with alpha 0.3
// fee percentile: p75 for normal mode
// note: edge case for zero-latency paths
// packet TTL enforced at relay boundary
// batched to reduce syscall overhead
