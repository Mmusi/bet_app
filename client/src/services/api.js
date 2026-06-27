/**
 * BIS API Client — all calls go to Express → SQLite
 */
const BASE = '/api'

async function req(path, opts = {}) {
  const res = await fetch(BASE + path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
  return data
}

export const api = {
  // Matches
  addMatch:    body  => req('/matches', { method: 'POST', body: JSON.stringify(body) }),
  getMatches:  sport => req(`/matches${sport && sport !== 'all' ? `?sport=${sport}` : ''}`),
  getMatch:    id    => req(`/matches/${id}`),
  deleteMatch: id    => req(`/matches/${id}`, { method: 'DELETE' }),

  // Bets
  placeBet:    body  => req('/bets', { method: 'POST', body: JSON.stringify(body) }),
  getBets:     filter => req(`/bets${filter ? `?filter=${filter}` : ''}`),
  recordResult: (id, body) => req(`/bets/${id}/result`, { method: 'PATCH', body: JSON.stringify(body) }),

  // Bankroll
  getBankroll: ()    => req('/bankroll'),
  deposit:     body  => req('/bankroll/deposit',  { method: 'POST', body: JSON.stringify(body) }),
  withdraw:    body  => req('/bankroll/withdraw', { method: 'POST', body: JSON.stringify(body) }),
  getHistory:  days  => req(`/bankroll/history?days=${days || 90}`),
  getLedger:   ()    => req('/bankroll/ledger'),
  updateStaking: body => req('/bankroll/config', { method: 'PATCH', body: JSON.stringify(body) }),

  // Performance
  getPerformance: () => req('/performance'),

  // Health
  health: () => req('/health').catch(() => null),
}

export default api
