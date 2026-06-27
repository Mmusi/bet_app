/**
 * BIS Market Service
 * Evaluates specific market conditions for each sport
 */
const { FOOTBALL_MARKETS, DARTS_MARKETS, BASKETBALL_MARKETS } = require('../../../shared/constants/markets')

/**
 * Football market evaluators
 */
const footballMarkets = {
  /**
   * Over/Under goal markets
   * Triggered by LPI scoring profile + MEI alignment
   */
  evaluateGoalMarkets(lpiScore, homeAvgGoals, awayAvgGoals, meiScore) {
    const combinedAvg = homeAvgGoals + awayAvgGoals
    const results = []

    if (combinedAvg > 2.5 && meiScore < 50) {
      results.push({ market: FOOTBALL_MARKETS.OVER_2_5_FT, strength: 'strong' })
    }
    if (combinedAvg > 1.5) {
      results.push({ market: FOOTBALL_MARKETS.OVER_1_5_FT, strength: 'moderate' })
    }
    return results
  },

  /**
   * Extreme Under System
   * Triggered by: low LPI scoring + balanced MPD + MEI inefficiency alignment
   */
  evaluateExtremeUnder(lpiScore, mpd, meiScore) {
    const balanced = Math.abs(mpd) < 5
    const lowScoring = lpiScore < 60
    const inefficientMarket = meiScore < 50
    return balanced && lowScoring && inefficientMarket
  },

  /**
   * BTTS evaluation
   * YES: mutual attacking weakness or both teams with good offense
   * NO: defensive dominance from either side
   */
  evaluateBTTS(homeTPI, awayTPI, homeDefScore, awayDefScore) {
    const strongDefense = homeDefScore > 75 || awayDefScore > 75
    if (strongDefense) return { market: FOOTBALL_MARKETS.BTTS_NO, reason: 'defensive_dominance' }
    return { market: FOOTBALL_MARKETS.BTTS_YES, reason: 'mutual_attack' }
  },
}

/**
 * Darts market evaluators
 */
const dartsMarkets = {
  evaluateTierGap(playerAPPI, playerBPPI) {
    const gap = Math.abs(playerAPPI - playerBPPI)
    if (gap >= 15) return { market: DARTS_MARKETS.MATCH_WINNER, confidence: 'high', gap }
    if (gap >= 8) return { market: DARTS_MARKETS.MATCH_WINNER, confidence: 'moderate', gap }
    return null
  },
}

/**
 * Basketball market evaluators
 */
const basketballMarkets = {
  evaluateTotals(homePace, awayPace, homeBPI, awayBPI) {
    const combinedPace = (homePace + awayPace) / 2
    if (combinedPace > 102) return { market: BASKETBALL_MARKETS.TOTAL_OVER, pace: combinedPace }
    if (combinedPace < 97) return { market: BASKETBALL_MARKETS.TOTAL_UNDER, pace: combinedPace }
    return null
  },
}

module.exports = { footballMarkets, dartsMarkets, basketballMarkets }
