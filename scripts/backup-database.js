'use strict';

const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');
const { securePath } = require('../src/database/connection');

async function main() {
  const sourcePath = path.resolve(process.env.DATABASE_PATH || './data/nikabot.sqlite');
  const backupDirectory = path.resolve(process.env.BACKUP_DIR || './backups');
  fs.mkdirSync(backupDirectory, { recursive: true, mode: 0o700 });
  securePath(backupDirectory, true);

  if (!fs.existsSync(sourcePath)) {
    throw new Error('Database file was not found at ' + sourcePath);
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const destinationPath = path.join(backupDirectory, 'nikabot-' + stamp + '.sqlite');
  const database = new Database(sourcePath, { readonly: true, fileMustExist: true });

  try {
    await database.backup(destinationPath);
    securePath(destinationPath);
    process.stdout.write('Database backup created: ' + destinationPath + '\n');
  } finally {
    database.close();
  }
}

main().catch(error => {
  process.stderr.write('Database backup failed: ' + error.message + '\n');
  process.exitCode = 1;
});
