import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { store } from './config/store';
import { optionalAuth } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';
import { healthRouter } from './routes/health';
import { authRouter } from './routes/auth';
import { presetsRouter } from './routes/presets';
import { batchRouter } from './routes/batch';
import { pdfRouter } from './routes/pdf';
import { jobsRouter } from './routes/jobs';
import { webhooksRouter } from './routes/webhooks';
import { n8nRouter } from './routes/n8n';

let initializedPromise: Promise<void> | null = null;

function ensureStoreInitialized(): Promise<void> {
  if (!initializedPromise) {
    initializedPromise = store.init();
  }
  return initializedPromise;
}

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json({ limit: '12mb' }));
  app.use(express.urlencoded({ extended: true, limit: '12mb' }));

  app.use(async (_req, _res, next) => {
    try {
      await ensureStoreInitialized();
      next();
    } catch (err) {
      next(err);
    }
  });

  app.use(optionalAuth);

  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/presets', presetsRouter);
  app.use('/api/batch', batchRouter);
  app.use('/api/pdf', pdfRouter);
  app.use('/api/jobs', jobsRouter);
  app.use('/api/webhooks', webhooksRouter);
  app.use('/api/n8n', n8nRouter);

  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint không tồn tại.' });
  });

  app.use(errorHandler);

  return app;
}

export const app = createApp();
export default app;
