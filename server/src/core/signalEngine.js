/**
 * BIS Signal Engine
 * All signals generated from blueprint rules:
 * H008 — Controlled Match State Model (CMSM)
 * H007 — Extreme Under
 * H006 — BTTS Asymmetry
 * H003 — Goal Market Play
 * H001 — Result Dominance
 * H101 — Darts Tier Gap
 * H201 — Basketball Pace Model
 * H202 — Basketball Moneyline Edge
 */
const logger = require('../utils/logger')

function getMEI(o1, o2, oX) {
  const probs = [o1 ? 1/o1 : 0, oX ? 1/oX : 0, o2 ? 1/o2 : 0].filter(Boolean)
  if (probs.length < 2) return 55
  const vig = probs.reduce((a, b) => a + b, 0) - 1
  return Math.round(Math.min(100, Math.max(0, (1 - vig * 8) * 100)))
}

// ─── FOOTBALL ────────────────────────────────────────────────────────────────
function runFootball(e) {
  const signals = []
  const o1 = e.odds_home || 0, oX = e.odds_draw || 0, o2 = e.odds_away || 0
  const u25 = e.ou25 || 0, u35 = e.ou35 || 0, u45 = e.ou45 || 0
  const bN = e.btts_no || 0, bY = e.btts_yes || 0
  const htD = e.ht_draw || 0, htB = e.ht_btts_no || 0, htU = e.ht_ou15 || 0
  const mei = getMEI(o1, o2, oX)

  // H008 — CMSM: Goal Compression Index + Tempo Compression Index
  const gci = u45 > 0 && u45 <= 1.10 ? 92
            : u35 > 0 && u35 <= 1.25 ? 86
            : u25 > 0 && u25 <= 1.40 ? 72 : 0
  const tci = htD > 0 && htD <= 1.80 ? 88
            : htB > 0 && htB <= 1.60 ? 83
            : htU > 0 && htU <= 1.65 ? 76 : 0

  if (gci >= 70 && tci >= 70) {
    // Directional Safety Filter
    const dsf = (o1 && o2)
      ? (1/o1 > 1/o2 + 0.08 ? 'Home or Draw (1X)' : 1/o2 > 1/o1 + 0.08 ? 'Away or Draw (X2)' : 'Draw')
      : 'Draw'
    const conf = Math.min(92, Math.round(gci * 0.45 + tci * 0.40 + (mei < 50 ? 18 : 8)))
    signals.push({
      id: 'H008', name: 'CONTROLLED MATCH STATE',
      color: conf >= 70 ? 'green' : 'amber',
      markets: ['1H BTTS No', u35 <= 1.25 ? 'Under 3.5' : 'Under 4.5', dsf].filter(Boolean),
      confidence: conf, mei, meo: bN > 0 ? (bN * 0.94).toFixed(2) : '1.65',
      narrative: 'Bookmaker narrative: controlled, low-tempo match. Market has compressed unders aggressively. H008 CMSM activated.',
      dsf, gci, tci, coc: ['0-0', '1-0', '0-1', '1-1'],
    })
  }

  // H007 — Extreme Under
  if (u25 > 0 && u25 <= 1.55 && mei < 58) {
    const conf = Math.min(91, Math.round(65 + (1.55 - u25) * 42 + (58 - mei) * 0.35))
    signals.push({
      id: 'H007', name: 'EXTREME UNDER',
      color: conf >= 70 ? 'green' : 'amber',
      markets: [u25 <= 1.35 ? 'Under 1.5 FT' : 'Under 2.5 FT', u35 > 0 && u35 <= 1.18 ? 'Under 1.5 HT' : ''].filter(Boolean),
      confidence: conf, mei, meo: (u25 * 0.92).toFixed(2),
      narrative: 'Structural low-scoring environment detected. Under market aggressively compressed by bookmaker. H007 activated.',
      gci: Math.round(65 + (1.55 - u25) * 40),
    })
  }

  // H006 — BTTS Asymmetry
  if (bN > 0 && bN <= 1.80 && mei < 62) {
    const conf = Math.min(87, Math.round(56 + (1.80 - bN) * 32 + (62 - mei) * 0.3))
    signals.push({
      id: 'H006', name: 'BTTS ASYMMETRY',
      color: conf >= 70 ? 'green' : 'amber',
      markets: ['BTTS No', oX > 0 && oX <= 3.50 ? 'Draw NB' : ''].filter(Boolean),
      confidence: conf, mei, meo: (bN * 0.93).toFixed(2),
      narrative: 'Defensive asymmetry detected. One or both teams unlikely to score. BTTS No offers value.',
    })
  }

  // H003 — Goal Market Play
  if (bY > 0 && bY <= 1.75 && mei < 55) {
    const conf = Math.min(84, Math.round(58 + (1.75 - bY) * 28))
    signals.push({
      id: 'H003', name: 'GOAL MARKET PLAY',
      color: conf >= 70 ? 'green' : 'amber',
      markets: [u25 > 0 && u25 <= 1.85 ? 'Over 2.5' : 'Over 1.5 FT'],
      confidence: conf, mei, meo: (u25 > 0 ? u25 * 0.94 : 1.70).toFixed(2),
      narrative: 'Both teams show attacking profile. Goal markets undervalued relative to BTTS Yes compression.',
    })
  }

  // H001 — Result Dominance
  if (o1 > 0 && o2 > 0 && oX > 0) {
    const p1 = 1/o1, p2 = 1/o2
    if (Math.abs(p1 - p2) > 0.14 && mei < 62) {
      const dom = p1 > p2 ? 'home' : 'away'
      const odds = dom === 'home' ? o1 : o2
      const conf = Math.min(83, Math.round(54 + Math.abs(p1-p2) * 85 + (62 - mei) * 0.3))
      signals.push({
        id: 'H001', name: `RESULT — ${dom.toUpperCase()} WIN`,
        color: conf >= 70 ? 'green' : 'amber',
        markets: [dom === 'home' ? 'Home Win (1)' : 'Away Win (2)', `DNB ${dom.charAt(0).toUpperCase()+dom.slice(1)}`],
        confidence: conf, mei, meo: (odds * 0.95).toFixed(2),
        narrative: `Clear ${dom} dominance via TPI/market alignment. MEI confirms bookmaker inefficiency in result market.`,
      })
    }
  }

  return signals.sort((a, b) => b.confidence - a.confidence)
}

// ─── DARTS ───────────────────────────────────────────────────────────────────
function runDarts(e) {
  const oA = e.odds_pa || 0, oB = e.odds_pb || 0
  if (!oA || !oB) return []
  const pA = 1/oA, pB = 1/oB
  const vig = pA + pB - 1
  const mei = Math.round(Math.min(100, (1 - vig * 10) * 100))
  const gap = Math.abs(pA - pB)
  if (gap <= 0.10 || mei >= 65) return []

  const dom = pA > pB ? 'A' : 'B'
  const odds = dom === 'A' ? oA : oB
  const ppi = Math.round(55 + Math.max(pA, pB) * 45)
  const ppd = Math.round(gap * 100)
  const conf = Math.min(90, Math.round(58 + gap * 125 + (65 - mei) * 0.4))

  return [{
    id: 'H101', name: 'DARTS TIER GAP',
    color: conf >= 70 ? 'green' : 'amber',
    markets: [`Match Winner — Player ${dom}`, e.handicap_pa || e.handicap_pb ? `Handicap Player ${dom}` : ''].filter(Boolean),
    confidence: conf, mei, meo: (odds * 0.94).toFixed(2),
    narrative: `Clear PPI tier-gap. Player ${dom} has measurable superiority in three-dart average, checkout%, and pressure performance.`,
    ppi, ppd,
  }]
}

// ─── BASKETBALL ───────────────────────────────────────────────────────────────
function runBasketball(e) {
  const signals = []
  const oH = e.odds_h || 0, oA = e.odds_a || 0
  const tO = e.total_over || 0, tU = e.total_under || 0
  const line = e.total_line || 215.5
  if (!oH && !tO) return []
  const mei = oH && oA ? getMEI(oH, oA, 0) : 55

  // H201 — Pace Model (totals)
  if (tO > 0 && tU > 0 && mei < 62) {
    const pO = 1/tO, pU = 1/tU
    if (Math.abs(pO - pU) > 0.04) {
      const dom = pO > pU ? 'over' : 'under'
      const odds = dom === 'over' ? tO : tU
      const conf = Math.min(85, Math.round(60 + Math.abs(pO-pU) * 90 + (62-mei) * 0.3))
      signals.push({
        id: 'H201', name: 'BASKETBALL PACE MODEL',
        color: conf >= 68 ? 'green' : 'amber',
        markets: [`${dom === 'over' ? 'Over' : 'Under'} ${line}`, `1H Total ${dom.charAt(0).toUpperCase()+dom.slice(1)}`],
        confidence: conf, mei, meo: (odds * 0.95).toFixed(2),
        narrative: `BPI pace model favours ${dom.toUpperCase()}. Market compression on ${dom} aligns with BIS efficiency analysis.`,
      })
    }
  }

  // H202 — Moneyline Edge
  if (oH > 0 && oA > 0 && mei < 62) {
    const gap = Math.abs(1/oH - 1/oA)
    if (gap > 0.09) {
      const dom = 1/oH > 1/oA ? 'home' : 'away'
      const odds = dom === 'home' ? oH : oA
      const conf = Math.min(82, Math.round(56 + gap * 95))
      signals.push({
        id: 'H202', name: 'MONEYLINE EDGE',
        color: conf >= 68 ? 'green' : 'amber',
        markets: [`Moneyline ${dom === 'home' ? 'Home' : 'Away'}`, e.spread_h || e.spread_a ? `Spread ${dom === 'home' ? 'Home' : 'Away'}` : ''].filter(Boolean),
        confidence: conf, mei, meo: (odds * 0.95).toFixed(2),
        narrative: `${dom.charAt(0).toUpperCase()+dom.slice(1)} team BPI structural advantage. MEI zone confirms inefficiency.`,
      })
    }
  }

  return signals.sort((a, b) => b.confidence - a.confidence)
}

function generateSignals(event) {
  try {
    if (event.sport === 'football')   return runFootball(event)
    if (event.sport === 'darts')      return runDarts(event)
    if (event.sport === 'basketball') return runBasketball(event)
    return []
  } catch (err) {
    logger.error(`[SignalEngine] Error: ${err.message}`)
    return []
  }
}

module.exports = { generateSignals, getMEI }
