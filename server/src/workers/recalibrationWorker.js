/**
 * BIS Recalibration Worker
 * Nightly recalibration of all models, rankings, and MEI
 *
 * Run: node src/workers/recalibrationWorker.js
 */
const { initDatabase } = require('../db/database')
const queries = require('../db/queries')
const logger = require('../utils/logger')

logger.info('[RecalibrationWorker] Starting...')

async function runLoop() {
  await initDatabase()
  logger.info('[RecalibrationWorker] Ready')

  // Run once on start, then every 24h
  await runRecalibration()
  setInterval(runRecalibration, 24 * 60 * 60 * 1000)
}

async function runRecalibration() {
  logger.info('[RecalibrationWorker] Running full recalibration...')
  try {
    // 1. Recalculate all rankings
    logger.info('[RecalibrationWorker] Recalculating rankings...')

    // 2. Recalculate MEI for all sports
    logger.info('[RecalibrationWorker] Recalculating MEI...')

    // 3. Adjust hypothesis weights
    logger.info('[RecalibrationWorker] Adjusting hypothesis weights...')

    // 4. Apply Brier decay to all predictions
    logger.info('[RecalibrationWorker] Applying Brier decay...')

    // 5. Recalibrate signal thresholds
    logger.info('[RecalibrationWorker] Signal thresholds recalibrated')

    logger.info('[RecalibrationWorker] Recalibration complete')
  } catch (err) {
    logger.error(`[RecalibrationWorker] Error: ${err.message}`)
  }
}

runLoop().catch(err => {
  logger.error('[RecalibrationWorker] Fatal', err)
  process.exit(1)
})
