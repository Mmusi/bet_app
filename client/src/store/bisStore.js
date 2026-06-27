import { create } from 'zustand'
import api from '../services/api.js'

const useBIS = create((set, get) => ({
  // ─── State ─────────────────────────────────────────────────────────────────
  matches:    [],
  bets:       [],
  bankroll:   { current: 1000, initial: 1000 },
  staking:    { kellyFraction: 0.25, maxExposure: 0.15 },
  stats:      { totalBets: 0, settled: 0, wins: 0, losses: 0, totalPnL: 0, totalStaked: 0, roi: 0, winRate: 0 },
  history:    [],
  performance: null,
  serverLive: false,
  loading:    false,
  view:       'dashboard',
  sport:      'all',
  error:      null,

  // ─── Navigation ────────────────────────────────────────────────────────────
  setView:  v => set({ view: v }),
  setSport: s => set({ sport: s }),

  // ─── Bootstrap ─────────────────────────────────────────────────────────────
  init: async () => {
    set({ loading: true, error: null })
    try {
      const health = await api.health()
      if (!health) throw new Error('Server offline')
      set({ serverLive: true })

      const [matchRes, betRes, bankRes, histRes] = await Promise.all([
        api.getMatches(),
        api.getBets(),
        api.getBankroll(),
        api.getHistory(90),
      ])

      set({
        matches:  matchRes.matches  || [],
        bets:     betRes.bets       || [],
        bankroll: bankRes.bankroll  || { current: 1000, initial: 1000 },
        staking:  bankRes.staking   || { kellyFraction: 0.25, maxExposure: 0.15 },
        stats:    bankRes.stats     || {},
        history:  histRes.history   || [],
        loading:  false,
      })
    } catch (err) {
      set({ serverLive: false, loading: false, error: err.message })
    }
  },

  // ─── Matches ───────────────────────────────────────────────────────────────
  addMatch: async (form) => {
    const data = await api.addMatch(form)
    const matches = [data.event, ...get().matches]
    set({ matches })
    return data
  },

  deleteMatch: async (id) => {
    await api.deleteMatch(id)
    set({ matches: get().matches.filter(m => m.id !== id) })
  },

  refreshMatches: async () => {
    const { sport } = get()
    const data = await api.getMatches(sport)
    set({ matches: data.matches || [] })
  },

  // ─── Bets ──────────────────────────────────────────────────────────────────
  placeBet: async (payload) => {
    const data = await api.placeBet(payload)
    const bets = [data.bet, ...get().bets]
    set({
      bets,
      bankroll: { ...get().bankroll, current: data.bankrollBalance },
    })
    await get().refreshHistory()
    return data.bet
  },

  recordResult: async (betId, result, score, cashoutAmount) => {
    const data = await api.recordResult(betId, { result, score, cashout_amount: cashoutAmount })
    const bets = get().bets.map(b => b.id === betId ? { ...b, ...data.bet } : b)
    set({
      bets,
      bankroll: { ...get().bankroll, current: data.bankrollBalance },
    })
    await get().refreshStats()
    await get().refreshHistory()
  },

  // ─── Bankroll ──────────────────────────────────────────────────────────────
  deposit: async (amount, note) => {
    const data = await api.deposit({ amount, note })
    set({ bankroll: data.bankroll })
    await get().refreshHistory()
  },

  withdraw: async (amount, note) => {
    const data = await api.withdraw({ amount, note })
    set({ bankroll: data.bankroll })
    await get().refreshHistory()
  },

  updateStaking: async (cfg) => {
    const data = await api.updateStaking(cfg)
    set({ staking: data.staking })
  },

  refreshHistory: async () => {
    const data = await api.getHistory(90)
    set({ history: data.history || [] })
  },

  refreshStats: async () => {
    const data = await api.getBankroll()
    set({ stats: data.stats || {}, bankroll: data.bankroll, staking: data.staking })
  },
}))

export default useBIS
