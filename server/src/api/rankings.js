const express = require('express')
const router = express.Router()
const queries = require('../db/queries')

router.get('/teams',   (req, res) => res.json({ rankings: queries.getRankings ? queries.getRankings(req.query.sport||'football','TPI') : [] }))
router.get('/players', (req, res) => res.json({ rankings: queries.getRankings ? queries.getRankings('darts','PPI') : [] }))
router.get('/leagues', (req, res) => {
  try { res.json({ leagues: queries.getLeagues ? queries.getLeagues() : [] }) }
  catch { res.json({ leagues: [] }) }
})

module.exports = router
