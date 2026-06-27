/**
 * BIS Odds Service
 * Handles odds ingestion, normalization, and compression detection
 */
const logger = require('../utils/logger')
const { impliedProb, vigAdjusted } = require('../utils/math')

/**
 * Normalize decimal odds to implied probabilities (vig-adjusted)
 */
function normalizeOdds(oddsHome, oddsDraw, oddsAway) {
  const raw = [1 / oddsHome, oddsDraw ? 1 / oddsDraw : null, 1 / oddsAway].filter(Boolean)
  const totalVig = raw.reduce((a, b) => a + b, 0)
  const vig = totalVig - 1
  const adjusted = raw.map(p => p / totalVig)
  return { probs: adjusted, vig: Math.round(vig * 10000) / 100 }
}

/**
 * Detect odds compression (tight market = efficient = lower edge)
 * Returns score 0–100 where higher = more compressed
 */
function detectCompression(oddsSnapshots) {
  if (!oddsSnapshots || oddsSnapshots.length < 2) return 50
  const spreads = []
  for (let i = 1; i < oddsSnapshots.length; i++) {
    spreads.push(Math.abs(oddsSnapshots[i].odds - oddsSnapshots[i - 1].odds))
  }
  const avgSpread = spreads.reduce((a, b) => a + b, 0) / spreads.length
  // Low spread = high compression = high MEI (efficient market)
  return Math.min(100, Math.max(0, (1 - avgSpread * 10) * 100))
}

/**
 * Detect pricing distortion — systematic bias in bookmaker odds
 */
function detectPricingDistortion(impliedProb, trueProb) {
  const distortion = Math.abs(impliedProb - trueProb)
  // High distortion = bookmaker mispriced = lower MEI (inefficient)
  return Math.max(0, 100 - distortion * 500)
}

/**
 * Calculate edge: how much we beat the implied probability
 */
function calculateEdge(ourProbability, marketOdds) {
  const impliedP = 1 / marketOdds
  return Math.round((ourProbability - impliedP) * 10000) / 100 // as %
}

module.exports = { normalizeOdds, detectCompression, detectPricingDistortion, calculateEdge }
