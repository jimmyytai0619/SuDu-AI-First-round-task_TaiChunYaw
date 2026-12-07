# Notes

A small note-taking app: create, view, edit and delete notes that have a title and some content.

**Live demo:** https://notes-app-al2i.onrender.com

> Hosted on Render's free tier: the first visit after a quiet period can take 30–60 seconds while it wakes up, and notes reset when the server restarts (no persistent disk on the free plan). Locally and with Docker, notes are saved permanently.

- **Frontend:** Vue 3 (Composition API) + Vite + Tailwind CSS
- **Backend:** Node.js + Express 5, REST API
- **Database:** SQLite (Node's built-in `node:sqlite`, no native packages to compile)

## Development Process

I built this with **Claude Code** (Claude Opus 5.5) as a pair programmer. I made the calls on stack, build order and scope, asked for explanations, and ran and checked the result myself. Claude wrote most of the first drafts of the code.

Each step below keeps **what the AI did** separate from **what I did**. Where a step shows **my prompt**, it's tidied up from what I actually typed (my originals were short chat messages) but keeps the same request.

### 1. Understanding the task

- **My prompt:** *(with the brief attached)* "I've been given this take-home brief as part of an interview process. Before we write any code, please walk me through it: summarise the core requirements, highlight what the reviewers are likely to evaluate, and flag anything ambiguous or easy to overlook."
- **What the AI did:** Broke the brief down into required features, what's being graded, and the API shape. It flagged that the brief contradicts itself: one part prefers Express + SQLite for simplicity, another prefers Spring Boot + MySQL because that's the team's stack. It also listed gotchas: SQLite data is wiped on serverless hosts, CORS issues when frontend and backend are hosted separately, and the delete confirmation being easy to forget.
- **What I did:** Read through the plan before letting anything get built, so I understood the scope first.

### 2. Choosing the stack


- **What the AI did:** Recommended Vue 3 + Express + SQLite with a clean UI plus some polish, served from one URL. It said Spring Boot is only worth it if I already know it well.
- **What I did:** Went with Express + SQLite, so the whole project is JavaScript and I can explain every part of it.

### 3. Build order and the API

- **What the AI did:** Explained why the backend comes first: the UI depends on it, and it's quick to verify on its own. Then it built the API. It used Node's built-in `node:sqlite` instead of `better-sqlite3`, so nothing has to compile on install or in Docker. It ran 15 curl checks, normal cases plus bad input.
- **What I did:** Asked about the order instead of assuming frontend first, and learned why it matters.

### 4. Finishing the backend (a bug the tests caught)

- **My prompt:** "Please commit the current progress, then complete the backend before we move on to the frontend. Once it's done, explain how the pieces fit together so I can walk through the design confidently."
- **What the AI did:** Wrote a `node:test` suite. One test failed: when one note was created and another edited in the same millisecond, they got the same `updated_at`, so "most recently updated first" came out wrong. It fixed this by generating timestamps in JavaScript that always move forward by at least 1ms. It also made Express serve the built frontend, so production is one URL with no CORS.
- **What I did:** Ran `npm test` myself. At first it failed with "no such file or directory" because my terminal was in my home folder, not the project. That taught me that `npm` looks for `package.json` in whatever folder you're currently in. All 9 tests passed once I ran it from `server/`.

### 5. Readable code and this README

- **What the AI did:** Cut most comments, replaced a few clever one-liners with plain `if` statements, and wrote this README.
- **What I did:** Asked for this so the code is easy to read and I can explain every line of it in an interview.

### 6. The Vue frontend (a bug found in browser testing)

- **My prompt:** "Please commit the latest changes, then begin the frontend using the stack we agreed on: Vue 3 with Vite and Tailwind CSS, connected to the notes API."
- **What the AI did:** Built the app and tested every flow in a browser. Testing found a real bug: when the server was unreachable, the form stayed open but showed no error. The code checked `err.fields ? '' : err.message`, and `fields` defaulted to `{}`. An empty object is truthy in JavaScript, so the message was always hidden. The fix checks `Object.keys(err.fields).length` instead.
- **What I did:** Reviewed the result and committed it.

### 7. Publishing

- **What the AI did:** Created this repo, pushed, and wrote this section.
- **What I did:** Picked the repo name and made it public so the reviewers can open it.

### 8. Docker

- **What the AI did:** Wrote a two-stage Dockerfile: the first stage builds the Vue app, the second runs Express serving both the API and the built frontend. Added a `docker-compose.yml` with a named volume for the SQLite file. Then it built the image and checked that the page loads, the API works, notes survive `docker compose down` / `up`, the container runs as a non-root user, and the health check reports `healthy`.
- **What I did:** Asked for Docker as the bonus step and had it proven to work before committing.
