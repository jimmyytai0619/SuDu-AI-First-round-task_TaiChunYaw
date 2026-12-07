import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

// DB_PATH lets Docker / Railway point the file at a persistent volume.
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

const now = `strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`;

// Prepared once, reused for every request.
const statements = {
  list: db.prepare('SELECT * FROM notes ORDER BY updated_at DESC, id DESC'),
  get: db.prepare('SELECT * FROM notes WHERE id = ?'),
  create: db.prepare('INSERT INTO notes (title, content) VALUES (?, ?) RETURNING *'),
  update: db.prepare(
    `UPDATE notes SET title = ?, content = ?, updated_at = ${now} WHERE id = ? RETURNING *`,
  ),
  remove: db.prepare('DELETE FROM notes WHERE id = ?'),
};

export const notesRepo = {
  list: () => statements.list.all(),
  get: (id) => statements.get.get(id),
  create: ({ title, content }) => statements.create.get(title, content),
  update: (id, { title, content }) => statements.update.get(title, content, id),
  remove: (id) => statements.remove.run(id).changes > 0,
};
