import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'node:url';
import health from './routes/health.js';

export const app = express();
app.use(cors());
app.use(express.json());
app.use(health);
app.get('/', (_req, res) => res.json({ message: 'CloudWise API. Try GET /api/health' }));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`CloudWise backend listening on ${port}`));
}
