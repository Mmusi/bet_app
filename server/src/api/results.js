const express = require('express')
const router = express.Router()
const queries = require('../db/queries')
const learningLoop = require('../core/learningLoop')

// POST /api/results
router.post('/', async (req, res) => {
  try {
    const { event_id, result, profit } = req.body
    queries.updateEventResult(event_id, result, profit)
    // Trigger learning loop
    await learningLoop.processResult({ event_id, result, profit })
    res.json({ success: true, message: 'Result recorded and learning loop triggered' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
