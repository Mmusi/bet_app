export const formatROI = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`
export const formatCurrency = (v) => `$${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
export const formatScore = (v) => v.toFixed(1)
export const formatPercent = (v) => `${v.toFixed(1)}%`
export const formatOdds = (v) => v.toFixed(2)

export const getTierColor = (tier) => {
  switch (tier) {
    case 'Elite': return 'tier-elite'
    case 'Strong': return 'tier-strong'
    case 'Average': return 'tier-average'
    case 'Weak': return 'tier-weak'
    default: return 'text-bis-subtext'
  }
}

export const getSignalColor = (status) => {
  switch (status) {
    case 'GREEN': return '#00FF88'
    case 'AMBER': return '#FFB800'
    case 'RED': return '#FF3366'
    default: return '#64748B'
  }
}

export const getSportIcon = (sport) => {
  switch (sport) {
    case 'football': return '⚽'
    case 'darts': return '🎯'
    case 'basketball': return '🏀'
    default: return '📊'
  }
}

export const getMEIZoneColor = (score) => {
  if (score < 40) return '#00FF88'
  if (score < 60) return '#FFB800'
  return '#FF3366'
}

export const getMEILabel = (score) => {
  if (score >= 80) return 'Efficient'
  if (score >= 60) return 'Neutral'
  if (score >= 40) return 'Inefficient'
  return 'High Edge Zone'
}

export const getHypothesisColor = (status) => {
  switch (status) {
    case 'Elite': return '#00FF88'
    case 'Strong': return '#00D4FF'
    case 'Moderate': return '#FFB800'
    case 'Developing': return '#7C3AED'
    case 'Experimental': return '#64748B'
    default: return '#64748B'
  }
}

export const formatTime = (ts) => {
  if (!ts) return '—'
  return new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}
