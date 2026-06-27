/**
 * BIS Execution Simulator
 * Simulates bet execution with slippage, timing, and liquidity constraints
 */
const logger = require('../utils/logger')

/**
 * Simulate a bet execution
 */
function simulateExecution({ sport, market, odds, stake, liquidity = 'high' }) {
  const liquidityFactors = { high: 1.0, medium: 0.85, low: 0.65 }
  const lf = liquidityFactors[liquidity] || 1.0

  // Slippage: darts markets have higher slippage due to low liquidity
  const slippage = sport === 'darts' ? 0.02 : 0.005
  const executedOdds = Math.round((odds * (1 - slippage)) * 1000) / 1000

  // Maximum executable stake given liquidity
  const maxStake = sport === 'darts' ? stake * lf : stake
  const executedStake = Math.min(stake, maxStake)

  const result = {
    requestedOdds: odds,
    executedOdds,
    oddsSlippage: Math.round((odds - executedOdds) * 1000) / 1000,
    requestedStake: stake,
    executedStake: Math.round(executedStake * 100) / 100,
    liquidityFactor: lf,
    executionTime: new Date().toISOString(),
    status: executedOdds > 0 ? 'EXECUTED' : 'REJECTED',
  }

  logger.info(`[ExecutionSim] ${sport} ${market}: odds=${result.executedOdds} stake=${result.executedStake}`)
  return result
}

/**
 * Check if a market is currently executable
 * (liquidity check, pre-match timing, etc.)
 */
function isExecutable({ eventTimestamp, odds, minOdds = 1.30 }) {
  const now = Date.now()
  const eventTime = new Date(eventTimestamp).getTime()
  const minutesToKickoff = (eventTime - now) / 60000

  if (odds < minOdds) return { executable: false, reason: 'odds_below_minimum' }
  if (minutesToKickoff < 2) return { executable: false, reason: 'too_close_to_start' }
  if (minutesToKickoff > 48 * 60) return { executable: false, reason: 'too_far_in_advance' }
  return { executable: true }
}

module.exports = { simulateExecution, isExecutable }
