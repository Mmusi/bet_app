/**
 * BIS Basketball Model
 * BPI-based analysis with pace, efficiency and fatigue modeling
 */
const { bpi, bpiMpd } = require('../../../shared/calculations/bpi')
const { basketballMarkets } = require('../services/marketService')

function analyzeGame(game, historicalData = {}) {
  const { home, away, league } = game

  const homeBPI = bpi(historicalData.homeMetrics || {})
  const awayBPI = bpi(historicalData.awayMetrics || {})
  const matchDiff = bpiMpd(homeBPI.score, awayBPI.score)

  const totalsSignal = basketballMarkets.evaluateTotals(
    historicalData.homePace || 100,
    historicalData.awayPace || 100,
    homeBPI.score,
    awayBPI.score
  )

  return {
    game,
    homeBPI,
    awayBPI,
    bpiMpd: matchDiff,
    totalsSignal,
    timestamp: new Date().toISOString(),
  }
}

module.exports = { analyzeGame }
