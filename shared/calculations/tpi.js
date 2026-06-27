/**
 * TPI — Team Performance Index (Football)
 *
 * Components:
 * - Form strength (recent results weighted)
 * - Offensive output (goals scored, xG)
 * - Defensive stability (goals conceded, clean sheets)
 * - Volatility index (consistency)
 * - Opponent strength adjustment
 * - Market alignment accuracy
 * - Pressure performance (big match performance)
 *
 * Output scale: 0-100 (Elite: 80-100, Strong: 65-79, Average: 50-64, Weak: <50)
 */

const WEIGHTS = {
  form: 0.30,
  offense: 0.20,
  defense: 0.20,
  volatility: 0.10,
  opponentStrength: 0.10,
  marketAlignment: 0.05,
  pressure: 0.05,
}

function getTier(score) {
  if (score >= 80) return 'Elite'
  if (score >= 65) return 'Strong'
  if (score >= 50) return 'Average'
  return 'Weak'
}

/**
 * Calculate TPI from raw metrics
 */
function tpi(metrics) {
  const {
    formScore = 50,
    offenseScore = 50,
    defenseScore = 50,
    volatilityScore = 50,
    opponentScore = 50,
    marketScore = 50,
    pressureScore = 50,
  } = metrics

  const raw =
    formScore * WEIGHTS.form +
    offenseScore * WEIGHTS.offense +
    defenseScore * WEIGHTS.defense +
    volatilityScore * WEIGHTS.volatility +
    opponentScore * WEIGHTS.opponentStrength +
    marketScore * WEIGHTS.marketAlignment +
    pressureScore * WEIGHTS.pressure

  const score = Math.min(100, Math.max(0, Math.round(raw * 10) / 10))
  const tier = getTier(score)

  return { score, tier, components: metrics }
}

/**
 * MPD — Match Performance Differential
 * MPD = TPI(Home) - TPI(Away)
 */
function mpd(homeTPI, awayTPI) {
  return Math.round((homeTPI - awayTPI) * 10) / 10
}

module.exports = { tpi, mpd, getTier, WEIGHTS }
