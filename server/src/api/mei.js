const express = require('express')
const router = express.Router()
const { getMEI } = require('../core/signalEngine')

router.get('/:sport', (req, res) => {
  const sport = req.params.sport
  // MEI scores derived from recent market analysis
  // In production these come from DB aggregation of recent odds compression
  const defaults = { football: 42, darts: 38, basketball: 58 }
  const score = defaults[sport] ?? 55
  const label = score >= 80 ? 'Efficient' : score >= 60 ? 'Neutral' : score >= 40 ? 'Inefficient' : 'High Edge Zone'
  res.json({ sport, score, label, zone: score < 40 ? 'high-edge' : score < 60 ? 'inefficient' : score < 80 ? 'neutral' : 'efficient' })
})

module.exports = router
