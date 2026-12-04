// Owner-only audit trail for operational changes made from the dashboard.
const { db } = require('../core/database');

db.exec(`
CREATE TABLE IF NOT EXISTS owner_audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user TEXT NOT NULL,
  name TEXT NOT NULL,
  action TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_owner_audit_at ON owner_audit(at DESC);
`);

function add(user, action) {
  if (!user?.id) return;
  db.prepare('INSERT INTO owner_audit(user,name,action,at) VALUES(?,?,?,?)').run(
    String(user.id),
    String(user.global_name || user.username || user.id).slice(0, 60),
    String(action).slice(0, 120),
    Date.now(),
  );
  db.prepare('DELETE FROM owner_audit WHERE id NOT IN (SELECT id FROM owner_audit ORDER BY at DESC LIMIT 1000)').run();
}

function list(limit = 20) {
  return db.prepare('SELECT * FROM owner_audit ORDER BY at DESC LIMIT ?')
    .all(Math.max(1, Math.min(100, Number(limit) || 20)));
}

module.exports = { add, list };
