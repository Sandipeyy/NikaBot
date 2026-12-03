'use strict';

const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

function securePath(targetPath, isDirectory = false) {
  if (process.platform === 'win32') return;
  try {
    fs.chmodSync(targetPath, isDirectory ? 0o700 : 0o600);
  } catch (error) {
    if (!['EPERM', 'EACCES'].includes(error.code)) throw error;
  }
}

function runMigrations(db) {
  db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)');
  const directory = path.join(__dirname, 'migrations');
  const files = fs.readdirSync(directory).filter(file => file.endsWith('.sql')).sort();
  const hasMigration = db.prepare('SELECT 1 FROM schema_migrations WHERE name = ?');
  const recordMigration = db.prepare('INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)');

  for (const file of files) {
    if (hasMigration.get(file)) continue;
    const sql = fs.readFileSync(path.join(directory, file), 'utf8');
    const apply = db.transaction(() => {
      db.exec(sql);
      recordMigration.run(file, new Date().toISOString());
    });
    apply.immediate();
  }
}

function openDatabase(databasePath) {
  const absolutePath = path.resolve(databasePath);
  const directory = path.dirname(absolutePath);
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
  securePath(directory, true);
  const db = new Database(absolutePath);

  try {
    securePath(absolutePath);
    db.pragma('journal_mode = WAL');
    db.pragma('synchronous = NORMAL');
    db.pragma('foreign_keys = ON');
    db.pragma('busy_timeout = 5000');
    runMigrations(db);
    const result = db.pragma('quick_check', { simple: true });
    if (result !== 'ok') throw new Error('SQLite integrity check failed: ' + result);
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

module.exports = { openDatabase, runMigrations, securePath };
