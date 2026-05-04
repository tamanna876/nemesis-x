const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcrypt');

const dbPath = path.resolve(__dirname, '../server/database.sqlite');
const db = new Database(dbPath);

console.log('--- NEMESIS-X FULL DATABASE RECONSTRUCTION ---');

try {
  // 1. Users Table
  db.prepare(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'user' NOT NULL,
    last_login_at INTEGER,
    failed_attempts INTEGER DEFAULT 0,
    locked_until INTEGER,
    mfa_enabled INTEGER DEFAULT 0,
    mfa_secret TEXT,
    force_password_change INTEGER DEFAULT 0,
    created_at INTEGER DEFAULT (strftime('%s', 'now'))
  )`).run();

  // 2. Active Sessions
  db.prepare(`CREATE TABLE IF NOT EXISTS active_sessions (
    id TEXT PRIMARY KEY,
    user_id INTEGER,
    refresh_token TEXT,
    ip_address TEXT,
    device_info TEXT,
    risk_score INTEGER,
    login_time INTEGER,
    last_activity INTEGER,
    expires_at INTEGER
  )`).run();

  // 3. Login Logs
  db.prepare(`CREATE TABLE IF NOT EXISTS login_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    ip_address TEXT,
    user_agent TEXT,
    status TEXT,
    country TEXT,
    city TEXT,
    isp TEXT,
    org TEXT,
    as_info TEXT,
    lat REAL,
    lon REAL,
    risk_score INTEGER,
    timestamp INTEGER DEFAULT (strftime('%s', 'now'))
  )`).run();

  // 4. Intrusion Logs
  db.prepare(`CREATE TABLE IF NOT EXISTS intrusion_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ip_address TEXT,
    username_attempted TEXT,
    success INTEGER,
    timestamp INTEGER DEFAULT (strftime('%s', 'now'))
  )`).run();

  // 5. Firewall Rules
  db.prepare(`CREATE TABLE IF NOT EXISTS firewall_rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT,
    value TEXT,
    reason TEXT,
    created_at INTEGER DEFAULT (strftime('%s', 'now'))
  )`).run();

  // 6. Security Events
  db.prepare(`CREATE TABLE IF NOT EXISTS security_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    level TEXT,
    event_type TEXT,
    details TEXT,
    ip_address TEXT,
    user_id INTEGER,
    timestamp INTEGER DEFAULT (strftime('%s', 'now'))
  )`).run();

  // 7. Audit Trail
  db.prepare(`CREATE TABLE IF NOT EXISTS audit_trail (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    admin_id INTEGER,
    admin_username TEXT,
    action TEXT,
    target TEXT,
    details TEXT,
    ip_address TEXT,
    hash TEXT,
    previous_hash TEXT,
    timestamp INTEGER DEFAULT (strftime('%s', 'now'))
  )`).run();

  // 8. Default Admin
  const adminExists = db.prepare("SELECT * FROM users WHERE username = ?").get('admin');
  if (!adminExists) {
    console.log('Generating Admin credentials...');
    const hash = bcrypt.hashSync('password123', 12);
    db.prepare("INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)").run('admin', hash, 'admin');
  }

  console.log('--- RECONSTRUCTION COMPLETE: 7 CORE MODULES ACTIVE ---');
} catch (err) {
  console.error('Database construction failed:', err);
} finally {
  db.close();
}
