/**
 * BIS Result Worker
 * Fetches match results and triggers the learning loop
 *
 * Run: node src/workers/resultWorker.js
 */
const { initDatabase } = require('../db/database')
const queries = require('../db/queries')
const learningLoop = require('../core/learningLoop')
const logger = require('../utils/logger')

logger.info('[ResultWorker] Starting...')

async function runLoop() {
  await initDatabase()
  logger.info('[ResultWorker] Ready — watching for results')

  setInterval(async () => {
    try {
      // In production: fetch results from your results API
      // and match against pending events in DB
      logger.info('[ResultWorker] Checking for new results...')
      // TODO: integrate results feed
    } catch (err) {
      logger.error(`[ResultWorker] Error: ${err.message}`)
    }
  }, 5 * 60 * 1000) // Every 5 minutes
}

runLoop().catch(err => {
  logger.error('[ResultWorker] Fatal', err)
  process.exit(1)
})
