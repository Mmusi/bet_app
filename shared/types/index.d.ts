// BIS v5.4 — Core TypeScript Types

export type Sport = 'football' | 'darts' | 'basketball'

export type SignalStatus = 'GREEN' | 'AMBER' | 'RED'

export type Tier = 'Elite' | 'Strong' | 'Average' | 'Weak'

export type HypothesisStatus = 'Elite' | 'Strong' | 'Moderate' | 'Developing' | 'Experimental'

export type MEIZone = 'efficient' | 'neutral' | 'inefficient' | 'high-edge'

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH'

export interface Event {
  id: string
  sport: Sport
  league: string
  home: string
  away: string
  timestamp: string
  odds_home: number
  odds_draw?: number
  odds_away: number
  market_type: string
  stake?: number
  signal_strength?: number
  result?: string
  profit?: number
  created_at: string
}

export interface Signal {
  id: string
  event_id: string
  sport: Sport
  event: string
  league: string
  market: string
  confidence: number
  meo: number
  odds: number
  status: SignalStatus
  time: string
  // Indexes
  tpi?: number
  ppi?: number
  bpi?: number
  mpd?: number
  ppd?: number
  bpiMpd?: number
  mei: number
}

export interface Ranking {
  id: string | number
  entity_id: string
  name: string
  sport: Sport
  type: 'TPI' | 'PPI' | 'BPI'
  score: number
  tier: Tier
  confidence_low?: number
  confidence_high?: number
  updated_at: string
}

export interface Hypothesis {
  id: string
  name: string
  sport: Sport
  status: HypothesisStatus
  sample_size: number
  roi: number
  clv: number
  brier_score: number
  updated_at: string
}

export interface StakeResult {
  kellyFraction: number
  rawKelly: number
  liquidityFactor: number
  finalStake: number
  riskLevel: RiskLevel
  pctOfBankroll: number
}

export interface MEIResult {
  sport: Sport
  score: number
  zone: MEIZone
  label: string
  color: string
  calculatedAt: string
}

export interface Performance {
  roi: number
  clv: number
  winRate: number
  totalBets: number
  profitLoss: number
  drawdown: number
  brierScore: number
  logLoss: number
}

export interface BankrollEntry {
  date: string
  balance: number
}
