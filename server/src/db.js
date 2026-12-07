import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DB_PATH ?? resolve(here, '../data/notes.db');

if (dbPath !== ':memory:') mkdirSync(dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS notes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT    NOT NULL,
    content    TEXT    NOT NULL DEFAULT '',
    created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
`);

// two writes in the same ms got the same timestamp and the sort order broke,
// so always bump by at least 1ms
let lastStamp = 0;
const stamp = () => {
  lastStamp = Math.max(Date.now(), lastStamp + 1);
  return new Date(lastStamp).toISOString();
};

const listStmt = db.prepare('SELECT * FROM notes ORDER BY updated_at DESC, id DESC');
const getStmt = db.prepare('SELECT * FROM notes WHERE id = ?');
const insertStmt = db.prepare(
  'INSERT INTO notes (title, content, created_at, updated_at) VALUES (?, ?, ?, ?) RETURNING *',
);
const updateStmt = db.prepare(
  'UPDATE notes SET title = ?, content = ?, updated_at = ? WHERE id = ? RETURNING *',
);
const deleteStmt = db.prepare('DELETE FROM notes WHERE id = ?');

export const notesRepo = {
  list: () => listStmt.all(),
  get: (id) => getStmt.get(id),
  create: ({ title, content }) => {
    const now = stamp();
    return insertStmt.get(title, content, now, now);
  },
  update: (id, { title, content }) => updateStmt.get(title, content, stamp(), id),
  remove: (id) => deleteStmt.run(id).changes > 0,
};
