-- BIS v5.4 Database Schema

-- Core event/match table
CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  sport TEXT NOT NULL,
  league TEXT,
  home TEXT,
  away TEXT,
  match_date TEXT,
  -- 1X2
  odds_home REAL, odds_draw REAL, odds_away REAL,
  -- Goal markets
  ou25 REAL, ou35 REAL, ou45 REAL,
  btts_yes REAL, btts_no REAL,
  -- HT markets (H008)
  ht_ou15 REAL, ht_draw REAL, ht_btts_no REAL,
  -- Darts
  odds_pa REAL, odds_pb REAL, handicap_pa TEXT, handicap_pb TEXT,
  -- Basketball
  odds_h REAL, odds_a REAL,
  total_line REAL, total_over REAL, total_under REAL,
  spread_h TEXT, spread_a TEXT,
  -- Meta
  status TEXT DEFAULT 'pending',
  created_at TEXT DEFAULT (datetime('now'))
);

-- Signals generated per event
CREATE TABLE IF NOT EXISTS signals (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL,
  hypothesis_id TEXT,
  name TEXT,
  sport TEXT,
  color TEXT,
  confidence REAL,
  meo REAL,
  mei REAL,
  markets TEXT,       -- JSON array
  narrative TEXT,
  dsf TEXT,
  coc TEXT,           -- JSON array
  gci REAL,
  tci REAL,
  ppi REAL,
  ppd REAL,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (event_id) REFERENCES events(id)
);

-- Bets placed on signals
CREATE TABLE IF NOT EXISTS bets (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL,
  signal_id TEXT NOT NULL,
  market TEXT NOT NULL,
  odds REAL NOT NULL,
  stake REAL NOT NULL,
  sport TEXT,
  league TEXT,
  match_name TEXT,
  signal_name TEXT,
  confidence REAL,
  mei REAL,
  result TEXT,        -- win | loss | cashout | void | null
  pnl REAL,
  score TEXT,
  cashout_amount REAL,
  placed_at TEXT DEFAULT (datetime('now')),
  settled_at TEXT,
  FOREIGN KEY (event_id) REFERENCES events(id),
  FOREIGN KEY (signal_id) REFERENCES signals(id)
);

-- Bankroll ledger — every change recorded
CREATE TABLE IF NOT EXISTS bankroll_ledger (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,   -- deposit | withdraw | bet_placed | bet_win | bet_loss | bet_cashout | bet_void
  amount REAL NOT NULL, -- positive = credit, negative = debit
  balance_after REAL NOT NULL,
  reference_id TEXT,    -- bet id or manual
  note TEXT,
  recorded_at TEXT DEFAULT (datetime('now'))
);

-- System config (key-value)
CREATE TABLE IF NOT EXISTS config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Hypotheses / learning models
CREATE TABLE IF NOT EXISTS hypotheses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  sport TEXT,
  status TEXT DEFAULT 'Experimental',
  sample_size INTEGER DEFAULT 0,
  roi REAL DEFAULT 0,
  clv REAL DEFAULT 0,
  brier_score REAL DEFAULT 0.25,
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Rankings
CREATE TABLE IF NOT EXISTS rankings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_id TEXT NOT NULL,
  entity_name TEXT,
  sport TEXT NOT NULL,
  type TEXT NOT NULL,
  score REAL NOT NULL,
  tier TEXT NOT NULL,
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Leagues
CREATE TABLE IF NOT EXISTS leagues (
  id TEXT PRIMARY KEY,
  sport TEXT NOT NULL,
  lpi_score REAL DEFAULT 0,
  avg_goals REAL,
  btss_rate REAL,
  draw_rate REAL,
  mei_score REAL DEFAULT 0,
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_events_sport ON events(sport);
CREATE INDEX IF NOT EXISTS idx_signals_event ON signals(event_id);
CREATE INDEX IF NOT EXISTS idx_bets_event ON bets(event_id);
CREATE INDEX IF NOT EXISTS idx_bets_result ON bets(result);
CREATE INDEX IF NOT EXISTS idx_ledger_type ON bankroll_ledger(type);
