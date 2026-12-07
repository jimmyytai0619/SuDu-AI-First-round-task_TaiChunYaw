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

I built this with **Claude Code** (Claude Opus 5.5) as a pair programmer. I made the calls on stack, build order and scope, asked for explanations, and ran and checked the result myself. Claude wrote most of the first drafts of the code.

For each step below:
- **My prompt** is exactly what I typed, typos included.
- **Better prompt** is how I'd write it now. My early prompts were short and relied on the AI to fill in the gaps, and being specific up front would have saved a few back-and-forth turns.
- **What the AI did** and **what I did** are kept separate.

### 1. Understanding the task

- **My prompt:** pasted the brief, then: *"this is the interview test, explain it first dont do"*
- **Better prompt:** *"Here is a take-home brief. Before writing any code, summarize the requirements, point out anything contradictory or easy to miss, and suggest a stack and build order. Don't create any files yet."*
- **What the AI did:** Broke the brief down into required features, what's being graded, and the API shape. It flagged that the brief contradicts itself: one part prefers Express + SQLite for simplicity, another prefers Spring Boot + MySQL because that's the team's stack. It also listed gotchas: SQLite data is wiped on serverless hosts, CORS issues when frontend and backend are hosted separately, and the delete confirmation being easy to forget.
- **What I did:** Read through the plan before letting anything get built, so I understood the scope first.

### 2. Choosing the stack

- **My prompt:** *"so which way do you preferred"*
- **Better prompt:** *"Recommend one stack for an intern take-home with a 4-day deadline. Compare Express + SQLite with Spring Boot + MySQL against what the brief grades (working CRUD, JavaScript fundamentals, a live URL), and tell me when you'd pick the other one."*
- **What the AI did:** Recommended Vue 3 + Express + SQLite with a clean UI plus some polish, served from one URL. It said Spring Boot is only worth it if I already know it well.
- **What I did:** Went with Express + SQLite, so the whole project is JavaScript and I can explain every part of it.

### 3. Build order and the API

- **My prompt:** *"okay and now if start building, whats the first step? build the front end first?"*, then *"yes"*
- **Better prompt:** *"Build the backend first: an Express REST API for notes (title, content) on SQLite with GET/POST/PUT/DELETE, input validation, proper status codes and JSON error messages. Then prove every endpoint works with curl, including bad input."*
- **What the AI did:** Explained why the backend comes first: the UI depends on it, and it's quick to verify on its own. Then it built the API. It used Node's built-in `node:sqlite` instead of `better-sqlite3`, so nothing has to compile on install or in Docker. It ran 15 curl checks, normal cases plus bad input.
- **What I did:** Asked about the order instead of assuming frontend first, and learned why it matters.

### 4. Finishing the backend (a bug the tests caught)

- **My prompt:** *"Commit and finish the backend first and explain"*
- **Better prompt:** *"Before moving on, add automated tests for every endpoint and the error cases, run them, fix anything that fails, commit, then walk me through how one request flows through the code."*
- **What the AI did:** Wrote a `node:test` suite. One test failed: when one note was created and another edited in the same millisecond, they got the same `updated_at`, so "most recently updated first" came out wrong. It fixed this by generating timestamps in JavaScript that always move forward by at least 1ms. It also made Express serve the built frontend, so production is one URL with no CORS.
- **What I did:** Ran `npm test` myself. At first it failed with "no such file or directory" because my terminal was in my home folder, not the project. That taught me that `npm` looks for `package.json` in whatever folder you're currently in. All 9 tests passed once I ran it from `server/`.

### 5. Readable code and this README

- **My prompt:** *"... and also create a readme.md when in github, and now whats the next step? fronend?"*
- **Better prompt:** *"Clean up the code: remove comments that only repeat what the code says, keep the ones that explain a decision. Then write a README for GitHub with setup steps, an API table and the project structure."*
- **What the AI did:** Cut most comments, replaced a few clever one-liners with plain `if` statements, and wrote this README.
- **What I did:** Asked for this so the code is easy to read and I can explain every line of it in an interview.

### 6. The Vue frontend (a bug found in browser testing)

- **My prompt:** *"Commit and start frontend"*
- **Better prompt:** *"Build the Vue 3 frontend with Vite and Tailwind: a card grid, a create/edit form in a dialog, a delete confirmation, search, loading/empty/error states, and a layout that works at phone width. Use async/await for API calls. Test every flow in a real browser, including what happens when the server is unreachable."*
- **What the AI did:** Built the app and tested every flow in a browser. Testing found a real bug: when the server was unreachable, the form stayed open but showed no error. The code checked `err.fields ? '' : err.message`, and `fields` defaulted to `{}`. An empty object is truthy in JavaScript, so the message was always hidden. The fix checks `Object.keys(err.fields).length` instead.
- **What I did:** Reviewed the result and committed it.

### 7. Publishing

- **My prompt:** *"push to github first and the readme.md change it, just put it what i just did, and briefly what you just did, and what i just prompt you to do and enhance the prompt in the readme.md"*
- **Better prompt:** *"Create a public GitHub repo and push. Then rewrite the README's Development Process section: for each step, list my exact prompt, a clearer version of it, what the AI did and what I did."*
- **What the AI did:** Created this repo, pushed, and wrote this section.
- **What I did:** Picked the repo name and made it public so the reviewers can open it.

### What I took away

- Vague prompts work, but they make the AI guess. The "better prompt" versions spell out scope, constraints and how to verify, and they would have saved turns.
- Asking the AI to *test* its own work caught two real bugs, the timestamp ordering and the hidden error message, that reading the code alone would likely have missed.
- Asking "explain it first" before building meant I understood the plan, not just the result.

## License

MIT
