/**
 * BIS Matches API
 * POST /api/matches        — add match + auto-generate signals
 * GET  /api/matches        — list all matches with their signals
 * GET  /api/matches/:id    — single match + signals
 * DELETE /api/matches/:id  — remove match + its signals
 */
const express = require('express')
const router = express.Router()
const { v4: uuidv4 } = require('uuid')
const queries = require('../db/queries')
const { generateSignals } = require('../core/signalEngine')
const logger = require('../utils/logger')

// POST /api/matches
router.post('/', (req, res) => {
  try {
    const b = req.body
    if (!b.home || !b.away || !b.sport) {
      return res.status(400).json({ error: 'home, away and sport are required' })
    }

    // Build event record
    const eventId = uuidv4()
    const event = {
      id: eventId,
      sport: b.sport,
      league: b.league || '',
      home: b.home,
      away: b.away,
      match_date: b.match_date || new Date().toISOString(),
      // Football 1X2
      odds_home: +b.odds1 || null,
      odds_draw: +b.oddsX || null,
      odds_away: +b.odds2 || null,
      // Goal markets
      ou25: +b.ou25 || null,
      ou35: +b.ou35 || null,
      ou45: +b.ou45 || null,
      btts_yes: +b.bttsY || null,
      btts_no: +b.bttsN || null,
      // HT markets
      ht_ou15: +b.ht_ou15 || null,
      ht_draw: +b.ht_draw || null,
      ht_btts_no: +b.ht_bttsN || null,
      // Darts
      odds_pa: +b.oddsPa || null,
      odds_pb: +b.oddsPb || null,
      handicap_pa: b.handicap_pa || null,
      handicap_pb: b.handicap_pb || null,
      // Basketball
      odds_h: +b.oddsH || null,
      odds_a: +b.oddsA || null,
      total_line: +b.total_line || null,
      total_over: +b.total_over || null,
      total_under: +b.total_under || null,
      spread_h: b.spread_h || null,
      spread_a: b.spread_a || null,
      status: 'pending',
    }

    queries.insertEvent(event)

    // Generate signals from engine
    const rawSignals = generateSignals(event)
    const savedSignals = []

    for (const sig of rawSignals) {
      const signalId = uuidv4()
      const record = {
        id: signalId,
        event_id: eventId,
        hypothesis_id: sig.id,
        name: sig.name,
        sport: b.sport,
        color: sig.color,
        confidence: sig.confidence,
        meo: sig.meo,
        mei: sig.mei,
        markets: sig.markets || [],
        narrative: sig.narrative || '',
        dsf: sig.dsf || null,
        coc: sig.coc || [],
        gci: sig.gci || null,
        tci: sig.tci || null,
        ppi: sig.ppi || null,
        ppd: sig.ppd || null,
      }
      queries.insertSignal(record)
      savedSignals.push({ ...record, id: signalId })
    }

    logger.info(`[Matches] Added: ${b.home} vs ${b.away} — ${savedSignals.length} signals`)

    res.status(201).json({
      success: true,
      event: { ...event, signals: savedSignals },
      signalCount: savedSignals.length,
    })
  } catch (err) {
    logger.error('[Matches] POST error: ' + err.message)
    res.status(500).json({ error: err.message })
  }
})

// GET /api/matches
router.get('/', (req, res) => {
  try {
    const { sport } = req.query
    const events = queries.getEvents(sport)
    // Attach signals to each event
    const result = events.map(e => ({
      ...e,
      signals: queries.getSignalsByEvent(e.id)
    }))
    res.json({ matches: result, count: result.length })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/matches/:id
router.get('/:id', (req, res) => {
  try {
    const event = queries.getEventById(req.params.id)
    if (!event) return res.status(404).json({ error: 'Match not found' })
    event.signals = queries.getSignalsByEvent(event.id)
    res.json({ match: event })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// DELETE /api/matches/:id
router.delete('/:id', (req, res) => {
  try {
    queries.deleteEvent(req.params.id)
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
