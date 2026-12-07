import { Router } from 'express';
import { notesRepo } from '../db.js';

const TITLE_MAX = 200;
const CONTENT_MAX = 50_000;

const router = Router();

function validateNote(body = {}) {
  const { title, content = '' } = body;
  const errors = {};

  if (typeof title !== 'string' || !title.trim()) {
    errors.title = 'Title is required.';
  } else if (title.trim().length > TITLE_MAX) {
    errors.title = `Title must be at most ${TITLE_MAX} characters.`;
  }

  if (typeof content !== 'string') {
    errors.content = 'Content must be text.';
  } else if (content.length > CONTENT_MAX) {
    errors.content = `Content must be at most ${CONTENT_MAX} characters.`;
  }

  if (Object.keys(errors).length) return { errors };
  return { value: { title: title.trim(), content } };
}

function parseId(raw) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const notFound = (res) => res.status(404).json({ error: 'Note not found.' });
const badRequest = (res, fields) => res.status(400).json({ error: 'Validation failed.', fields });

router.get('/', (req, res) => {
  res.json(notesRepo.list());
});

router.get('/:id', (req, res) => {
  const id = parseId(req.params.id);
  const note = id && notesRepo.get(id);
  if (!note) return notFound(res);
  res.json(note);
});

router.post('/', (req, res) => {
  const { errors, value } = validateNote(req.body);
  if (errors) return badRequest(res, errors);
  res.status(201).json(notesRepo.create(value));
});

router.put('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return notFound(res);

  const { errors, value } = validateNote(req.body);
  if (errors) return badRequest(res, errors);

  const note = notesRepo.update(id, value);
  if (!note) return notFound(res);
  res.json(note);
});

router.delete('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id || !notesRepo.remove(id)) return notFound(res);
  res.status(204).end();
});

export default router;
