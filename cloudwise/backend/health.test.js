import test from 'node:test';
import assert from 'node:assert/strict';
import { app } from './server.js';

test('GET /health returns 200 and expected body', async () => {
  const server = app.listen(0);
  const { port } = server.address();
  const res = await fetch(`http://127.0.0.1:${port}/health`);
  const body = await res.json();
  server.close();
  assert.equal(res.status, 200);
  assert.deepEqual(body, { status: 'ok', application: 'CloudWise', version: '1.0.0' });
});
