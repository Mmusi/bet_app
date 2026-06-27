/**
 * BIS Market Definitions
 */

const FOOTBALL_MARKETS = {
  // Goal markets
  OVER_0_5_HT: 'Over 0.5 HT',
  OVER_0_5_FT: 'Over 0.5 FT',
  OVER_1_5_FT: 'Over 1.5 FT',
  OVER_2_5_FT: 'Over 2.5 FT',

  // Extreme Under System
  UNDER_0_5_HT: 'Under 0.5 HT',
  UNDER_1_5_FT: 'Under 1.5 FT',
  UNDER_2_5_FT: 'Under 2.5 FT',
  UNDER_3_5_FT: 'Under 3.5 FT',
  UNDER_4_5_FT: 'Under 4.5 FT',

  // Result
  HOME_WIN: '1',
  DRAW: 'X',
  AWAY_WIN: '2',
  DNB_HOME: 'DNB Home',
  DNB_AWAY: 'DNB Away',

  // BTTS
  BTTS_YES: 'BTTS Yes',
  BTTS_NO: 'BTTS No',
}

const DARTS_MARKETS = {
  MATCH_WINNER: 'Match Winner',
  HANDICAP: 'Handicap',
  DOMINANCE: 'Dominance Play',
}

const BASKETBALL_MARKETS = {
  TOTAL_OVER: 'Over Total',
  TOTAL_UNDER: 'Under Total',
  FIRST_HALF_OVER: '1H Over',
  FIRST_HALF_UNDER: '1H Under',
  SPREAD_HOME: 'Spread Home',
  SPREAD_AWAY: 'Spread Away',
  MONEYLINE_HOME: 'Moneyline Home',
  MONEYLINE_AWAY: 'Moneyline Away',
}

module.exports = { FOOTBALL_MARKETS, DARTS_MARKETS, BASKETBALL_MARKETS }
