# 🧠 BIS v5.4 — Betting Intelligence System

> Multi-sport probabilistic inefficiency detection engine with live adaptive learning and execution-aware constraints.

---

## ⚡ QUICK START (Windows 11)

### Step 1 — Install Node.js

1. Open your browser and go to: **https://nodejs.org**
2. Click **"LTS"** (the recommended version — currently 20.x)
3. Download the Windows Installer (`.msi`)
4. Run the installer — click **Next** through all steps, keep all defaults
5. When asked **"Install tools for native modules"** — tick the checkbox ✅
6. Finish the install

**Verify:** Open **Command Prompt** (press `Win + R`, type `cmd`, press Enter) and run:
```
node --version
npm --version
```
Both should print version numbers (e.g. `v20.x.x` and `10.x.x`).

---

### Step 2 — Extract the Project

1. Take the downloaded `BIS.zip` and **right-click → Extract All**
2. Extract it somewhere easy like: `C:\BIS`
3. You should now have: `C:\BIS\package.json`, `C:\BIS\server\`, `C:\BIS\client\`, etc.

---

### Step 3 — Open a Terminal in the Project Folder

**Option A (easiest):**
1. Open File Explorer
2. Navigate to `C:\BIS`
3. Click the address bar at the top, type `cmd`, press Enter
4. A Command Prompt opens already inside `C:\BIS`

**Option B:**
1. Press `Win + R`, type `cmd`, press Enter
2. Type: `cd C:\BIS` and press Enter

---

### Step 4 — Install All Dependencies

In the terminal, run these commands **one at a time**, waiting for each to finish:

```cmd
npm install
```
```cmd
cd server && npm install && cd ..
```
```cmd
cd client && npm install && cd ..
```

This downloads all required packages. May take 1–3 minutes.

---

### Step 5 — Start BIS

**Option A — Double-click:**
Find `start-windows.bat` in the `C:\BIS` folder and **double-click** it.

**Option B — From terminal:**
```cmd
npm run dev
```

You will see two windows open (or output in one terminal):
- `[server]` messages — backend running
- `[client]` messages — frontend compiling

---

### Step 6 — Open the Dashboard

Once you see:
```
[client] Local:   http://localhost:3000/
[server] BIS API server running on http://localhost:4000
[server] WebSocket server running on ws://localhost:4001
```

Open your browser and go to: **http://localhost:3000**

**That's it — BIS is running! 🎉**

---

## 🖥 WHAT YOU'LL SEE

The dashboard fills your entire screen with:

| Section | Description |
|---------|-------------|
| **Sidebar** | Navigation icons (Dashboard, Signals, Analytics, Settings) |
| **Top Bar** | Sport filters (All / Football / Darts / Basketball) + live clock |
| **Stats Row** | ROI, CLV, Win Rate, P&L, Bankroll, Drawdown, Brier Score |
| **Signal Board** | Live signals with GREEN/AMBER/RED status, confidence %, MEO validation |
| **Bankroll Chart** | 30-day equity curve (area chart) |
| **ROI by Sport** | Bar chart breakdown per sport |
| **MEI Gauges** | Market Efficiency Index for all 3 sports |

---

## 📁 PROJECT STRUCTURE

```
BIS/
├── client/          ← React frontend (Vite + TailwindCSS)
│   └── src/
│       ├── components/    ← SignalBoard, BankrollTracker, RoiDashboard, MEIGauge
│       ├── pages/         ← Dashboard, Signals, Analytics, Settings
│       ├── store/         ← Zustand state (bisStore.js)
│       ├── services/      ← API + WebSocket clients
│       └── utils/         ← Formatters
│
├── server/          ← Node.js + Express backend
│   └── src/
│       ├── api/           ← REST endpoints
│       ├── core/          ← Signal, Staking, MEI, Learning, Risk engines
│       ├── models/        ← Football, Darts, Basketball, Rankings, Hypotheses
│       ├── db/            ← SQLite (better-sqlite3) + schema + queries
│       ├── services/      ← Feature, Odds, Market, Execution services
│       ├── workers/       ← Background workers (learning, odds, results, recalibration)
│       └── utils/         ← Logger, Math, Time, Config
│
├── shared/          ← Shared logic (used by both client and server)
│   ├── calculations/  ← TPI, PPI, BPI, MEI, MPD, Kelly
│   ├── constants/     ← Markets, Sports, Thresholds
│   └── types/         ← TypeScript definitions
│
├── realtime/        ← WebSocket server + event bus + signal stream
├── config/          ← app.config.json, markets.config.json, risk.config.json
├── data/            ← bis.sqlite database + logs + snapshots
└── deploy/          ← Dockerfile, docker-compose, nginx, start scripts
```

---

## 🔌 API ENDPOINTS

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Server health check |
| `POST` | `/api/fixtures` | Ingest a new fixture |
| `POST` | `/api/odds` | Ingest odds update |
| `GET` | `/api/signals/generate` | Generate signals |
| `GET` | `/api/signals/live` | Get live GREEN signals |
| `GET` | `/api/rankings/teams` | Get TPI team rankings |
| `GET` | `/api/rankings/players` | Get PPI player rankings |
| `GET` | `/api/rankings/leagues` | Get LPI league rankings |
| `GET` | `/api/mei/:sport` | Get MEI for football/darts/basketball |
| `POST` | `/api/stake/calculate` | Calculate Kelly stake |
| `POST` | `/api/stake/simulate` | Simulate bet sequence |
| `GET` | `/api/performance/roi` | Get ROI stats |
| `POST` | `/api/results` | Record match result |

---

## 🔁 REAL-TIME PIPELINE

```
INGEST ODDS
    ↓
FEATURE ENGINE (TPI / BPI / PPI)
    ↓
MEI CALCULATION
    ↓
MATCH ENGINE (MPD / BPI-MPD / PPD)
    ↓
SIGNAL ENGINE
    ↓
MEO VALIDATION  ← If odds < MEO → signal rejected
    ↓
STAKING ENGINE (Fractional Kelly + LAF)
    ↓
WEBSOCKET BROADCAST → Dashboard updates live
    ↓
EVENT LOGGING → bis.sqlite
    ↓
RESULT INGESTION
    ↓
LEARNING LOOP UPDATE (Brier decay + hypothesis recalibration)
```

---

## ⚙ CONFIGURATION

Edit `config/app.config.json` to change:
- **Bankroll**: `staking.initialBankroll`
- **Kelly fraction**: `staking.kellyFraction` (default 0.25 = 25% Kelly)
- **Max exposure**: `staking.maxExposure` (default 0.15 = 15% per bet)
- **Min confidence**: `signals.minConfidence` (default 55%)
- **MEO enforcement**: `signals.enforceMEO` (true/false)

Or use the **Settings** page in the dashboard.

---

## 📊 SIGNAL SYSTEM

| Color | Confidence | Meaning |
|-------|-----------|---------|
| 🟢 **GREEN** | ≥ 70% | Strong edge — act |
| 🟡 **AMBER** | 55–69% | Moderate edge — review |
| 🔴 **RED** | < 55% | Avoid |

**MEO Rule:** Every signal must include a Minimum Executable Odds (MEO). If market odds < MEO → signal is automatically invalidated regardless of confidence.

---

## 📉 MEI SCALE

| Score | Zone | Action |
|-------|------|--------|
| 80–100 | Efficient | Bookmaker priced correctly — avoid |
| 60–79 | Neutral | Caution |
| 40–59 | Inefficient | Edge possible |
| < 40 | **High Edge Zone** | Target zone |

---

## 🏆 RANKING TIERS

| Tier | Score | Sport Index |
|------|-------|-------------|
| **Elite** | 80–100 | TPI / PPI / BPI |
| **Strong** | 65–79 | TPI / PPI / BPI |
| **Average** | 50–64 | TPI / PPI / BPI |
| **Weak** | < 50 | TPI / PPI / BPI |

---

## 💰 STAKING ENGINE

- **Base model:** Fractional Kelly (25% of full Kelly by default)
- **Darts:** Liquidity Adjustment Factor (LAF) applied — max 75% of normal stake in low-liquidity markets
- **Max single bet:** 15% of bankroll
- **Max daily exposure:** 30% of bankroll
- **Correlation control:** max 3 correlated bets simultaneously

---

## 🔁 ADDING REAL DATA

The system is built to receive data via API. To feed real fixtures:

```bash
# Add a fixture
curl -X POST http://localhost:4000/api/fixtures \
  -H "Content-Type: application/json" \
  -d '{
    "sport": "football",
    "league": "Premier League",
    "home": "Arsenal",
    "away": "Chelsea",
    "timestamp": "2025-01-15T15:00:00Z",
    "odds_home": 2.10,
    "odds_draw": 3.40,
    "odds_away": 3.20,
    "market_type": "1X2"
  }'

# Record a result
curl -X POST http://localhost:4000/api/results \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": "YOUR_EVENT_ID",
    "result": "home_win",
    "profit": 45.50
  }'
```

---

## 🔧 TROUBLESHOOTING

**"npm is not recognized"**
→ Node.js not installed or not in PATH. Reinstall from nodejs.org.

**"Port 3000 already in use"**
→ Another app is using port 3000. Change Vite port in `client/vite.config.js`.

**"Port 4000 already in use"**
→ Change `server.port` in `config/app.config.json`.

**White screen / no data**
→ The dashboard loads with mock demo data automatically. If blank, open browser DevTools (F12) → Console for errors.

**better-sqlite3 build error**
→ Run: `npm install --global windows-build-tools` in an Administrator terminal, then retry.

**Firewall warning**
→ Windows may ask if Node.js can use the network. Click **Allow**.

---

## 🗄 DATABASE

BIS uses SQLite — no separate database installation needed. The database file is created automatically at:
```
C:\BIS\data\bis.sqlite
```

Tables: `events`, `rankings`, `leagues`, `signals`, `hypotheses`, `staking`, `bankroll`

---

## 📝 LOGS

Daily log files are saved to:
```
C:\BIS\data\logs\bis-YYYY-MM-DD.log
```

---

## 🚀 NEXT STEPS

1. **Add real data** via the REST API
2. **Connect an odds feed** — edit `server/src/workers/oddsWorker.js`
3. **Connect a results feed** — edit `server/src/workers/resultWorker.js`
4. **Expand hypotheses** — add new strategies in `server/src/models/hypotheses.js`
5. **Run background workers** — in separate terminals:
   ```cmd
   node server/src/workers/learningWorker.js
   node server/src/workers/oddsWorker.js
   node server/src/workers/resultWorker.js
   ```

---

## ⚖ SYSTEM GUARANTEES

- ✅ No backtesting dependency
- ✅ No overwritten historical results (append-only event table)
- ✅ No static model assumptions
- ✅ Continuous recalibration only
- ✅ All decisions traceable via event table
- ✅ MEO enforcement on every signal
- ✅ Full audit trail in SQLite

---

*BIS v5.4 — A multi-sport adaptive probabilistic inefficiency detection engine with real-time learning, execution-aware constraints, and structured risk control.*
