/**
 * BIS Signals API
 * GET /api/signals         — all signals (optionally filtered by sport)
 * GET /api/signals/live    — green signals only
 * GET /api/signals/:id     — single signal
 */
const express = require('express')
const router = express.Router()
const queries = require('../db/queries')

// GET /api/signals/live
router.get('/live', (req, res) => {
  try {
    const all = queries.getAllSignals(req.query.sport)
    const live = all.filter(s => s.color === 'green')
    res.json({ signals: live, count: live.length })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/signals
router.get('/', (req, res) => {
  try {
    const signals = queries.getAllSignals(req.query.sport)
    res.json({ signals, count: signals.length })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/signals/:id
router.get('/:id', (req, res) => {
  try {
    const signals = queries.getAllSignals()
    const signal = signals.find(s => s.id === req.params.id)
    if (!signal) return res.status(404).json({ error: 'Signal not found' })
    res.json({ signal })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
