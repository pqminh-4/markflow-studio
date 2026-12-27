import { Router } from 'express';
import { brandTokens } from '../config/brandTokens';
import { store } from '../config/store';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'MarkFlow Studio API',
    version: '1.2.0',
    brand: brandTokens.brand,
    brandKitVersion: brandTokens.version,
    course: 'CMP186 - HUTECH Nhom 7',
    storage: store.getStorageMode(),
    timestamp: new Date().toISOString(),
  });
});

healthRouter.get('/stats', async (_req, res) => {
  const stats = await store.getDashboardStats();
  res.json(stats);
});
