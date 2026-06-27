/**
 * BIS Hypotheses Model
 * Manages the live learning hypothesis registry
 */
const queries = require('../db/queries')
const { LEARNING } = require('../../../shared/constants/thresholds')

const DEFAULT_HYPOTHESES = [
  { id: 'H006', name: 'BTTS Asymmetry', sport: 'football', status: 'Strong', sample_size: 247, roi: 8.4, clv: 3.2, brier_score: 0.221 },
  { id: 'H007', name: 'Extreme Under Model', sport: 'football', status: 'Elite', sample_size: 189, roi: 14.7, clv: 5.8, brier_score: 0.198 },
  { id: 'H008', name: 'MPD Dominance Play', sport: 'football', status: 'Elite', sample_size: 401, roi: 11.2, clv: 4.6, brier_score: 0.209 },
  { id: 'H101', name: 'Darts Tier Gap Model', sport: 'darts', status: 'Moderate', sample_size: 312, roi: 5.1, clv: 1.9, brier_score: 0.241 },
  { id: 'H102', name: 'Circuit Volatility Edge', sport: 'darts', status: 'Strong', sample_size: 156, roi: 7.8, clv: 2.9, brier_score: 0.228 },
  { id: 'H201', name: 'Basketball Pace Model', sport: 'basketball', status: 'Developing', sample_size: 88, roi: 2.3, clv: 0.8, brier_score: 0.264 },
]

function seedHypotheses() {
  for (const h of DEFAULT_HYPOTHESES) {
    queries.upsertHypothesis(h)
  }
}

function getAll() {
  return queries.getHypotheses()
}

function updateAfterResult(hypothesisId, profit, predictedProb, actualOutcome) {
  const all = queries.getHypotheses()
  const h = all.find(h => h.id === hypothesisId)
  if (!h) return

  const newSample = h.sample_size + 1
  const newROI = ((h.roi * h.sample_size + profit) / newSample)

  // Brier score update: running average with decay
  const brierThisBet = Math.pow(predictedProb - actualOutcome, 2)
  const newBrier = h.brier_score * (1 - LEARNING.BRIER_DECAY_RATE) + brierThisBet * LEARNING.BRIER_DECAY_RATE

  // Status upgrade logic
  let status = h.status
  if (newROI > 12 && newSample > 200) status = 'Elite'
  else if (newROI > 7 && newSample > 100) status = 'Strong'
  else if (newROI > 3 && newSample > 50) status = 'Moderate'
  else if (newSample >= LEARNING.MIN_SAMPLE_SIZE) status = 'Developing'

  queries.upsertHypothesis({
    ...h,
    sample_size: newSample,
    roi: Math.round(newROI * 100) / 100,
    brier_score: Math.round(newBrier * 10000) / 10000,
    status,
  })
}

module.exports = { seedHypotheses, getAll, updateAfterResult, DEFAULT_HYPOTHESES }
