import test from 'node:test';
import assert from 'node:assert/strict';
import { app } from './server.js';

test('GET /api/health returns 200 and expected body', async () => {
  const server = app.listen(0);
  try {
    const { port } = server.address();
    const res = await fetch(`http://127.0.0.1:${port}/api/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.deepEqual(body, { status: 'ok', application: 'CloudWise', version: '1.0.0' });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
