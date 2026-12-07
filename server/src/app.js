import express from 'express';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import notesRouter from './routes/notes.js';

const here = dirname(fileURLToPath(import.meta.url));
// The built Vue app (client/dist). In development Vite serves it instead.
const clientDist = process.env.CLIENT_DIST ?? resolve(here, '../../client/dist');

const app = express();

app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/notes', notesRouter);

// Unknown API routes get JSON, not Express's default HTML page.
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

// Serve the frontend from the same origin, so no CORS setup is needed.
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  // Any other GET returns index.html so a page refresh never 404s.
  app.get('/{*splat}', (req, res) => res.sendFile(resolve(clientDist, 'index.html')));
}

// Express 5 forwards errors from handlers here, including async ones.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body is too large.' });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong.' });
});

export default app;
