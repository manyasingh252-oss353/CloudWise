import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Load backend/.env if present, then cloudwise/.env if present (never overriding real env vars).
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

let ephemeralDevSecret = null;
let warnedEphemeralSecret = false;

export const isProduction = () =>
  process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';

export const getJwtSecret = () => {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured) return configured;

  if (isProduction()) {
    const err = new Error('Server misconfiguration: JWT_SECRET environment variable is required.');
    err.status = 500;
    err.code = 'MISSING_JWT_SECRET';
    throw err;
  }

  if (!ephemeralDevSecret) {
    ephemeralDevSecret = crypto.randomBytes(32).toString('hex');
  }
  if (!warnedEphemeralSecret && process.env.NODE_ENV !== 'test') {
    warnedEphemeralSecret = true;
    console.warn(
      '[CloudWise Auth] JWT_SECRET is not set. Using a temporary secret for local development only.'
    );
  }
  return ephemeralDevSecret;
};

export const getJwtExpiresIn = () => process.env.JWT_EXPIRES_IN?.trim() || '8h';

export const isEvaluatorDemoLoginEnabled = () =>
  (process.env.EVALUATOR_DEMO_LOGIN_ENABLED?.trim().toLowerCase() ?? 'true') !== 'false';

export const getAllowedOrigins = () => {
  const origins = new Set();
  const configured = process.env.CORS_ORIGINS || '';
  for (const item of configured.split(',')) {
    const origin = item.trim().replace(/\/+$/, '');
    if (origin) origins.add(origin);
  }

  if (!isProduction()) {
    origins.add('http://localhost:5173');
    origins.add('http://127.0.0.1:5173');
  }

  if (process.env.VERCEL_URL) {
    origins.add(`https://${process.env.VERCEL_URL.trim()}`);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    origins.add(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`);
  }

  return origins;
};

export const COOKIE_NAME = 'cloudwise_token';
