import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

// Use a throwaway in-memory database. Must be set before app.js (and db.js) load,
// so the app is imported dynamically below instead of with a top-level import.
process.env.DB_PATH = ':memory:';
const { default: app } = await import('../src/app.js');

let server;
let base;

before(async () => {
  server = app.listen(0); // port 0 = any free port
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://localhost:${server.address().port}/api`;
});

after(() => server.close());

// Small helper: send JSON, get back { status, body }.
const api = async (path, { method = 'GET', body } = {}) => {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
};

test('full CRUD flow', async () => {
  const created = await api('/notes', { method: 'POST', body: { title: '  Groceries ', content: 'Milk' } });
  assert.equal(created.status, 201);
  assert.equal(created.body.title, 'Groceries', 'title is trimmed');
  assert.equal(created.body.content, 'Milk');
  const { id } = created.body;

  const list = await api('/notes');
  assert.equal(list.status, 200);
  assert.ok(list.body.some((n) => n.id === id));

  const one = await api(`/notes/${id}`);
  assert.equal(one.status, 200);
  assert.equal(one.body.title, 'Groceries');

  const updated = await api(`/notes/${id}`, { method: 'PUT', body: { title: 'Groceries v2', content: 'Milk, eggs' } });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.title, 'Groceries v2');
  assert.equal(updated.body.created_at, created.body.created_at, 'created_at never changes');
  assert.ok(updated.body.updated_at >= created.body.updated_at);

  const removed = await api(`/notes/${id}`, { method: 'DELETE' });
  assert.equal(removed.status, 204);

  const gone = await api(`/notes/${id}`);
  assert.equal(gone.status, 404);
});

test('content is optional and defaults to empty', async () => {
  const { status, body } = await api('/notes', { method: 'POST', body: { title: 'Title only' } });
  assert.equal(status, 201);
  assert.equal(body.content, '');
});

test('list is ordered by most recently updated', async () => {
  const a = (await api('/notes', { method: 'POST', body: { title: 'A' } })).body;
  const b = (await api('/notes', { method: 'POST', body: { title: 'B' } })).body;
  await api(`/notes/${a.id}`, { method: 'PUT', body: { title: 'A edited' } });

  const ids = (await api('/notes')).body.map((n) => n.id);
  assert.ok(ids.indexOf(a.id) < ids.indexOf(b.id), 'edited note moves to the top');
});

test('rejects missing, blank or too-long titles', async () => {
  for (const body of [{}, { title: '' }, { title: '   ' }, { title: 42 }, { title: 'x'.repeat(201) }]) {
    const res = await api('/notes', { method: 'POST', body });
    assert.equal(res.status, 400, JSON.stringify(body));
    assert.ok(res.body.fields.title);
  }
});

test('rejects non-text content', async () => {
  const res = await api('/notes', { method: 'POST', body: { title: 'ok', content: { a: 1 } } });
  assert.equal(res.status, 400);
  assert.ok(res.body.fields.content);
});

test('update validates too', async () => {
  const { id } = (await api('/notes', { method: 'POST', body: { title: 'keep me' } })).body;
  const res = await api(`/notes/${id}`, { method: 'PUT', body: { title: '' } });
  assert.equal(res.status, 400);
  assert.equal((await api(`/notes/${id}`)).body.title, 'keep me', 'note unchanged after failed update');
});

test('malformed JSON returns 400, not a crash', async () => {
  const res = await api('/notes', { method: 'POST', body: '{oops' });
  assert.equal(res.status, 400);
  assert.match(res.body.error, /JSON/);
});

test('missing or invalid ids return 404', async () => {
  for (const path of ['/notes/999999', '/notes/abc', '/notes/0', '/notes/-1', '/notes/1.5']) {
    assert.equal((await api(path)).status, 404, `GET ${path}`);
  }
  assert.equal((await api('/notes/999999', { method: 'PUT', body: { title: 'x' } })).status, 404);
  assert.equal((await api('/notes/999999', { method: 'DELETE' })).status, 404);
});

test('unknown API routes return JSON 404', async () => {
  const res = await api('/nope');
  assert.equal(res.status, 404);
  assert.equal(res.body.error, 'Not found.');
});
