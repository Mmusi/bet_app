/**
 * BIS Bankroll API
 * GET    /api/bankroll           — current balance + config
 * POST   /api/bankroll/deposit   — add funds
 * POST   /api/bankroll/withdraw  — remove funds
 * GET    /api/bankroll/history   — ledger history for chart
 * GET    /api/bankroll/ledger    — full ledger entries
 * PATCH  /api/bankroll/config    — update kelly fraction, max exposure etc
 */
const express = require('express')
const router = express.Router()
const queries = require('../db/queries')
const logger = require('../utils/logger')

// GET /api/bankroll
router.get('/', (req, res) => {
  try {
    const bankroll = queries.getConfig('bankroll') || { current: 1000, initial: 1000 }
    const staking  = queries.getConfig('staking')  || { kellyFraction: 0.25, maxExposure: 0.15 }
    const stats    = queries.getPerformanceStats()
    const totalStaked = parseFloat(stats?.total_staked || 0)
    const totalPnL    = parseFloat(stats?.total_pnl || 0)
    const roi = totalStaked > 0 ? parseFloat((totalPnL / totalStaked * 100).toFixed(2)) : 0
    const winRate = stats?.settled > 0 ? parseFloat((stats.wins / stats.settled * 100).toFixed(1)) : 0

    res.json({
      bankroll,
      staking,
      stats: {
        totalBets: stats?.total_bets || 0,
        settled: stats?.settled || 0,
        wins: stats?.wins || 0,
        losses: stats?.losses || 0,
        totalPnL,
        totalStaked,
        roi,
        winRate,
      }
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/bankroll/deposit
router.post('/deposit', (req, res) => {
  try {
    const amount = parseFloat(req.body.amount)
    if (!amount || amount <= 0) return res.status(400).json({ error: 'Invalid amount' })

    const bankroll = queries.getConfig('bankroll') || { current: 0, initial: 0 }
    const newBalance = parseFloat((bankroll.current + amount).toFixed(2))
    const newInitial = parseFloat((bankroll.initial + amount).toFixed(2))
    const updated = { current: newBalance, initial: newInitial }

    queries.setConfig('bankroll', updated)
    queries.recordLedger('deposit', amount, newBalance, null, req.body.note || 'Manual deposit')

    logger.info(`[Bankroll] Deposit $${amount} — balance now $${newBalance}`)
    res.json({ success: true, bankroll: updated })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/bankroll/withdraw
router.post('/withdraw', (req, res) => {
  try {
    const amount = parseFloat(req.body.amount)
    if (!amount || amount <= 0) return res.status(400).json({ error: 'Invalid amount' })

    const bankroll = queries.getConfig('bankroll') || { current: 0, initial: 1000 }
    if (amount > bankroll.current) {
      return res.status(400).json({ error: `Cannot withdraw $${amount} — balance is $${bankroll.current}` })
    }

    const newBalance = parseFloat((bankroll.current - amount).toFixed(2))
    const updated = { current: newBalance, initial: bankroll.initial }

    queries.setConfig('bankroll', updated)
    queries.recordLedger('withdraw', -amount, newBalance, null, req.body.note || 'Manual withdrawal')

    logger.info(`[Bankroll] Withdraw $${amount} — balance now $${newBalance}`)
    res.json({ success: true, bankroll: updated })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/bankroll/history
router.get('/history', (req, res) => {
  try {
    const days = parseInt(req.query.days) || 90
    const history = queries.getLedgerHistory(days)
    res.json({ history })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/bankroll/ledger
router.get('/ledger', (req, res) => {
  try {
    const ledger = queries.getLedger(parseInt(req.query.limit) || 100)
    res.json({ ledger })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PATCH /api/bankroll/config
router.patch('/config', (req, res) => {
  try {
    const { kellyFraction, maxExposure } = req.body
    const current = queries.getConfig('staking') || { kellyFraction: 0.25, maxExposure: 0.15 }
    const updated = {
      kellyFraction: kellyFraction !== undefined ? parseFloat(kellyFraction) : current.kellyFraction,
      maxExposure:   maxExposure   !== undefined ? parseFloat(maxExposure)   : current.maxExposure,
    }
    queries.setConfig('staking', updated)
    res.json({ success: true, staking: updated })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
