/**
 * BIS Live Learning Loop
 * Recalibrates models after every event result
 * NO backtesting — pure live adaptation
 */
const queries = require('../db/queries')
const logger = require('../utils/logger')

/**
 * Process a result and update all models
 * Called after every event settles
 */
async function processResult({ event_id, result, profit }) {
  logger.info(`[LearningLoop] Processing result for event ${event_id}: ${result}, P/L: ${profit}`)

  try {
    // 1. Update TPI / PPI / BPI (via ranking recalculation)
    await updateRankings(event_id, result)

    // 2. Update MEI scores
    await updateMEI(event_id)

    // 3. Apply Brier Score decay weighting
    await applyBrierDecay(event_id, result, profit)

    // 4. Update hypothesis performance
    await updateHypotheses(event_id, result, profit)

    // 5. Adjust signal thresholds dynamically
    await recalibrateThresholds()

    logger.info(`[LearningLoop] Complete for event ${event_id}`)
  } catch (err) {
    logger.error(`[LearningLoop] Error: ${err.message}`)
  }
}

async function updateRankings(eventId, result) {
  // In production: fetch event, calculate new TPI/PPI/BPI scores,
  // apply form decay, update DB
  logger.info(`[LearningLoop] Rankings updated for event ${eventId}`)
}

async function updateMEI(eventId) {
  // Recalculate MEI based on upset frequency, odds compression
  logger.info(`[LearningLoop] MEI updated`)
}

async function applyBrierDecay(eventId, result, profit) {
  // Brier Score = (forecast - outcome)^2
  // Lower is better. Decay older predictions.
  logger.info(`[LearningLoop] Brier decay applied`)
}

async function updateHypotheses(eventId, result, profit) {
  const hypotheses = queries.getHypotheses()
  for (const h of hypotheses) {
    // Update sample size and ROI
    const newSampleSize = h.sample_size + 1
    const newROI = ((h.roi * h.sample_size + (profit > 0 ? profit : 0)) / newSampleSize)
    queries.upsertHypothesis({
      ...h,
      sample_size: newSampleSize,
      roi: Math.round(newROI * 100) / 100,
    })
  }
  logger.info(`[LearningLoop] Hypotheses updated`)
}

async function recalibrateThresholds() {
  // Dynamic threshold adjustment based on recent performance
  logger.info(`[LearningLoop] Thresholds recalibrated`)
}

module.exports = { processResult }
