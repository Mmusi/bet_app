/**
 * BPI — Basketball Performance Index
 *
 * Components:
 * - Pace index (possessions per 48 min)
 * - Offensive efficiency (points per 100 possessions)
 * - Defensive efficiency (opponent points per 100 possessions)
 * - Fatigue factor (back-to-back game penalty)
 * - Rotation stability (key player availability)
 * - Home/away split
 * - Recent form
 *
 * Output scale: 0-100
 */

const WEIGHTS = {
  pace: 0.15,
  offense: 0.25,
  defense: 0.25,
  fatigue: 0.15,
  rotation: 0.10,
  form: 0.10,
}

function getTier(score) {
  if (score >= 80) return 'Elite'
  if (score >= 65) return 'Strong'
  if (score >= 50) return 'Average'
  return 'Weak'
}

function bpi(metrics) {
  const {
    paceScore = 50,
    offenseScore = 50,
    defenseScore = 50,
    fatigueScore = 50,
    rotationScore = 50,
    formScore = 50,
  } = metrics

  const raw =
    paceScore * WEIGHTS.pace +
    offenseScore * WEIGHTS.offense +
    defenseScore * WEIGHTS.defense +
    fatigueScore * WEIGHTS.fatigue +
    rotationScore * WEIGHTS.rotation +
    formScore * WEIGHTS.form

  const score = Math.min(100, Math.max(0, Math.round(raw * 10) / 10))
  const tier = getTier(score)

  return { score, tier, components: metrics }
}

/**
 * BPI-MPD — Basketball Match Differential
 * BPI-MPD = BPI(Home) - BPI(Away)
 */
function bpiMpd(homeBPI, awayBPI) {
  return Math.round((homeBPI - awayBPI) * 10) / 10
}

module.exports = { bpi, bpiMpd, getTier, WEIGHTS }
