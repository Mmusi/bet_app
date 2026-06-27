const fs = require('fs')
const path = require('path')

const CONFIG_PATH = path.join(__dirname, '../../../../config/app.config.json')

let config = null

function getConfig() {
  if (!config) {
    try {
      const raw = fs.readFileSync(CONFIG_PATH, 'utf8')
      config = JSON.parse(raw)
    } catch {
      config = getDefaults()
    }
  }
  return config
}

function getDefaults() {
  return {
    server: { port: 4000, wsPort: 4001 },
    database: { path: './data/bis.sqlite' },
    staking: { initialBankroll: 1000, kellyFraction: 0.25, maxExposure: 0.15 },
    signals: { minConfidence: 55, minMEO: 1.50 },
    sports: { football: true, darts: true, basketball: true },
    learning: { enabled: true, brierDecay: true, learningRate: 0.15 },
  }
}

module.exports = { getConfig }
