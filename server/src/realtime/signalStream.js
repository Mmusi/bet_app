const { eventBus } = require('./eventBus')
const logger = require('../utils/logger')

let streamInterval = null

function startSignalStream(intervalMs = 30000) {
  logger.info(`[SignalStream] Starting — refresh every ${intervalMs / 1000}s`)
  streamInterval = setInterval(async () => {
    try {
      logger.info('[SignalStream] Tick')
      // eventBus.emit('signals_update', signals)
    } catch (err) {
      logger.error(`[SignalStream] Error: ${err.message}`)
    }
  }, intervalMs)
}

function stopSignalStream() {
  if (streamInterval) { clearInterval(streamInterval); streamInterval = null }
}

module.exports = { startSignalStream, stopSignalStream }
