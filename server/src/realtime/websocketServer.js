const { WebSocketServer } = require('ws')
const { eventBus } = require('./eventBus')
const logger = require('../utils/logger')

let wss = null
const clients = new Set()

function startWebSocketServer(port = 4001) {
  wss = new WebSocketServer({ port })

  wss.on('connection', (ws) => {
    clients.add(ws)
    logger.info(`[WS] Client connected. Total: ${clients.size}`)

    ws.send(JSON.stringify({ type: 'CONNECTED', data: { time: new Date().toISOString() } }))

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw)
        if (msg.type === 'PING') ws.send(JSON.stringify({ type: 'PONG', ts: Date.now() }))
      } catch (e) {}
    })

    ws.on('close', () => {
      clients.delete(ws)
      logger.info(`[WS] Client disconnected. Total: ${clients.size}`)
    })

    ws.on('error', () => clients.delete(ws))
  })

  logger.info(`[WS] WebSocket server running on ws://localhost:${port}`)
  return wss
}

function broadcast(type, data, extra = {}) {
  if (!wss) return
  const msg = JSON.stringify({ type, data, ...extra, ts: Date.now() })
  for (const client of clients) {
    if (client.readyState === 1) client.send(msg)
  }
}

// Wire eventBus → broadcast
eventBus.on('signal', (data) => broadcast('SIGNAL', data))
eventBus.on('signals_update', (data) => broadcast('SIGNALS_UPDATE', data))
eventBus.on('mei_update', ({ sport, data }) => broadcast('MEI_UPDATE', data, { sport }))
eventBus.on('performance_update', (data) => broadcast('PERFORMANCE_UPDATE', data))
eventBus.on('bankroll_update', (data) => broadcast('BANKROLL_UPDATE', data))

module.exports = { startWebSocketServer, broadcast }
