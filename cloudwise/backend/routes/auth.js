import { Router } from 'express';
import {
  COOKIE_NAME,
  isEvaluatorDemoLoginEnabled,
  isProduction
} from '../config/env.js';
import {
  findEvaluatorUser,
  findUserByEmail,
  getUserCountByRole,
  toPublicUser,
  verifyPassword
} from '../config/users.js';
import { authenticate, requireRole, signAuthToken } from '../middleware/auth.js';

const router = Router();

const MAX_ATTEMPTS = 30;
const WINDOW_MS = 15 * 60 * 1000;
const attemptsByIp = new Map();

const rateLimitLogin = (req, res, next) => {
  if (process.env.NODE_ENV === 'test') return next();
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = attemptsByIp.get(ip);

  if (!entry || now > entry.resetAt) {
    attemptsByIp.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return next();
  }

  entry.count += 1;
  if (entry.count > MAX_ATTEMPTS) {
    return res.status(429).json({
      error: 'Too many login attempts. Please wait a few minutes and try again.'
    });
  }
  return next();
};

const getCookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: isProduction(),
  path: '/',
  maxAge: 8 * 60 * 60 * 1000
});

const issueSession = (res, user) => {
  const { token, expiresIn } = signAuthToken(user);
  res.cookie(COOKIE_NAME, token, getCookieOptions());
  return res.status(200).json({
    token,
    expiresIn,
    user: toPublicUser(user)
  });
};

// Public status endpoint so the login page knows whether demo evaluator access is available.
router.get('/api/auth/evaluator-status', (_req, res) => {
  const evaluator = findEvaluatorUser();
  const enabled = isEvaluatorDemoLoginEnabled() && Boolean(evaluator);
  res.status(200).json({
    enabled,
    email: evaluator ? evaluator.email : null,
    role: 'evaluator'
  });
});

// Standard email + password login (works for evaluator, user, and admin accounts).
router.post('/api/auth/login', rateLimitLogin, async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    return res.status(400).json({ error: 'Please enter both email and password.' });
  }

  const user = findUserByEmail(email);
  const valid = await verifyPassword(password, user);

  if (!valid) {
    return res.status(401).json({
      error: 'Invalid email or password. Please check your credentials and try again.'
    });
  }

  try {
    return issueSession(res, user);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
});

// Dedicated one-click Test Evaluator login endpoint (never exposes evaluator password to frontend).
router.post('/api/auth/evaluator-login', rateLimitLogin, (_req, res) => {
  if (!isEvaluatorDemoLoginEnabled()) {
    return res.status(403).json({
      error: 'Demo evaluator login is currently disabled on this server.'
    });
  }

  const evaluator = findEvaluatorUser();
  if (!evaluator) {
    return res.status(503).json({
      error:
        'Evaluator demo account is not configured on the server. Set EVALUATOR_PASSWORD or EVALUATOR_PASSWORD_HASH.'
    });
  }

  try {
    return issueSession(res, evaluator);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
});

// Verify current session and return authenticated user metadata.
router.get('/api/auth/me', authenticate, (req, res) => {
  res.status(200).json({ user: req.user });
});

// Clear session cookie on logout.
router.post('/api/auth/logout', (_req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProduction(),
    path: '/'
  });
  res.status(200).json({ message: 'Logged out successfully.' });
});

// Accessible to evaluator, standard users, and admins.
router.get('/api/demo/summary', authenticate, requireRole('evaluator', 'user', 'admin'), (req, res) => {
  res.status(200).json({
    application: 'CloudWise',
    user: req.user,
    permissions: {
      canExploreFeatures: true,
      canAccessAdminControls: req.user.role === 'admin'
    },
    features: [
      'Dashboard',
      'Service Model Advisor',
      'Deployment Model Advisor',
      'Cloud Cost Calculator',
      'Auto-Scaling Simulator',
      'Cloud Computing Concepts',
      'About Project'
    ]
  });
});

// Restricted strictly to administrators (evaluators receive 403 Forbidden).
router.get('/api/admin/overview', authenticate, requireRole('admin'), (req, res) => {
  res.status(200).json({
    message: 'Administrator controls active.',
    admin: req.user.email,
    environment: isProduction() ? 'production' : 'development',
    evaluatorDemoLoginEnabled: isEvaluatorDemoLoginEnabled(),
    configuredAccountsByRole: getUserCountByRole(),
    timestamp: new Date().toISOString()
  });
});

export default router;
