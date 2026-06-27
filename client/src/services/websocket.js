import useBISStore from '../store/bisStore.js'

class WebSocketService {
  constructor() {
    this.ws = null
    this.reconnectDelay = 3000
    this.reconnectTimer = null
    // Always connect directly to port 4001 — not via Vite proxy
    this.url = 'ws://localhost:4001'
  }

  connect() {
    try {
      this.ws = new WebSocket(this.url)

      this.ws.onopen = () => {
        console.log('[BIS WS] Connected to', this.url)
        useBISStore.getState().setWsConnected(true)
        if (this.reconnectTimer) { clearTimeout(this.reconnectTimer); this.reconnectTimer = null }
      }

      this.ws.onmessage = (event) => {
        try { this.handleMessage(JSON.parse(event.data)) } catch (e) {}
      }

      this.ws.onclose = () => {
        useBISStore.getState().setWsConnected(false)
        this.scheduleReconnect()
      }

      this.ws.onerror = () => this.ws.close()

    } catch (e) {
      this.scheduleReconnect()
    }
  }

  handleMessage(msg) {
    const store = useBISStore.getState()
    store.setLastUpdate(Date.now())
    switch (msg.type) {
      case 'SIGNAL':           store.addLiveSignal(msg.data); break
      case 'SIGNALS_UPDATE':   store.updateSignals(msg.data); break
      case 'MEI_UPDATE':       store.updateMEI(msg.sport, msg.data); break
      case 'PERFORMANCE_UPDATE': store.updatePerformance(msg.data); break
      case 'BANKROLL_UPDATE':  store.updateBankroll(msg.data); break
    }
  }

  send(type, data) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, data }))
    }
  }

  scheduleReconnect() {
    if (!this.reconnectTimer) {
      this.reconnectTimer = setTimeout(() => { this.reconnectTimer = null; this.connect() }, this.reconnectDelay)
    }
  }

  disconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer)
    if (this.ws) this.ws.close()
  }
}

export const wsService = new WebSocketService()
export default wsService
