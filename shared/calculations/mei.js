/**
 * MEI — Market Efficiency Index
 *
 * Inputs:
 * - Odds compression (how tight is the market?)
 * - Market reaction speed (how fast do odds move?)
 * - Upset frequency (historical unpredictability)
 * - Pricing distortion (systematic bias in odds)
 * - Structural volatility (how volatile is this league/circuit?)
 *
 * Output:
 * 80-100 = Efficient (bookmakers priced correctly — avoid)
 * 60-79  = Neutral
 * 40-59  = Inefficient (edge possible)
 * <40    = High Edge Zone (target zone)
 */

const WEIGHTS = {
  oddsCompression: 0.25,
  reactionSpeed: 0.20,
  upsetFrequency: 0.20,
  pricingDistortion: 0.20,
  structuralVolatility: 0.15,
}

function mei(inputs) {
  const {
    oddsCompression = 50,
    reactionSpeed = 50,
    upsetFrequency = 50,
    pricingDistortion = 50,
    structuralVolatility = 50,
  } = inputs

  const raw =
    oddsCompression * WEIGHTS.oddsCompression +
    reactionSpeed * WEIGHTS.reactionSpeed +
    upsetFrequency * WEIGHTS.upsetFrequency +
    pricingDistortion * WEIGHTS.pricingDistortion +
    structuralVolatility * WEIGHTS.structuralVolatility

  const score = Math.min(100, Math.max(0, Math.round(raw * 10) / 10))

  let zone, label
  if (score >= 80) { zone = 'efficient'; label = 'Efficient' }
  else if (score >= 60) { zone = 'neutral'; label = 'Neutral' }
  else if (score >= 40) { zone = 'inefficient'; label = 'Inefficient' }
  else { zone = 'high-edge'; label = 'High Edge Zone' }

  return { score, zone, label }
}

module.exports = { mei, WEIGHTS }
