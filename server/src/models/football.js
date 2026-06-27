/**
 * BIS Football Model
 * Coordinates TPI, LPI, MPD, and market evaluation for football
 */
const { tpi, mpd } = require('../../../shared/calculations/tpi')
const { mei } = require('../../../shared/calculations/mei')
const { footballMarkets } = require('../services/marketService')
const { signalEngine } = require('../core/signalEngine')

/**
 * Full football analysis pipeline for a fixture
 */
function analyzeFixture(fixture, historicalData = {}) {
  const { home, away, league, odds_home, odds_draw, odds_away } = fixture

  // 1. Compute TPI for both teams
  const homeTPI = tpi(historicalData.homeMetrics || {})
  const awayTPI = tpi(historicalData.awayMetrics || {})

  // 2. Match differential
  const matchDiff = mpd(homeTPI.score, awayTPI.score)

  // 3. MEI (placeholder — would read from DB in production)
  const meiResult = { score: 42, zone: 'inefficient' }

  // 4. Market evaluation
  const btts = footballMarkets.evaluateBTTS(
    homeTPI.score,
    awayTPI.score,
    historicalData.homeDefScore || 60,
    historicalData.awayDefScore || 60
  )

  const extremeUnder = footballMarkets.evaluateExtremeUnder(
    historicalData.lpiScore || 55,
    matchDiff,
    meiResult.score
  )

  return {
    fixture,
    homeTPI,
    awayTPI,
    mpd: matchDiff,
    mei: meiResult,
    markets: { btts, extremeUnder },
    timestamp: new Date().toISOString(),
  }
}

module.exports = { analyzeFixture }
