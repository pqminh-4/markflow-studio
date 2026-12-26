import { Router } from 'express';
import { store } from '../config/store';
import { dispatchN8nWebhook } from '../services/n8nWebhookService';

export const webhooksRouter = Router();

webhooksRouter.get('/config', async (_req, res) => {
  const config = await store.getWebhookConfig();
  res.json({ config });
});

webhooksRouter.put('/config', async (req, res) => {
  const updated = await store.updateWebhookConfig({
    name: req.body.name,
    targetUrl: req.body.targetUrl,
    secret: req.body.secret,
    enabled: req.body.enabled,
    events: req.body.events,
  });
  res.json({ config: updated });
});

webhooksRouter.get('/logs', async (_req, res) => {
  const logs = await store.listWebhookLogs();
  res.json({ logs });
});

webhooksRouter.post('/test', async (req, res) => {
  const overrideUrl = req.body.targetUrl as string | undefined;
  const log = await dispatchN8nWebhook(
    'webhook.test',
    {
      message: 'Test ping từ MarkFlow Studio Automation Hub (Nhóm 7 - HUTECH)',
      sampleJobId: 'job_test_n8n_ping',
      totalFiles: 5,
      savedPercent: 68.4,
      presetName: 'HUTECH Facebook Post (1200×630)',
    },
    overrideUrl
  );
  res.json({ log });
});
