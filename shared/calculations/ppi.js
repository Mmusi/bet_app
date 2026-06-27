/**
 * PPI — Player Performance Index (Darts)
 *
 * Components:
 * - Three-dart average
 * - Checkout percentage
 * - First 9 darts average
 * - Double hit rate
 * - Momentum (recent form)
 * - Tier-gap dominance
 * - Pressure performance (leg-saving, match-winning checkouts)
 *
 * Output scale: 0-100
 */

const WEIGHTS = {
  average: 0.30,
  checkout: 0.20,
  firstNine: 0.15,
  doubleRate: 0.15,
  momentum: 0.10,
  pressure: 0.10,
}

function getTier(score) {
  if (score >= 80) return 'Elite'
  if (score >= 65) return 'Strong'
  if (score >= 50) return 'Average'
  return 'Weak'
}

function ppi(metrics) {
  const {
    averageScore = 50,
    checkoutScore = 50,
    firstNineScore = 50,
    doubleRateScore = 50,
    momentumScore = 50,
    pressureScore = 50,
  } = metrics

  const raw =
    averageScore * WEIGHTS.average +
    checkoutScore * WEIGHTS.checkout +
    firstNineScore * WEIGHTS.firstNine +
    doubleRateScore * WEIGHTS.doubleRate +
    momentumScore * WEIGHTS.momentum +
    pressureScore * WEIGHTS.pressure

  const score = Math.min(100, Math.max(0, Math.round(raw * 10) / 10))
  const tier = getTier(score)

  return { score, tier, components: metrics }
}

/**
 * PPD — Player Performance Differential (Darts)
 * PPD = PPI(A) - PPI(B)
 */
function ppd(playerAPPI, playerBPPI) {
  return Math.round((playerAPPI - playerBPPI) * 10) / 10
}

/**
 * LAF — Liquidity Adjustment Factor for darts markets
 * Reduces exposure in low-liquidity environments
 */
function laf(marketLiquidity, maxLiquidity = 10000) {
  const ratio = Math.min(marketLiquidity / maxLiquidity, 1)
  return Math.max(0.3, ratio)
}

module.exports = { ppi, ppd, laf, getTier, WEIGHTS }
