const { drizzle } = require('drizzle-orm/better-sqlite3');
const Database = require('better-sqlite3');
const schema = require('./schema');
const path = require('path');

// Using an absolute path to avoid any confusion
const dbPath = path.resolve(__dirname, '../../server/database.sqlite');
const sqlite = new Database(dbPath);
const db = drizzle(sqlite, { schema });

module.exports = { db, sqlite };
