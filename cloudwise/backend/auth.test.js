import test from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';

// Configure isolated test environment before importing app
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'unit-test-secret-for-cloudwise-auth-tests-only-123456';
process.env.EVALUATOR_EMAIL = 'evaluator@cloudwise.demo';
process.env.EVALUATOR_PASSWORD = 'TestEvaluator#2026';
process.env.EVALUATOR_DEMO_LOGIN_ENABLED = 'true';
process.env.ADMIN_EMAIL = 'admin@cloudwise.demo';
process.env.ADMIN_PASSWORD_HASH = bcrypt.hashSync('TestAdmin#2026', 10);

const { app } = await import('./server.js');

async function withServer(fn) {
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('GET /api/auth/evaluator-status reports enabled demo evaluator without exposing password', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/auth/evaluator-status`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.deepEqual(body, {
      enabled: true,
      email: 'evaluator@cloudwise.demo',
      role: 'evaluator'
    });
  });
});

test('POST /api/auth/login authenticates evaluator with valid credentials and assigns evaluator role', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'EVALUATOR@cloudwise.demo',
        password: process.env.EVALUATOR_PASSWORD
      })
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(typeof body.token, 'string');
    assert.equal(body.user.email, 'evaluator@cloudwise.demo');
    assert.equal(body.user.role, 'evaluator');
    assert.equal(body.user.passwordHash, undefined);
    assert.ok(res.headers.get('set-cookie')?.includes('cloudwise_token='));

    // Verify /api/auth/me works with Bearer token
    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${body.token}` }
    });
    const meBody = await meRes.json();
    assert.equal(meRes.status, 200);
    assert.equal(meBody.user.role, 'evaluator');
  });
});

test('POST /api/auth/login rejects invalid credentials and missing fields', async () => {
  await withServer(async (baseUrl) => {
    const badRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'evaluator@cloudwise.demo',
        password: 'wrong-password'
      })
    });
    const badBody = await badRes.json();
    assert.equal(badRes.status, 401);
    assert.match(badBody.error, /invalid email or password/i);

    const missingRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'evaluator@cloudwise.demo' })
    });
    assert.equal(missingRes.status, 400);
  });
});

test('POST /api/auth/evaluator-login issues valid JWT and enforces RBAC on demo vs admin endpoints', async () => {
  await withServer(async (baseUrl) => {
    const loginRes = await fetch(`${baseUrl}/api/auth/evaluator-login`, { method: 'POST' });
    const loginBody = await loginRes.json();
    assert.equal(loginRes.status, 200);
    assert.equal(loginBody.user.role, 'evaluator');

    // Evaluator CAN access demo features summary
    const demoRes = await fetch(`${baseUrl}/api/demo/summary`, {
      headers: { Authorization: `Bearer ${loginBody.token}` }
    });
    const demoBody = await demoRes.json();
    assert.equal(demoRes.status, 200);
    assert.equal(demoBody.permissions.canExploreFeatures, true);
    assert.equal(demoBody.permissions.canAccessAdminControls, false);

    // Evaluator CANNOT access admin controls
    const adminRes = await fetch(`${baseUrl}/api/admin/overview`, {
      headers: { Authorization: `Bearer ${loginBody.token}` }
    });
    assert.equal(adminRes.status, 403);
  });
});

test('Admin account can authenticate via bcrypt hash and access /api/admin/overview', async () => {
  await withServer(async (baseUrl) => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@cloudwise.demo',
        password: 'TestAdmin#2026'
      })
    });
    const loginBody = await loginRes.json();
    assert.equal(loginRes.status, 200);
    assert.equal(loginBody.user.role, 'admin');

    const adminRes = await fetch(`${baseUrl}/api/admin/overview`, {
      headers: { Authorization: `Bearer ${loginBody.token}` }
    });
    const adminBody = await adminRes.json();
    assert.equal(adminRes.status, 200);
    assert.equal(adminBody.admin, 'admin@cloudwise.demo');
  });
});

test('Protected routes reject missing/invalid JWT and logout clears auth cookie', async () => {
  await withServer(async (baseUrl) => {
    const unauthRes = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(unauthRes.status, 401);

    const forgedRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: 'Bearer not.a.valid.jwt' }
    });
    assert.equal(forgedRes.status, 401);

    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, { method: 'POST' });
    const logoutBody = await logoutRes.json();
    assert.equal(logoutRes.status, 200);
    assert.match(logoutBody.message, /logged out/i);
    assert.ok(logoutRes.headers.get('set-cookie')?.includes('cloudwise_token=;'));
  });
});

test('POST /api/auth/evaluator-login returns 403 when demo login is disabled', async () => {
  const prev = process.env.EVALUATOR_DEMO_LOGIN_ENABLED;
  process.env.EVALUATOR_DEMO_LOGIN_ENABLED = 'false';
  try {
    await withServer(async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/auth/evaluator-login`, { method: 'POST' });
      assert.equal(res.status, 403);
    });
  } finally {
    process.env.EVALUATOR_DEMO_LOGIN_ENABLED = prev;
  }
});
