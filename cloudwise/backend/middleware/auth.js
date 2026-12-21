import jwt from 'jsonwebtoken';
import { COOKIE_NAME, getJwtExpiresIn, getJwtSecret } from '../config/env.js';

const parseCookies = (cookieHeader = '') => {
  const cookies = {};
  for (const pair of cookieHeader.split(';')) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const value = pair.slice(idx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(value);
    } catch {
      cookies[key] = value;
    }
  }
  return cookies;
};

export const extractToken = (req) => {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[COOKIE_NAME] || null;
};

export const signAuthToken = (user) => {
  const secret = getJwtSecret();
  const expiresIn = getJwtExpiresIn();
  const payload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    isDemo: Boolean(user.isDemo)
  };
  const token = jwt.sign(payload, secret, { algorithm: 'HS256', expiresIn });
  return { token, expiresIn };
};

export const authenticate = (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }

  let secret;
  try {
    secret = getJwtSecret();
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }

  try {
    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
    req.user = {
      id: decoded.sub,
      email: decoded.email,
      name: decoded.name,
      role: decoded.role,
      isDemo: Boolean(decoded.isDemo)
    };
    return next();
  } catch (err) {
    const message =
      err.name === 'TokenExpiredError'
        ? 'Your session has expired. Please sign in again.'
        : 'Invalid authentication token. Please sign in again.';
    return res.status(401).json({ error: message });
  }
};

export const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      error: 'Access denied. You do not have permission to access administrative controls.'
    });
  }
  return next();
};
