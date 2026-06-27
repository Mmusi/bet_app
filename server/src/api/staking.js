const express = require('express')
const router = express.Router()
const stakingEngine = require('../core/stakingEngine')

// POST /api/stake/calculate
router.post('/calculate', (req, res) => {
  try {
    const { bankroll, edge, odds, sport, liquidity } = req.body
    const result = stakingEngine.calculate({ bankroll, edge, odds, sport, liquidity })
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/stake/simulate
router.post('/simulate', (req, res) => {
  try {
    const { bankroll, bets } = req.body
    const result = stakingEngine.simulate({ bankroll, bets })
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
