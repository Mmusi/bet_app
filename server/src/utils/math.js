/** Clamp value between min and max */
const clamp = (val, min, max) => Math.min(Math.max(val, min), max)

/** Round to N decimal places */
const round = (val, n = 2) => Math.round(val * 10 ** n) / 10 ** n

/** Weighted average */
const weightedAvg = (values, weights) => {
  const total = weights.reduce((a, b) => a + b, 0)
  return values.reduce((sum, v, i) => sum + v * (weights[i] / total), 0)
}

/** Brier Score: (forecast - outcome)^2 */
const brierScore = (forecast, outcome) => Math.pow(forecast - outcome, 2)

/** Log Loss */
const logLoss = (p, y) => -(y * Math.log(p) + (1 - y) * Math.log(1 - p))

/** Implied probability from decimal odds */
const impliedProb = (odds) => 1 / odds

/** Vig-adjusted probability */
const vigAdjusted = (probs) => {
  const total = probs.reduce((a, b) => a + b, 0)
  return probs.map(p => p / total)
}

module.exports = { clamp, round, weightedAvg, brierScore, logLoss, impliedProb, vigAdjusted }
