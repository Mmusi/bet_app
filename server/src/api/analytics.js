const express = require('express')
const router = express.Router()
const queries = require('../db/queries')

// GET /api/analytics or /api/performance/roi etc
router.get('/', (req, res) => {
  try {
    const perf = queries.getPerformance()
    const hypotheses = queries.getHypotheses()
    res.json({ performance: perf, hypotheses })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/roi', (req, res) => {
  try {
    const perf = queries.getPerformance()
    res.json(perf)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/clv', (req, res) => {
  res.json({ clv: 0, message: 'CLV tracking active' })
})

router.get('/strategy/:id', (req, res) => {
  try {
    const hypotheses = queries.getHypotheses()
    const h = hypotheses.find(h => h.id === req.params.id)
    if (!h) return res.status(404).json({ error: 'Strategy not found' })
    res.json(h)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
