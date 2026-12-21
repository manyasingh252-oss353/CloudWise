import './config/env.js';
import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'node:url';
import { getAllowedOrigins } from './config/env.js';
import health from './routes/health.js';
import auth from './routes/auth.js';

export const app = express();

const allowedOrigins = getAllowedOrigins();
app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin requests, server-to-server calls, and explicitly allowed origins.
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true
  })
);

app.use(express.json({ limit: '10kb' }));
app.use(health);
app.use(auth);
app.get('/', (_req, res) => res.json({ message: 'CloudWise API. Try GET /api/health' }));

app.use((err, _req, res, next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }
  return next(err);
});

app.use((err, _req, res, _next) => {
  console.error('[CloudWise API Error]', err?.message || err);
  return res.status(err?.status || 500).json({ error: 'An unexpected server error occurred.' });
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`CloudWise backend listening on ${port}`));
}

export default app;
