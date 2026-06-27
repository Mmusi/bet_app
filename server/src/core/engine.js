const signalEngine = require('./signalEngine')
const stakingEngine = require('./stakingEngine')
const meiEngine = require('./meiEngine')
const learningLoop = require('./learningLoop')
const riskEngine = require('./riskEngine')
const logger = require('../utils/logger')
const { eventBus } = require('../realtime/eventBus')   // ← fixed path

class BISEngine {
  constructor() {
    this.running = false
    this.bankroll = 1000
    this.activeBets = []
  }

  async start() {
    this.running = true
    logger.info('[BISEngine] Core engine started')
  }

  async stop() {
    this.running = false
    logger.info('[BISEngine] Core engine stopped')
  }

  async processEvent(event) {
    logger.info(`[BISEngine] Processing event: ${event.id}`)
    const signal = await signalEngine.processEvent(event)
    if (!signal.meoValid) { logger.info('[BISEngine] Signal rejected: below MEO'); return null }

    const exposure = riskEngine.checkPortfolioExposure(this.activeBets, this.bankroll)
    if (!exposure.withinLimit) { logger.info('[BISEngine] Signal rejected: exposure limit'); return null }

    const stake = stakingEngine.calculate({
      bankroll: this.bankroll,
      edge: signal.confidence / 100 - (1 / event.odds_home),
      odds: event.odds_home,
      sport: event.sport,
    })

    eventBus.emit('signal', { event, signal, stake })
    return { signal, stake }
  }

  async processResult(eventId, result, profit) {
    this.bankroll += profit
    this.activeBets = this.activeBets.filter(b => b.eventId !== eventId)
    await learningLoop.processResult({ event_id: eventId, result, profit })
    eventBus.emit('performance_update', { bankroll: this.bankroll })
  }
}

module.exports = new BISEngine()
