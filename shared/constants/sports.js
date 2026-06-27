/**
 * BIS Sports Registry
 */

const SPORTS = {
  FOOTBALL: {
    id: 'football',
    label: 'Football',
    icon: '⚽',
    rankingType: 'TPI',
    diffEngine: 'MPD',
    leagueIndex: 'LPI',
  },
  DARTS: {
    id: 'darts',
    label: 'Darts',
    icon: '🎯',
    rankingType: 'PPI',
    diffEngine: 'PPD',
    leagueIndex: 'CPI',
    hasLAF: true, // Liquidity Adjustment Factor
  },
  BASKETBALL: {
    id: 'basketball',
    label: 'Basketball',
    icon: '🏀',
    rankingType: 'BPI',
    diffEngine: 'BPI-MPD',
    leagueIndex: 'LPI-B',
  },
}

const SPORT_IDS = Object.values(SPORTS).map(s => s.id)

module.exports = { SPORTS, SPORT_IDS }
