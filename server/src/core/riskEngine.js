/**
 * BIS Risk Engine
 * Portfolio-level exposure and correlation control
 */
const { STAKING } = require('../../../shared/constants/thresholds')

function checkPortfolioExposure(activeBets, bankroll) {
  const totalExposure = activeBets.reduce((sum, b) => sum + b.stake, 0)
  const exposurePct = totalExposure / bankroll
  return {
    totalExposure,
    exposurePct: Math.round(exposurePct * 10000) / 100,
    withinLimit: exposurePct <= STAKING.MAX_DAILY_EXPOSURE,
    remainingCapacity: Math.max(0, bankroll * STAKING.MAX_DAILY_EXPOSURE - totalExposure),
  }
}

function checkCorrelation(bets) {
  // Detect highly correlated bets (e.g. same match, same league, same sport cluster)
  const sports = bets.map(b => b.sport)
  const uniqueSports = [...new Set(sports)]
  const warning = uniqueSports.length === 1 && bets.length > 3
  return { correlated: warning, message: warning ? 'High sport concentration' : 'OK' }
}

function applyVolatilityScaling(stake, volatility) {
  // Scale down in high-volatility environments
  const scale = Math.max(0.5, 1 - (volatility - 0.5))
  return stake * scale
}

module.exports = { checkPortfolioExposure, checkCorrelation, applyVolatilityScaling }
