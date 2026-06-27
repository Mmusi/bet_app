/**
 * BIS Staking Engine
 * Fractional Kelly with Liquidity Adjustment Factor (LAF)
 */
const { kelly } = require('../../../shared/calculations/kelly')
const { STAKING } = require('../../../shared/constants/thresholds')
const logger = require('../utils/logger')

/**
 * Calculate stake for a given bet
 */
function calculate({ bankroll, edge, odds, sport, liquidity = 1.0 }) {
  if (!bankroll || bankroll <= 0) throw new Error('Invalid bankroll')
  if (!edge || edge <= 0) return { stake: 0, reason: 'No positive edge' }

  // Fractional Kelly
  const kellyFraction = STAKING.KELLY_FRACTION
  const rawKelly = kelly(edge, odds)
  const kellyStake = rawKelly * kellyFraction

  // Liquidity Adjustment Factor (LAF) — especially for darts
  const laf = sport === 'darts' ? Math.min(liquidity, STAKING.MAX_LAF_DARTS) : 1.0

  // Apply LAF
  const adjustedStake = kellyStake * laf

  // Cap at max portfolio exposure
  const maxStake = bankroll * STAKING.MAX_EXPOSURE
  const finalStake = Math.min(adjustedStake * bankroll, maxStake)

  const riskLevel = finalStake / bankroll > 0.1 ? 'HIGH' : finalStake / bankroll > 0.05 ? 'MEDIUM' : 'LOW'

  logger.info(`[StakingEngine] Sport=${sport} Kelly=${rawKelly.toFixed(4)} LAF=${laf} Final=$${finalStake.toFixed(2)}`)

  return {
    kellyFraction,
    rawKelly: Math.round(rawKelly * 10000) / 10000,
    liquidityFactor: laf,
    finalStake: Math.round(finalStake * 100) / 100,
    riskLevel,
    pctOfBankroll: Math.round((finalStake / bankroll) * 10000) / 100,
  }
}

/**
 * Simulate a series of bets
 */
function simulate({ bankroll, bets }) {
  let balance = bankroll
  const history = [{ bet: 0, balance }]

  for (const bet of bets) {
    const { edge, odds, sport, result } = bet
    const { finalStake } = calculate({ bankroll: balance, edge, odds, sport })
    if (result === 'win') {
      balance += finalStake * (odds - 1)
    } else {
      balance -= finalStake
    }
    history.push({ bet: history.length, balance: Math.round(balance * 100) / 100 })
  }

  return {
    initialBankroll: bankroll,
    finalBalance: Math.round(balance * 100) / 100,
    roi: Math.round(((balance - bankroll) / bankroll) * 10000) / 100,
    history,
  }
}

module.exports = { calculate, simulate }
