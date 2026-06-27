/**
 * Kelly Criterion
 * Returns the optimal fraction of bankroll to wager
 *
 * f* = (bp - q) / b
 * b = decimal odds - 1
 * p = probability of winning
 * q = 1 - p (probability of losing)
 */
function kelly(probability, decimalOdds) {
  if (!probability || probability <= 0 || probability >= 1) return 0
  if (!decimalOdds || decimalOdds <= 1) return 0

  const b = decimalOdds - 1
  const p = probability
  const q = 1 - p

  const fraction = (b * p - q) / b
  return Math.max(0, Math.round(fraction * 10000) / 10000)
}

/**
 * Fractional Kelly (safer, recommended)
 */
function fractionalKelly(probability, decimalOdds, fraction = 0.25) {
  return kelly(probability, decimalOdds) * fraction
}

module.exports = { kelly, fractionalKelly }
