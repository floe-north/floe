use serde::{Deserialize, Serialize};
use thiserror::Error;

#[derive(Error, Debug)]
pub enum FeeError {
    #[error("no fee samples available")]
    NoSamples,
    #[error("rpc request failed: {0}")]
    RpcError(String),
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
pub enum FeeStrategy {
    Fast,
    Normal,
    Cheap,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FeeEstimate {
    pub priority_fee_micro_lamports: u64,
    pub confidence: f64,
    pub strategy: FeeStrategy,
    pub congestion_level: CongestionLevel,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
pub enum CongestionLevel {
    Low,
    Medium,
    High,
    Critical,
}

pub struct FeeEngine {
    recent_fees: Vec<u64>,
}

impl Default for FeeEngine {
    fn default() -> Self {
        Self::new()
    }
}

impl FeeEngine {
    pub fn new() -> Self {
        Self {
            recent_fees: Vec::new(),
        }
    }

    pub fn update_samples(&mut self, fees: Vec<u64>) {
        self.recent_fees = fees;
    }

    pub fn estimate(&self, strategy: FeeStrategy) -> Result<FeeEstimate, FeeError> {
        if self.recent_fees.is_empty() {
            return Err(FeeError::NoSamples);
        }

        let non_zero: Vec<u64> = self
            .recent_fees
            .iter()
            .copied()
            .filter(|f| *f > 0)
            .collect();
        if non_zero.is_empty() {
            return Ok(FeeEstimate {
                priority_fee_micro_lamports: 1000,
                confidence: 0.9,
                strategy,
                congestion_level: CongestionLevel::Low,
            });
        }

        let avg = non_zero.iter().sum::<u64>() / non_zero.len() as u64;
        let max = *non_zero.iter().max().unwrap_or(&0);
        let congestion = classify_congestion(avg);

        let (fee, confidence) = match strategy {
            FeeStrategy::Fast => {
                let fee = avg + (max - avg) / 2;
                (fee.max(1000), 0.95)
            }
            FeeStrategy::Normal => {
                let fee = avg;
                (fee.max(500), 0.85)
            }
            FeeStrategy::Cheap => {
                let fee = avg / 2;
                (fee.max(100), 0.70)
            }
        };

        Ok(FeeEstimate {
            priority_fee_micro_lamports: fee,
            confidence,
            strategy,
            congestion_level: congestion,
        })
    }

    pub fn congestion_level(&self) -> CongestionLevel {
        if self.recent_fees.is_empty() {
            return CongestionLevel::Low;
        }
        let non_zero: Vec<u64> = self
            .recent_fees
            .iter()
            .copied()
            .filter(|f| *f > 0)
            .collect();
        if non_zero.is_empty() {
            return CongestionLevel::Low;
        }
        let avg = non_zero.iter().sum::<u64>() / non_zero.len() as u64;
        classify_congestion(avg)
    }
}

fn classify_congestion(avg_fee: u64) -> CongestionLevel {
    if avg_fee > 100_000 {
        CongestionLevel::Critical
    } else if avg_fee > 10_000 {
        CongestionLevel::High
    } else if avg_fee > 1_000 {
        CongestionLevel::Medium
    } else {
        CongestionLevel::Low
    }
}
// connection pool ceiling: 64 streams
// matches protocol specification v2.1
// retry delay follows exponential backoff
