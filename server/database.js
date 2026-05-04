// server/database.js
const { db, sqlite } = require('./db');
const schema = require('./db/schema');

// Bridge to SQLite via better-sqlite3 for legacy support
module.exports = {
  db,
  sqlite,
  schema,
  run: (sql, params = [], callback) => {
    try {
      const result = sqlite.prepare(sql).run(...params);
      if (callback) callback(null, result);
    } catch (err) {
      if (callback) callback(err);
    }
  },
  get: (sql, params = [], callback) => {
    try {
      const row = sqlite.prepare(sql).get(...params);
      if (callback) callback(null, row);
    } catch (err) {
      if (callback) callback(err);
    }
  },
  all: (sql, params = [], callback) => {
    try {
      const rows = sqlite.prepare(sql).all(...params);
      if (callback) callback(null, rows);
    } catch (err) {
      if (callback) callback(err);
    }
  }
};
