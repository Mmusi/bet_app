const { initDatabase } = require('../db/database')
const logger = require('../utils/logger')
const { eventBus } = require('../realtime/eventBus')   // ← fixed path

logger.info('[OddsWorker] Starting...')

async function runLoop() {
  await initDatabase()
  logger.info('[OddsWorker] Ready — polling for odds updates')
  setInterval(() => {
    logger.info('[OddsWorker] Polling odds feed...')
    // TODO: integrate odds provider API → eventBus.emit('odds_update', data)
  }, 30 * 1000)
}

runLoop().catch(err => { logger.error('[OddsWorker] Fatal: ' + err.message); process.exit(1) })
