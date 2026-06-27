/**
 * BIS Feature Engine
 * Extracts and computes features from raw event data
 * Feeds into TPI / PPI / BPI calculators
 */
const { tpi } = require('../../../shared/calculations/tpi')
const { ppi } = require('../../../shared/calculations/ppi')
const { bpi } = require('../../../shared/calculations/bpi')
const logger = require('../utils/logger')

/**
 * Extract features from a football event and compute TPI
 */
function extractFootballFeatures(event, historicalData = {}) {
  const {
    homeFormScores = [1, 1, 0, 1, 1],
    awayFormScores = [0, 1, 1, 0, 1],
    homeGoalsScored = [2, 1, 0, 3, 2],
    homeGoalsConceded = [0, 1, 2, 0, 1],
    awayGoalsScored = [1, 2, 1, 0, 2],
    awayGoalsConceded = [2, 1, 1, 2, 0],
  } = historicalData

  const avgForm = (arr) => (arr.reduce((a, b) => a + b, 0) / arr.length) * 100
  const avgGoals = (arr) => (arr.reduce((a, b) => a + b, 0) / arr.length)

  const homeMetrics = {
    formScore: avgForm(homeFormScores),
    offenseScore: Math.min(100, avgGoals(homeGoalsScored) * 30),
    defenseScore: Math.max(0, 100 - avgGoals(homeGoalsConceded) * 25),
    volatilityScore: 60,
    opponentScore: 55,
    marketScore: 55,
    pressureScore: 60,
  }

  const awayMetrics = {
    formScore: avgForm(awayFormScores),
    offenseScore: Math.min(100, avgGoals(awayGoalsScored) * 30),
    defenseScore: Math.max(0, 100 - avgGoals(awayGoalsConceded) * 25),
    volatilityScore: 55,
    opponentScore: 50,
    marketScore: 50,
    pressureScore: 55,
  }

  return {
    home: tpi(homeMetrics),
    away: tpi(awayMetrics),
  }
}

/**
 * Extract features for darts and compute PPI
 */
function extractDartsFeatures(player, historicalData = {}) {
  const {
    recentAverages = [98, 102, 95, 105, 99],
    checkoutPcts = [0.42, 0.38, 0.45, 0.40, 0.41],
    firstNineAvgs = [95, 100, 92, 103, 97],
  } = historicalData

  const avg = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length

  const normalizeAverage = (v) => Math.min(100, ((v - 70) / 50) * 100)
  const normalizeCheckout = (v) => Math.min(100, v * 200)

  const metrics = {
    averageScore: normalizeAverage(avg(recentAverages)),
    checkoutScore: normalizeCheckout(avg(checkoutPcts)),
    firstNineScore: normalizeAverage(avg(firstNineAvgs)),
    doubleRateScore: normalizeCheckout(avg(checkoutPcts)) * 0.9,
    momentumScore: 65,
    pressureScore: 60,
  }

  return ppi(metrics)
}

/**
 * Extract features for basketball and compute BPI
 */
function extractBasketballFeatures(team, historicalData = {}) {
  const {
    pace = 100,
    offRating = 112,
    defRating = 108,
    backToBack = false,
    keyPlayersAvailable = true,
  } = historicalData

  const normPace = Math.min(100, ((pace - 90) / 20) * 100)
  const normOff = Math.min(100, ((offRating - 100) / 20) * 100)
  const normDef = Math.min(100, ((120 - defRating) / 20) * 100)

  const metrics = {
    paceScore: normPace,
    offenseScore: normOff,
    defenseScore: normDef,
    fatigueScore: backToBack ? 30 : 75,
    rotationScore: keyPlayersAvailable ? 80 : 45,
    formScore: 65,
  }

  return bpi(metrics)
}

module.exports = { extractFootballFeatures, extractDartsFeatures, extractBasketballFeatures }
