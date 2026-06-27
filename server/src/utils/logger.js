const fs = require('fs')
const path = require('path')

const LOG_DIR = path.join(__dirname, '../../../../data/logs')
if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true })

const levels = { info: 'INFO', warn: 'WARN', error: 'ERROR', debug: 'DEBUG' }

function format(level, msg, extra) {
  const ts = new Date().toISOString()
  const extraStr = extra ? ` ${JSON.stringify(extra)}` : ''
  return `[${ts}] [${level}] ${msg}${extraStr}`
}

function write(level, msg, extra) {
  const line = format(level, msg, extra)
  console.log(line)
  // Append to daily log file
  const date = new Date().toISOString().slice(0, 10)
  const logFile = path.join(LOG_DIR, `bis-${date}.log`)
  fs.appendFileSync(logFile, line + '\n', { flag: 'a' })
}

const logger = {
  info: (msg, extra) => write('INFO', msg, extra),
  warn: (msg, extra) => write('WARN', msg, extra),
  error: (msg, extra) => write('ERROR', msg, extra),
  debug: (msg, extra) => write('DEBUG', msg, extra),
}

module.exports = logger
