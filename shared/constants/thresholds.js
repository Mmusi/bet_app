/**
 * BIS System Thresholds
 */

const SIGNAL_THRESHOLDS = {
  GREEN: 70,   // >= 70% confidence → GREEN
  AMBER: 55,   // >= 55% confidence → AMBER
  RED: 0,      // < 55%  confidence → RED
}

const MEI_THRESHOLDS = {
  EFFICIENT: 80,
  NEUTRAL: 60,
  INEFFICIENT: 40,
  HIGH_EDGE: 0,
}

const RANKING_TIERS = {
  ELITE: { min: 80, max: 100 },
  STRONG: { min: 65, max: 79 },
  AVERAGE: { min: 50, max: 64 },
  WEAK: { min: 0, max: 49 },
}

const STAKING = {
  KELLY_FRACTION: 0.25,       // Use 25% of full Kelly (conservative)
  MAX_EXPOSURE: 0.15,          // Max 15% of bankroll on any single bet
  MAX_DAILY_EXPOSURE: 0.30,    // Max 30% of bankroll exposed per day
  MAX_LAF_DARTS: 0.75,         // Darts LAF cap — max 75% of normal stake
  MIN_MEO: 1.50,               // Absolute minimum odds to execute
}

const LEARNING = {
  BRIER_DECAY_RATE: 0.05,     // How fast older predictions decay
  MIN_SAMPLE_SIZE: 30,         // Minimum bets before hypothesis is evaluated
  LEARNING_RATE: 0.15,
}

module.exports = { SIGNAL_THRESHOLDS, MEI_THRESHOLDS, RANKING_TIERS, STAKING, LEARNING }
