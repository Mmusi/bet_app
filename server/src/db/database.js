/**
 * BIS Database — sql.js (pure JavaScript SQLite, no native build required)
 * Works with Node.js v24+ on Windows without any C++ toolchain
 */
const initSqlJs = require('sql.js')
const fs = require('fs')
const path = require('path')

const DB_PATH = path.join(__dirname, '../../../data/bis.sqlite')
const SCHEMA_PATH = path.join(__dirname, 'schema.sql')

let db = null
let SQL = null

// Auto-save to disk every 30 seconds
let saveTimer = null

function getDB() {
  if (!db) throw new Error('Database not initialized — call initDatabase() first')
  return db
}

function saveToDisk() {
  if (!db) return
  try {
    const dataDir = path.dirname(DB_PATH)
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })
    const data = db.export()
    fs.writeFileSync(DB_PATH, Buffer.from(data))
  } catch (err) {
    console.error('[DB] Save error:', err.message)
  }
}

async function initDatabase() {
  // Ensure data directory exists
  const dataDir = path.dirname(DB_PATH)
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })

  SQL = await initSqlJs()

  // Load existing DB from disk, or create new
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH)
    db = new SQL.Database(fileBuffer)
    console.log('[DB] Loaded existing database from disk')
  } else {
    db = new SQL.Database()
    console.log('[DB] Created new database')
  }

  // Run schema
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8')
  db.run(schema)

  // Save immediately after schema creation
  saveToDisk()

  // Auto-save every 30 seconds
  if (saveTimer) clearInterval(saveTimer)
  saveTimer = setInterval(saveToDisk, 30000)

  return db
}

function closeDatabase() {
  if (saveTimer) clearInterval(saveTimer)
  saveToDisk()
  if (db) {
    db.close()
    db = null
  }
}

// Save on process exit
process.on('exit', saveToDisk)
process.on('SIGINT', () => { saveToDisk(); process.exit() })
process.on('SIGTERM', () => { saveToDisk(); process.exit() })

module.exports = { initDatabase, getDB, closeDatabase, saveToDisk }
