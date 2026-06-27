const express = require('express')
const cors = require('cors')
const { initDatabase } = require('./db/database')
const { startWebSocketServer } = require('./realtime/websocketServer')
const logger = require('./utils/logger')

// Routers
const matchesRouter     = require('./api/matches')
const betsRouter        = require('./api/bets')
const bankrollRouter    = require('./api/bankroll')
const performanceRouter = require('./api/performance')
const signalsRouter     = require('./api/signals')
const rankingsRouter    = require('./api/rankings')
const meiRouter         = require('./api/mei')

const app = express()
const PORT    = process.env.PORT    || 4000
const WS_PORT = process.env.WS_PORT || 4001

// Allow any localhost port (Vite can use 3000, 3001, 3002…)
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) cb(null, true)
    else cb(new Error('Not allowed by CORS'))
  }
}))
app.use(express.json())

// Request log
app.use((req, _res, next) => { logger.info(`${req.method} ${req.path}`); next() })

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/matches',     matchesRouter)
app.use('/api/bets',        betsRouter)
app.use('/api/bankroll',    bankrollRouter)
app.use('/api/performance', performanceRouter)
app.use('/api/signals',     signalsRouter)
app.use('/api/rankings',    rankingsRouter)
app.use('/api/mei',         meiRouter)

app.get('/health', (_req, res) =>
  res.json({ status: 'ok', version: '5.4.0', time: new Date().toISOString() }))

// ─── Boot ─────────────────────────────────────────────────────────────────────
async function start() {
  await initDatabase()
  logger.info('Database initialised — bis.sqlite ready')

  // Seed default bankroll if first run
  const queries = require('./db/queries')
  const existing = queries.getConfig('bankroll')
  if (!existing) {
    queries.setConfig('bankroll', { current: 1000, initial: 1000 })
    queries.recordLedger('deposit', 1000, 1000, null, 'Initial bankroll')
    logger.info('Default bankroll seeded: $1000')
  }

  // Seed default hypotheses
  const hyps = queries.getHypotheses()
  if (hyps.length === 0) {
    const defaults = [
      { id:'H001', name:'Result Dominance', sport:'football', status:'Developing', sample_size:0, roi:0, clv:0, brier_score:0.25 },
      { id:'H003', name:'Goal Market Play', sport:'football', status:'Developing', sample_size:0, roi:0, clv:0, brier_score:0.25 },
      { id:'H006', name:'BTTS Asymmetry', sport:'football', status:'Developing', sample_size:0, roi:0, clv:0, brier_score:0.25 },
      { id:'H007', name:'Extreme Under', sport:'football', status:'Developing', sample_size:0, roi:0, clv:0, brier_score:0.25 },
      { id:'H008', name:'Controlled Match State', sport:'football', status:'Developing', sample_size:0, roi:0, clv:0, brier_score:0.25 },
      { id:'H101', name:'Darts Tier Gap', sport:'darts', status:'Developing', sample_size:0, roi:0, clv:0, brier_score:0.25 },
      { id:'H201', name:'Basketball Pace Model', sport:'basketball', status:'Developing', sample_size:0, roi:0, clv:0, brier_score:0.25 },
      { id:'H202', name:'Basketball Moneyline Edge', sport:'basketball', status:'Developing', sample_size:0, roi:0, clv:0, brier_score:0.25 },
    ]
    defaults.forEach(h => queries.upsertHypothesis(h))
    logger.info('Hypotheses seeded')
  }

  app.listen(PORT, () => logger.info(`BIS API → http://localhost:${PORT}`))
  startWebSocketServer(WS_PORT)
}

start().catch(err => { logger.error('Boot failed: ' + err.message); process.exit(1) })
