/**
 * BIS MEI (Market Efficiency Index) Engine
 * Detects bookmaker inefficiency zones
 *
 * Score 80-100 = Efficient (avoid)
 * Score 60-79  = Neutral
 * Score 40-59  = Inefficient (edge possible)
 * Score  <40   = High Edge Zone (target)
 */
const { mei: calcMEI } = require('../../../shared/calculations/mei')
const logger = require('../utils/logger')

const MEI_ZONES = {
  EFFICIENT: { min: 80, max: 100, label: 'Efficient', color: '#FF3366' },
  NEUTRAL: { min: 60, max: 79, label: 'Neutral', color: '#FFB800' },
  INEFFICIENT: { min: 40, max: 59, label: 'Inefficient', color: '#00D4FF' },
  HIGH_EDGE: { min: 0, max: 39, label: 'High Edge Zone', color: '#00FF88' },
}

function getZone(score) {
  for (const [key, zone] of Object.entries(MEI_ZONES)) {
    if (score >= zone.min && score <= zone.max) return { key, ...zone }
  }
  return MEI_ZONES.NEUTRAL
}

function calculate(sport) {
  // In production this reads from DB analysis of recent odds movements
  // Placeholder scores per sport (would be dynamically computed)
  const scores = {
    football: 42,
    darts: 38,
    basketball: 58,
  }

  const score = scores[sport] ?? 55
  const zone = getZone(score)

  logger.info(`[MEI] ${sport}: score=${score} zone=${zone.label}`)

  return {
    sport,
    score,
    zone: zone.key.toLowerCase().replace('_', '-'),
    label: zone.label,
    color: zone.color,
    calculatedAt: new Date().toISOString(),
  }
}

module.exports = { calculate, getZone, MEI_ZONES }
