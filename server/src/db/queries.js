/**
 * BIS Database Queries — sql.js
 */
const { getDB, saveToDisk } = require('./database')

function run(sql, params = []) {
  getDB().run(sql, params)
}

function getOne(sql, params = []) {
  const db = getDB()
  const stmt = db.prepare(sql)
  stmt.bind(params)
  const row = stmt.step() ? stmt.getAsObject() : null
  stmt.free()
  return row
}

function getAll(sql, params = []) {
  const db = getDB()
  const stmt = db.prepare(sql)
  stmt.bind(params)
  const rows = []
  while (stmt.step()) rows.push(stmt.getAsObject())
  stmt.free()
  return rows
}

// ─── EVENTS ──────────────────────────────────────────────────────────────────
function insertEvent(e) {
  run(`INSERT OR REPLACE INTO events
    (id,sport,league,home,away,match_date,
     odds_home,odds_draw,odds_away,ou25,ou35,ou45,btts_yes,btts_no,
     ht_ou15,ht_draw,ht_btts_no,
     odds_pa,odds_pb,handicap_pa,handicap_pb,
     odds_h,odds_a,total_line,total_over,total_under,spread_h,spread_a,status)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
  [e.id,e.sport,e.league,e.home,e.away,e.match_date,
   e.odds_home,e.odds_draw,e.odds_away,e.ou25,e.ou35,e.ou45,e.btts_yes,e.btts_no,
   e.ht_ou15,e.ht_draw,e.ht_btts_no,
   e.odds_pa,e.odds_pb,e.handicap_pa,e.handicap_pb,
   e.odds_h,e.odds_a,e.total_line,e.total_over,e.total_under,e.spread_h,e.spread_a,
   e.status||'pending'])
  saveToDisk()
}

function getEvents(sport, limit = 200) {
  if (sport && sport !== 'all')
    return getAll(`SELECT * FROM events WHERE sport=? ORDER BY created_at DESC LIMIT ?`, [sport, limit])
  return getAll(`SELECT * FROM events ORDER BY created_at DESC LIMIT ?`, [limit])
}

function getEventById(id) {
  return getOne(`SELECT * FROM events WHERE id=?`, [id])
}

function deleteEvent(id) {
  run(`DELETE FROM events WHERE id=?`, [id])
  run(`DELETE FROM signals WHERE event_id=?`, [id])
  saveToDisk()
}

// ─── SIGNALS ─────────────────────────────────────────────────────────────────
function insertSignal(s) {
  run(`INSERT OR REPLACE INTO signals
    (id,event_id,hypothesis_id,name,sport,color,confidence,meo,mei,
     markets,narrative,dsf,coc,gci,tci,ppi,ppd)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
  [s.id, s.event_id, s.hypothesis_id, s.name, s.sport, s.color,
   s.confidence, s.meo, s.mei,
   JSON.stringify(s.markets||[]),
   s.narrative, s.dsf,
   JSON.stringify(s.coc||[]),
   s.gci||null, s.tci||null, s.ppi||null, s.ppd||null])
  saveToDisk()
}

function getSignalsByEvent(eventId) {
  const rows = getAll(`SELECT * FROM signals WHERE event_id=? ORDER BY confidence DESC`, [eventId])
  return rows.map(r => ({
    ...r,
    markets: tryParse(r.markets, []),
    coc: tryParse(r.coc, [])
  }))
}

function getAllSignals(sport) {
  const rows = sport && sport !== 'all'
    ? getAll(`SELECT * FROM signals WHERE sport=? ORDER BY confidence DESC`, [sport])
    : getAll(`SELECT * FROM signals ORDER BY confidence DESC`)
  return rows.map(r => ({ ...r, markets: tryParse(r.markets,[]), coc: tryParse(r.coc,[]) }))
}

// ─── BETS ─────────────────────────────────────────────────────────────────────
function insertBet(b) {
  run(`INSERT OR REPLACE INTO bets
    (id,event_id,signal_id,market,odds,stake,sport,league,match_name,
     signal_name,confidence,mei,placed_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
  [b.id,b.event_id,b.signal_id,b.market,b.odds,b.stake,
   b.sport,b.league,b.match_name,b.signal_name,b.confidence,b.mei,
   b.placed_at||new Date().toISOString()])
  saveToDisk()
}

function settleBet(id, result, pnl, score, cashoutAmount) {
  run(`UPDATE bets SET result=?,pnl=?,score=?,cashout_amount=?,settled_at=datetime('now') WHERE id=?`,
    [result, pnl, score||null, cashoutAmount||null, id])
  saveToDisk()
}

function getBets(filter) {
  if (filter === 'pending')
    return getAll(`SELECT * FROM bets WHERE result IS NULL ORDER BY placed_at DESC`)
  if (filter === 'settled')
    return getAll(`SELECT * FROM bets WHERE result IS NOT NULL ORDER BY settled_at DESC`)
  return getAll(`SELECT * FROM bets ORDER BY placed_at DESC`)
}

function getBetById(id) {
  return getOne(`SELECT * FROM bets WHERE id=?`, [id])
}

// ─── BANKROLL LEDGER ─────────────────────────────────────────────────────────
function recordLedger(type, amount, balanceAfter, referenceId, note) {
  run(`INSERT INTO bankroll_ledger (type,amount,balance_after,reference_id,note)
       VALUES (?,?,?,?,?)`,
    [type, amount, balanceAfter, referenceId||null, note||null])
  saveToDisk()
}

function getCurrentBalance() {
  const row = getOne(`SELECT balance_after FROM bankroll_ledger ORDER BY id DESC LIMIT 1`)
  return row ? row.balance_after : null
}

function getLedger(limit = 100) {
  return getAll(`SELECT * FROM bankroll_ledger ORDER BY id DESC LIMIT ?`, [limit])
}

function getLedgerHistory(days = 90) {
  return getAll(`
    SELECT DATE(recorded_at) as date, balance_after as balance
    FROM bankroll_ledger
    WHERE recorded_at >= datetime('now',?)
    GROUP BY DATE(recorded_at)
    ORDER BY date ASC
  `, [`-${days} days`])
}

// ─── CONFIG ──────────────────────────────────────────────────────────────────
function getConfig(key) {
  const row = getOne(`SELECT value FROM config WHERE key=?`, [key])
  return row ? tryParse(row.value, row.value) : null
}

function setConfig(key, value) {
  run(`INSERT OR REPLACE INTO config (key,value,updated_at) VALUES (?,?,datetime('now'))`,
    [key, JSON.stringify(value)])
  saveToDisk()
}

function getAllConfig() {
  const rows = getAll(`SELECT key,value FROM config`)
  const out = {}
  rows.forEach(r => { out[r.key] = tryParse(r.value, r.value) })
  return out
}

// ─── HYPOTHESES ──────────────────────────────────────────────────────────────
function upsertHypothesis(h) {
  run(`INSERT OR REPLACE INTO hypotheses (id,name,sport,status,sample_size,roi,clv,brier_score,updated_at)
       VALUES (?,?,?,?,?,?,?,?,datetime('now'))`,
    [h.id,h.name,h.sport,h.status,h.sample_size,h.roi,h.clv,h.brier_score])
  saveToDisk()
}

function getHypotheses() {
  return getAll(`SELECT * FROM hypotheses ORDER BY roi DESC`)
}

// ─── PERFORMANCE ─────────────────────────────────────────────────────────────
function getPerformanceStats() {
  return getOne(`
    SELECT
      COUNT(*) as total_bets,
      COALESCE(SUM(CASE WHEN result IS NOT NULL THEN 1 ELSE 0 END),0) as settled,
      COALESCE(SUM(CASE WHEN result='win' THEN 1 ELSE 0 END),0) as wins,
      COALESCE(SUM(CASE WHEN result='loss' THEN 1 ELSE 0 END),0) as losses,
      COALESCE(SUM(pnl),0) as total_pnl,
      COALESCE(SUM(stake),0) as total_staked,
      COALESCE(AVG(CASE WHEN result IS NOT NULL THEN confidence ELSE NULL END),0) as avg_confidence
    FROM bets
  `)
}

// ─── UTIL ────────────────────────────────────────────────────────────────────
function tryParse(val, fallback) {
  try { return JSON.parse(val) } catch { return fallback }
}


// ─── LEAGUES & RANKINGS ──────────────────────────────────────────────────────
function getLeagues() {
  return getAll('SELECT * FROM leagues ORDER BY lpi_score DESC')
}

function getRankings(sport, type) {
  return getAll(
    'SELECT * FROM rankings WHERE sport=? AND type=? ORDER BY score DESC',
    [sport, type]
  )
}

module.exports = {
  insertEvent, getEvents, getEventById, deleteEvent,
  insertSignal, getSignalsByEvent, getAllSignals,
  insertBet, settleBet, getBets, getBetById,
  recordLedger, getCurrentBalance, getLedger, getLedgerHistory,
  getConfig, setConfig, getAllConfig,
  upsertHypothesis, getHypotheses,
  getPerformanceStats,
  getLeagues, getRankings,
}
