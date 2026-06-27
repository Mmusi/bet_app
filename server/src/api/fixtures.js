const express = require('express')
const router = express.Router()
const { v4: uuidv4 } = require('uuid')
const queries = require('../db/queries')

// POST /api/fixtures
router.post('/', (req, res) => {
  try {
    const {
      sport, league, home, away, timestamp,
      odds_home, odds_draw, odds_away, market_type,
    } = req.body

    const event = {
      id: uuidv4(),
      sport, league, home, away,
      timestamp: timestamp || new Date().toISOString(),
      odds_home, odds_draw: odds_draw || null, odds_away,
      market_type: market_type || '1X2',
      stake: 0,
      signal_strength: 0,
    }

    queries.insertEvent(event)
    res.status(201).json({ success: true, event })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/odds  (ingest odds update)
router.post('/odds', (req, res) => {
  res.json({ success: true, message: 'Odds ingested' })
})

module.exports = router
