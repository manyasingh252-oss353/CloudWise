import { Router } from 'express';
const router = Router();
router.get('/api/health', (_req, res) => res.status(200).json({ status: 'ok', application: 'CloudWise', version: '1.0.0' }));
export default router;
