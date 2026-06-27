/**
 * BIS Performance API
 * GET /api/performance          — overall stats
 * GET /api/performance/roi      — ROI breakdown
 * GET /api/performance/hypotheses — hypothesis learning models
 */
const express = require('express')
const router = express.Router()
const queries = require('../db/queries')

router.get('/', (req, res) => {
  try {
    const stats  = queries.getPerformanceStats()
    const hyps   = queries.getHypotheses()
    const bets   = queries.getBets('settled')
    const totalStaked = parseFloat(stats?.total_staked || 0)
    const totalPnL    = parseFloat(stats?.total_pnl || 0)
    const roi = totalStaked > 0 ? parseFloat((totalPnL / totalStaked * 100).toFixed(2)) : 0
    const winRate = stats?.settled > 0 ? parseFloat((stats.wins / stats.settled * 100).toFixed(1)) : 0

    // ROI by sport
    const sports = ['football', 'darts', 'basketball']
    const bySport = sports.map(sp => {
      const sb = bets.filter(b => b.sport === sp)
      const staked = sb.reduce((a, b) => a + b.stake, 0)
      const pnl = sb.reduce((a, b) => a + (b.pnl || 0), 0)
      return { sport: sp, bets: sb.length, staked, pnl, roi: staked > 0 ? parseFloat((pnl/staked*100).toFixed(2)) : 0 }
    })

    // ROI by hypothesis
    const byHypothesis = hyps.map(h => {
      const hb = bets.filter(b => b.signal_name?.includes(h.name))
      return { ...h, live_bets: hb.length }
    })

    res.json({ stats: { ...stats, roi, winRate }, bySport, hypotheses: byHypothesis })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/roi', (req, res) => {
  try {
    const stats = queries.getPerformanceStats()
    const staked = parseFloat(stats?.total_staked || 0)
    const pnl    = parseFloat(stats?.total_pnl || 0)
    res.json({ roi: staked > 0 ? parseFloat((pnl/staked*100).toFixed(2)) : 0, pnl, staked })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/hypotheses', (req, res) => {
  try {
    res.json({ hypotheses: queries.getHypotheses() })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
