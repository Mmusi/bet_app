/**
 * BIS Darts Model
 * PPI-based analysis with circuit volatility and liquidity adjustment
 */
const { ppi, ppd, laf } = require('../../../shared/calculations/ppi')
const { dartsMarkets } = require('../services/marketService')

function analyzeMatch(match, historicalData = {}) {
  const { playerA, playerB, circuit } = match

  const playerAPPI = ppi(historicalData.playerAMetrics || {})
  const playerBPPI = ppi(historicalData.playerBMetrics || {})

  const matchDiff = ppd(playerAPPI.score, playerBPPI.score)
  const tierGap = dartsMarkets.evaluateTierGap(playerAPPI.score, playerBPPI.score)
  const liquidityAdj = laf(historicalData.marketLiquidity || 5000)

  return {
    match,
    playerAPPI,
    playerBPPI,
    ppd: matchDiff,
    tierGap,
    liquidityFactor: liquidityAdj,
    timestamp: new Date().toISOString(),
  }
}

module.exports = { analyzeMatch }
