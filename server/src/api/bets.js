/**
 * BIS Bets API
 * POST /api/bets              — place a bet
 * GET  /api/bets              — list bets (?filter=pending|settled|all)
 * GET  /api/bets/:id          — single bet
 * PATCH /api/bets/:id/result  — record result
 */
const express = require('express')
const router = express.Router()
const { v4: uuidv4 } = require('uuid')
const queries = require('../db/queries')
const logger = require('../utils/logger')

function calcKelly(prob, odds, fraction, maxExposure, laf) {
  const b = odds - 1, q = 1 - prob
  const k = Math.max(0, (b * prob - q) / b)
  return Math.min(k * fraction * laf, maxExposure)
}

// POST /api/bets
router.post('/', (req, res) => {
  try {
    const {
      event_id, signal_id, market, odds,
      sport, league, match_name, signal_name,
      confidence, mei
    } = req.body

    if (!event_id || !signal_id || !market || !odds) {
      return res.status(400).json({ error: 'event_id, signal_id, market and odds are required' })
    }

    const bankrollCfg = queries.getConfig('bankroll') || { current: 1000, initial: 1000 }
    const stakingCfg  = queries.getConfig('staking')  || { kellyFraction: 0.25, maxExposure: 0.15 }

    // Kelly calculation
    const prob = Math.min(0.95, (confidence || 60) / 100)
    const laf  = sport === 'darts' ? 0.75 : 1.0
    const pct  = calcKelly(prob, parseFloat(odds), stakingCfg.kellyFraction, stakingCfg.maxExposure, laf)
    const autoStake = Math.max(1, Math.round(pct * bankrollCfg.current * 100) / 100)
    const finalStake = req.body.stake ? parseFloat(req.body.stake) : autoStake

    if (finalStake > bankrollCfg.current) {
      return res.status(400).json({ error: `Insufficient bankroll — balance $${bankrollCfg.current.toFixed(2)}` })
    }

    const bet = {
      id: uuidv4(),
      event_id, signal_id, market,
      odds: parseFloat(odds),
      stake: finalStake,
      sport: sport || '',
      league: league || '',
      match_name: match_name || '',
      signal_name: signal_name || '',
      confidence: confidence || null,
      mei: mei || null,
      placed_at: new Date().toISOString(),
    }

    queries.insertBet(bet)

    // Deduct stake from bankroll
    const newBalance = parseFloat((bankrollCfg.current - finalStake).toFixed(2))
    queries.setConfig('bankroll', { ...bankrollCfg, current: newBalance })
    queries.recordLedger('bet_placed', -finalStake, newBalance, bet.id, `${market} @ ${odds}`)

    logger.info(`[Bets] Placed: ${match_name} — ${market} @ ${odds} stake $${finalStake}`)
    res.status(201).json({ success: true, bet, bankrollBalance: newBalance })

  } catch (err) {
    logger.error('[Bets] POST error: ' + err.message)
    res.status(500).json({ error: err.message })
  }
})

// GET /api/bets
router.get('/', (req, res) => {
  try {
    const bets = queries.getBets(req.query.filter)
    res.json({ bets, count: bets.length })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/bets/:id
router.get('/:id', (req, res) => {
  try {
    const bet = queries.getBetById(req.params.id)
    if (!bet) return res.status(404).json({ error: 'Bet not found' })
    res.json({ bet })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PATCH /api/bets/:id/result
router.patch('/:id/result', (req, res) => {
  try {
    const { result, score, cashout_amount } = req.body
    const valid = ['win', 'loss', 'cashout', 'void']
    if (!valid.includes(result)) {
      return res.status(400).json({ error: `result must be one of: ${valid.join(', ')}` })
    }

    const bet = queries.getBetById(req.params.id)
    if (!bet) return res.status(404).json({ error: 'Bet not found' })
    if (bet.result) return res.status(400).json({ error: 'Bet already settled' })

    const bankrollCfg = queries.getConfig('bankroll') || { current: 0, initial: 1000 }

    let pnl = 0, returnAmount = 0, ledgerType = ''

    if (result === 'win') {
      pnl          = parseFloat(((bet.odds - 1) * bet.stake).toFixed(2))
      returnAmount = parseFloat((bet.stake * bet.odds).toFixed(2))
      ledgerType   = 'bet_win'
    } else if (result === 'loss') {
      pnl          = -parseFloat(bet.stake)
      returnAmount = 0
      ledgerType   = 'bet_loss'
    } else if (result === 'cashout') {
      const co     = parseFloat(cashout_amount) || 0
      pnl          = parseFloat((co - bet.stake).toFixed(2))
      returnAmount = co
      ledgerType   = 'bet_cashout'
    } else if (result === 'void') {
      pnl          = 0
      returnAmount = parseFloat(bet.stake)
      ledgerType   = 'bet_void'
    }

    queries.settleBet(bet.id, result, pnl, score, cashout_amount || null)

    const newBalance = parseFloat((bankrollCfg.current + returnAmount).toFixed(2))
    queries.setConfig('bankroll', { ...bankrollCfg, current: newBalance })
    queries.recordLedger(ledgerType, returnAmount, newBalance, bet.id, `${bet.market} @ ${bet.odds} — ${result}`)

    // Learning loop — update hypothesis brier score & ROI
    try {
      const hyps = queries.getHypotheses()
      const hid  = bet.signal_name // use signal name to find hypothesis
      const h    = hyps.find(x => bet.signal_name && bet.signal_name.includes(x.name))
      if (h) {
        const newSample = (h.sample_size || 0) + 1
        const betROI    = pnl / bet.stake * 100
        const newROI    = parseFloat((((h.roi || 0) * (h.sample_size || 0) + betROI) / newSample).toFixed(2))
        const outcome   = result === 'win' ? 1 : 0
        const prob      = Math.min(0.95, (bet.confidence || 60) / 100)
        const brier     = Math.pow(prob - outcome, 2)
        const newBrier  = parseFloat(((h.brier_score || 0.25) * 0.95 + brier * 0.05).toFixed(4))
        let status = h.status
        if (newSample >= 250 && newROI > 8)  status = 'Elite'
        else if (newSample >= 100 && newROI > 5)  status = 'Strong'
        else if (newSample >= 50  && newROI > 2)  status = 'Moderate'
        else if (newSample >= 20) status = 'Developing'
        queries.upsertHypothesis({ ...h, sample_size: newSample, roi: newROI, brier_score: newBrier, status })
        logger.info(`[Learning] ${h.id} updated — sample=${newSample} roi=${newROI}% status=${status}`)
      }
    } catch (e) { /* non-critical */ }

    logger.info(`[Bets] Settled: ${bet.match_name} — ${result} P&L $${pnl}`)
    res.json({ success: true, bet: { ...bet, result, pnl, score }, bankrollBalance: newBalance })

  } catch (err) {
    logger.error('[Bets] PATCH error: ' + err.message)
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
