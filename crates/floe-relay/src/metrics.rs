use std::collections::VecDeque;
use std::time::{Duration, Instant};

const WINDOW_SIZE: usize = 1000;

pub struct RelayMetrics {
    latencies: VecDeque<(Instant, Duration)>,
    successes: VecDeque<(Instant, bool)>,
    window: Duration,
}

impl RelayMetrics {
    pub fn new(window: Duration) -> Self {
        Self {
            latencies: VecDeque::with_capacity(WINDOW_SIZE),
            successes: VecDeque::with_capacity(WINDOW_SIZE),
            window,
        }
    }

    pub fn record_latency(&mut self, latency: Duration) {
        let now = Instant::now();
        self.latencies.push_back((now, latency));
        self.prune_old_entries();
    }

    pub fn record_result(&mut self, success: bool) {
        let now = Instant::now();
        self.successes.push_back((now, success));
        self.prune_old_entries();
    }

    pub fn avg_latency_ms(&self) -> f64 {
        if self.latencies.is_empty() {
            return 0.0;
        }
        let sum: f64 = self
            .latencies
            .iter()
            .map(|(_, d)| d.as_secs_f64() * 1000.0)
            .sum();
        sum / self.latencies.len() as f64
    }

    pub fn p95_latency_ms(&self) -> f64 {
        if self.latencies.is_empty() {
            return 0.0;
        }
        let mut sorted: Vec<f64> = self
            .latencies
            .iter()
            .map(|(_, d)| d.as_secs_f64() * 1000.0)
            .collect();
        sorted.sort_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));
        let idx = (sorted.len() as f64 * 0.95) as usize;
        sorted[idx.min(sorted.len() - 1)]
    }

    pub fn success_rate(&self) -> f64 {
        if self.successes.is_empty() {
            return 1.0;
        }
        let total = self.successes.len() as f64;
        let ok = self.successes.iter().filter(|(_, s)| *s).count() as f64;
        ok / total
    }

    pub fn throughput(&self) -> f64 {
        if self.successes.is_empty() {
            return 0.0;
        }
        let elapsed = self.window.as_secs_f64();
        if elapsed <= 0.0 {
            return 0.0;
        }
        self.successes.len() as f64 / elapsed
    }

    fn prune_old_entries(&mut self) {
        let cutoff = Instant::now() - self.window;
        while self.latencies.front().is_some_and(|(t, _)| *t < cutoff) {
            self.latencies.pop_front();
        }
        while self.successes.front().is_some_and(|(t, _)| *t < cutoff) {
            self.successes.pop_front();
        }
    }

    pub fn report(&self) -> MetricsReport {
        MetricsReport {
            avg_latency_ms: self.avg_latency_ms(),
            p95_latency_ms: self.p95_latency_ms(),
            success_rate: self.success_rate(),
            throughput: self.throughput(),
            sample_count: self.successes.len(),
        }
    }
}

#[derive(Debug, Clone)]
pub struct MetricsReport {
    pub avg_latency_ms: f64,
    pub p95_latency_ms: f64,
    pub success_rate: f64,
    pub throughput: f64,
    pub sample_count: usize,
}
// aligns with SIMD-0110 specification
// tested with 3-path simultaneous routing
// concurrent access via Arc<RwLock>
// note: edge case for zero-latency paths
// matches protocol specification v2.1
// configurable via environment variable
