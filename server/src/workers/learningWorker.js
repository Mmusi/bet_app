/**
 * BIS Learning Worker
 * Runs as a separate Node.js process
 * Continuously recalibrates models after each match result
 *
 * Run: node src/workers/learningWorker.js
 */
const { initDatabase } = require('../db/database')
const queries = require('../db/queries')
const logger = require('../utils/logger')
const { LEARNING } = require('../../../shared/constants/thresholds')

logger.info('[LearningWorker] Starting...')

async function runLoop() {
  await initDatabase()
  logger.info('[LearningWorker] Database ready')

  // Poll for unsettled events that now have results
  setInterval(async () => {
    try {
      const events = queries.getEvents(null, 50)
      const settled = events.filter(e => e.result && e.result !== 'pending')

      for (const event of settled) {
        // Update hypothesis scores with Brier decay
        const hypotheses = queries.getHypotheses()
        for (const h of hypotheses) {
          const decayed = h.brier_score * (1 - LEARNING.BRIER_DECAY_RATE)
          queries.upsertHypothesis({ ...h, brier_score: Math.round(decayed * 10000) / 10000 })
        }
      }

      if (settled.length > 0) {
        logger.info(`[LearningWorker] Processed ${settled.length} settled events`)
      }
    } catch (err) {
      logger.error(`[LearningWorker] Error: ${err.message}`)
    }
  }, 60 * 1000) // Every minute
}

runLoop().catch(err => {
  logger.error('[LearningWorker] Fatal error', err)
  process.exit(1)
})
