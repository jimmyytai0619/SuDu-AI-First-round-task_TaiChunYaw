# Notes

A small note-taking app: create, view, edit and delete notes that have a title and some content.

- **Frontend:** Vue 3 (Composition API) + Vite + Tailwind CSS
- **Backend:** Node.js + Express 5, REST API
- **Database:** SQLite (Node's built-in `node:sqlite`, no native packages to compile)

**Live demo:** _coming soon_

## Running it locally

You need Node.js 22.13 or newer. Run the API and the frontend in two terminals:

```bash
cd server
npm install
npm run dev
```

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173. Vite forwards `/api` requests to the API on port 3000. Notes are saved to `server/data/notes.db`, which is created on first run.

## Features

- Create, view, edit and delete notes. Deleting asks for confirmation first.
- Notes are shown as cards, most recently edited first. Click a card to edit it.
- Search filters by title and content as you type.
- Validation on both sides: the form blocks an empty title, and the API rejects bad input with per-field messages.
- Errors are shown, not swallowed. If the server can't be reached, the form keeps what you typed so you can retry.
- Works on phones: one column, and the editor opens as a bottom sheet.
- Keyboard shortcuts: `n` new note, `/` search, `Ctrl`/`⌘` + `Enter` save, `Esc` close.
- Small touches: card hover lift, fade-in/out when notes are added or removed, toasts after saving or deleting, and reduced motion respected.

Run the tests:

```bash
cd server
npm test
```

The tests use an in-memory database, so they never touch your real notes.

### Environment variables

| Name | Default | What it does |
|---|---|---|
| `PORT` | `3000` | Port the server listens on |
| `DB_PATH` | `server/data/notes.db` | Where the SQLite file lives (point this at a volume when deploying) |
| `CLIENT_DIST` | `client/dist` | Built frontend that Express serves in production |

## API

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/api/notes` | | `200` list, most recently updated first | |
| GET | `/api/notes/:id` | | `200` note | `404` |
| POST | `/api/notes` | `{ title, content? }` | `201` created note | `400` |
| PUT | `/api/notes/:id` | `{ title, content? }` | `200` updated note | `400`, `404` |
| DELETE | `/api/notes/:id` | | `204` | `404` |

A note looks like this:

```json
{
  "id": 1,
  "title": "Groceries",
  "content": "Milk, eggs",
  "created_at": "2026-12-07T05:01:06.708Z",
  "updated_at": "2026-12-07T05:01:06.741Z"
}
```

Rules: `title` is required, trimmed, max 200 characters. `content` is optional text, max 50,000 characters. Validation errors come back per field so the form can show them next to the right input:

```json
{ "error": "Validation failed.", "fields": { "title": "Title is required." } }
```

## Project structure

```
server/
  src/
    index.js          starts the server
    app.js            middleware, routes, error handling, serves the built frontend
    db.js             SQLite connection, table setup, queries
    routes/notes.js   the five REST endpoints and input validation
  test/
    notes.test.js     API tests (node:test)
client/
  src/
    App.vue                  page layout, search, wires up the dialogs
    api.js                   fetch wrapper (async/await), turns API errors into ApiError
    composables/useNotes.js  notes list state + create/update/delete
    components/
      NoteCard.vue           one note in the grid
      NoteEditor.vue         create/edit form
      DeleteDialog.vue       delete confirmation
      BaseModal.vue          shared dialog: Esc to close, focus handling, scroll lock
    time.js                  "5 minutes ago" formatting
```

Routes only deal with HTTP and validation, and all SQL is in `db.js`. Switching to MySQL later would only mean changing that one file.

## Development Process

I used Claude (Claude Code) while building this. A few examples of how:

> **TODO before submitting:** rewrite these in your own words and add what *you* checked or changed. The brief asks for your reasoning, not the AI's.

### 1. Planning the stack

- **Prompt:** I pasted the task brief and asked it to explain the task before writing any code, then asked which stack it would pick.
- **Output:** A breakdown of the requirements and a recommendation for Express + SQLite over Spring Boot + MySQL, since the brief says JavaScript is preferred for the backend and it has fewer moving parts to deploy.
- **What I did:** _TODO: why you agreed (or not), e.g. comfort with JS, time limit, deployment._

### 2. Building the API

- **Prompt:** Asked for an Express REST API with SQLite for notes (title + content) with full CRUD.
- **Output:** The routes, validation and database layer. It suggested Node's built-in `node:sqlite` instead of `better-sqlite3`, so nothing needs compiling on install or in Docker.
- **What I did:** _TODO: e.g. checked every endpoint with curl, including bad input (empty title, broken JSON, ids like `abc`), and confirmed the status codes._

### 3. A bug the tests caught

- **Prompt:** Asked for automated tests to replace the manual curl checks.
- **Output:** A `node:test` suite. One test failed: when a note was created and another was edited in the same millisecond, both got the same `updated_at`, so "most recently updated first" put them in the wrong order.
- **What I did:** Timestamps are now generated in JavaScript and always move forward by at least 1ms. _TODO: whether you'd have caught this without tests, what you learned._

## License

MIT
