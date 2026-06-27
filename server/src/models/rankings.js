/**
 * BIS Rankings Model
 * Manages TPI/PPI/BPI persistence and retrieval
 */
const queries = require('../db/queries')
const { getTier } = require('../../../shared/calculations/tpi')

function saveRanking({ entityId, sport, type, score, confidenceLow, confidenceHigh }) {
  const tier = getTier(score)
  return queries.upsertRanking({
    entity_id: entityId,
    sport,
    type,
    score,
    tier,
    confidence_low: confidenceLow || score - 3,
    confidence_high: confidenceHigh || score + 3,
  })
}

function getRankings(sport, type) {
  return queries.getRankings(sport, type)
}

function getTierForScore(score) {
  return getTier(score)
}

module.exports = { saveRanking, getRankings, getTierForScore }
