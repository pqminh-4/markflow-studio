import { Router } from 'express';
import { z } from 'zod';
import { store } from '../config/store';
import { requireAuth } from '../middleware/auth';
import { dispatchN8nWebhook } from '../services/n8nWebhookService';
import { validateWebhookUrl } from '../utils/urlSecurity';
import type { WebhookConfigPublic, WebhookConfigRecord } from '../types';

export const webhooksRouter = Router();

const ALLOWED_EVENTS = ['job.completed', 'pdf.completed', 'n8n.ingest'] as const;

function toPublicWebhookConfig(cfg: WebhookConfigRecord): WebhookConfigPublic {
  const hasSecret = Boolean(cfg.secret && cfg.secret.trim().length > 0);
  const secretHint = hasSecret
    ? `••••${cfg.secret.slice(-Math.min(4, cfg.secret.length))}`
    : '';
  return {
    id: cfg.id,
    name: cfg.name,
    targetUrl: cfg.targetUrl,
    secret: '',
    hasSecret,
    secretHint,
    enabled: cfg.enabled,
    events: cfg.events,
    updatedAt: cfg.updatedAt,
  };
}

const webhookUpdateSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  targetUrl: z.string().trim().max(500).optional(),
  secret: z.string().max(200).optional(),
  enabled: z.boolean().optional(),
  events: z
    .string()
    .max(200)
    .refine(
      (val) => {
        if (!val.trim()) return true;
        return val
          .split(',')
          .map((e) => e.trim())
          .filter(Boolean)
          .every((e) =>
            (ALLOWED_EVENTS as readonly string[]).includes(e)
          );
      },
      {
        message: `Chỉ hỗ trợ các sự kiện: ${ALLOWED_EVENTS.join(', ')}`,
      }
    )
    .optional(),
});

const webhookTestSchema = z.object({
  targetUrl: z.string().trim().max(500).optional(),
});

webhooksRouter.get('/config', async (_req, res) => {
  const config = await store.getWebhookConfig();
  res.json({ config: toPublicWebhookConfig(config) });
});

webhooksRouter.put('/config', requireAuth, async (req, res) => {
  const parsed = webhookUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Cấu hình Webhook không hợp lệ.',
      details: z.flattenError(parsed.error),
    });
    return;
  }

  if (parsed.data.targetUrl) {
    const urlCheck = await validateWebhookUrl(parsed.data.targetUrl);
    if (!urlCheck.valid) {
      res.status(400).json({ error: urlCheck.reason });
      return;
    }
  }

  const updated = await store.updateWebhookConfig(parsed.data);
  res.json({ config: toPublicWebhookConfig(updated) });
});

webhooksRouter.get('/logs', async (_req, res) => {
  const logs = await store.listWebhookLogs();
  res.json({ logs });
});

webhooksRouter.post('/test', requireAuth, async (req, res) => {
  const parsed = webhookTestSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: 'Tham số gửi thử Webhook không hợp lệ.' });
    return;
  }

  const existing = await store.getWebhookConfig();
  const targetUrl = (parsed.data.targetUrl || existing.targetUrl || '').trim();
  const urlCheck = await validateWebhookUrl(targetUrl, { checkDns: true });
  if (!urlCheck.valid) {
    res.status(400).json({ error: urlCheck.reason });
    return;
  }

  const log = await dispatchN8nWebhook(
    'webhook.test',
    {
      message: 'Test ping từ MarkFlow Studio Automation Hub (Nhóm 7 - HUTECH)',
      sampleJobId: 'job_test_n8n_ping',
      totalFiles: 5,
      savedPercent: 68.4,
      presetName: 'HUTECH Facebook Post (1200×630)',
    },
    targetUrl
  );

  res.json({ log });
});
