import express from 'express';
import notesRouter from './routes/notes.js';

const app = express();

app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/notes', notesRouter);

// Unknown API routes get JSON, not Express's default HTML page.
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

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
