import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/server.js';
import { once } from 'node:events';

async function runServer(app, exercise) {
  const server = app.listen(0, '127.0.0.1');
  try {
    await once(server, 'listening');
    const origin = 'http://127.0.0.1:' + server.address().port;
    await exercise(origin + '/api');
  } finally {
    if (server.listening) {
      await new Promise((resolve, reject) => {
        server.close(error => error ? reject(error) : resolve());
        server.closeAllConnections();
      });
    }
  }
}

function request(base, path, method = 'GET', body, token) {
  return fetch(base + path, {
    method, signal: AbortSignal.timeout(5000),
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function checkCrud(base) {
  const title = 'Test Autograder Task';
  assert.equal((await request(base, '/tasks', 'POST', { title: '  ' })).status, 400);
  const create = await request(base, '/tasks', 'POST', { title });
  assert.equal(create.status, 201, 'POST should return HTTP 201');
  const { id } = await create.json();
  assert.ok(id, 'POST should return a task ID');

  const get = await request(base, '/tasks');
  assert.equal(get.status, 200);
  const tasks = await get.json();
  assert.ok(Array.isArray(tasks), 'GET should return an array');
  assert.ok(tasks.some(task => task.id === id && task.title === title), 'Created task should appear in GET response');

  assert.equal((await request(base, '/tasks/' + id, 'PATCH', { status: 'unknown' })).status, 400);
  const update = await request(base, '/tasks/' + id, 'PATCH', { status: 'done' });
  assert.equal(update.status, 200);
  assert.equal((await update.json()).status, 'done');
  const titleOnly = await request(base, '/tasks/' + id, 'PATCH', { title: '  Revised title  ' });
  assert.equal(titleOnly.status, 200);
  assert.deepEqual(await titleOnly.json(), { id, title: 'Revised title', status: 'done' });

  const combined = await request(base, '/tasks/' + id, 'PATCH', { title: 'Updated task', status: 'todo' });
  assert.equal(combined.status, 200);
  const expected = { id, title: 'Updated task', status: 'todo' };
  assert.deepEqual(await combined.json(), expected);

  for (const invalid of [{}, { title: ' ', status: 'done' }, { title: 'Do not save', status: 'unknown' }]) {
    assert.equal((await request(base, '/tasks/' + id, 'PATCH', invalid)).status, 400);
  }
  assert.deepEqual((await (await request(base, '/tasks')).json()).find(task => task.id === id), expected);

  const removed = await request(base, '/tasks/' + id, 'DELETE');
  assert.equal(removed.status, 204);
  assert.equal(await removed.text(), '');
  assert.equal((await request(base, '/tasks/' + id, 'PATCH', { status: 'done' })).status, 404);
  assert.equal((await request(base, '/tasks/' + id, 'DELETE')).status, 404);
}

test('POST, GET, PATCH and DELETE /api/tasks work on an isolated server', { timeout: 20000 }, () => runServer(app, checkCrud));
