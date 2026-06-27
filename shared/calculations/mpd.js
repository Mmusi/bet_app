/**
 * MPD — Match Performance Differential
 *
 * Transforms ranking scores into:
 * - Dominance signals
 * - Balance detection
 * - Upset probability zones
 */

/**
 * Football MPD
 * MPD = TPI(Home) - TPI(Away)
 */
function footballMPD(homeTPI, awayTPI) {
  const diff = homeTPI - awayTPI
  const abs = Math.abs(diff)

  let signal
  if (abs >= 20) signal = 'strong_dominance'
  else if (abs >= 10) signal = 'moderate_dominance'
  else if (abs >= 5) signal = 'slight_edge'
  else signal = 'balanced'

  return {
    mpd: Math.round(diff * 10) / 10,
    signal,
    favorite: diff >= 0 ? 'home' : 'away',
    upsetZone: abs < 5,
  }
}

/**
 * Darts PPD
 */
function dartsPPD(playerAPPI, playerBPPI) {
  const diff = playerAPPI - playerBPPI
  const abs = Math.abs(diff)

  return {
    ppd: Math.round(diff * 10) / 10,
    tierGap: abs >= 15 ? 'large' : abs >= 8 ? 'moderate' : 'small',
    dominant: diff >= 0 ? 'playerA' : 'playerB',
  }
}

/**
 * Basketball BPI-MPD
 */
function basketballMPD(homeBPI, awayBPI) {
  const diff = homeBPI - awayBPI

  return {
    bpiMpd: Math.round(diff * 10) / 10,
    favorite: diff >= 0 ? 'home' : 'away',
    spreadEstimate: Math.abs(diff) * 0.4, // rough point spread estimate
  }
}

module.exports = { footballMPD, dartsPPD, basketballMPD }
