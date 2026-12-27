import { describe, expect, it } from 'vitest';
import request from 'supertest';
import sharp from 'sharp';
import { app } from '../app';
import { isWebhookEligible } from '../services/n8nWebhookService';
import { validateWebhookUrl } from '../utils/urlSecurity';

async function getDemoToken(): Promise<string> {
  const loginRes = await request(app).post('/api/auth/login').send({
    email: 'dat.lm@hutech.edu.vn',
    password: 'Hutech@2026',
  });
  return loginRes.body.token as string;
}

describe('MarkFlow Studio Backend — Webhooks Security, SSRF & n8n Auto-Ingest', () => {
  it('masks webhook secret on GET /api/webhooks/config and protects PUT/POST with JWT', async () => {
    const getRes = await request(app).get('/api/webhooks/config');
    expect(getRes.status).toBe(200);
    expect(getRes.body.config.secret).toBe('');
    expect(getRes.body.config.hasSecret).toBe(true);
    expect(getRes.body.config.secretHint).toContain('••••');

    const unauthPut = await request(app)
      .put('/api/webhooks/config')
      .send({ enabled: false });
    expect(unauthPut.status).toBe(401);

    const unauthTest = await request(app).post('/api/webhooks/test').send({});
    expect(unauthTest.status).toBe(401);
  });

  it('blocks SSRF targets (cloud metadata, private IPs, file://) while allowing valid URLs', async () => {
    expect((await validateWebhookUrl('http://169.254.169.254/latest/meta-data')).valid).toBe(
      false
    );
    expect((await validateWebhookUrl('http://10.0.0.1/internal')).valid).toBe(false);
    expect((await validateWebhookUrl('file:///etc/passwd')).valid).toBe(false);
    expect((await validateWebhookUrl('https://hooks.example.com/markflow')).valid).toBe(
      true
    );

    const token = await getDemoToken();
    const ssrfRes = await request(app)
      .post('/api/webhooks/test')
      .set('Authorization', `Bearer ${token}`)
      .send({ targetUrl: 'http://169.254.169.254/latest/meta-data/' });
    expect(ssrfRes.status).toBe(400);
    expect(ssrfRes.body.error).toContain('SSRF');
  });

  it('respects WebhookConfig.events subscriptions when checking eligibility', async () => {
    const token = await getDemoToken();

    const saveRes = await request(app)
      .put('/api/webhooks/config')
      .set('Authorization', `Bearer ${token}`)
      .send({
        targetUrl: 'https://hooks.example.com/markflow',
        enabled: true,
        events: 'job.completed',
      });
    expect(saveRes.status).toBe(200);

    expect(await isWebhookEligible('job.completed')).toBe(true);
    expect(await isWebhookEligible('pdf.completed')).toBe(false);
    expect(await isWebhookEligible('n8n.ingest')).toBe(false);
  });

  it('enforces x-api-key via header only (not query string) on /api/n8n/auto-process', async () => {
    const img = await sharp({
      create: {
        width: 320,
        height: 240,
        channels: 4,
        background: { r: 15, g: 23, b: 42, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    // Query string apiKey must be rejected (401)
    const queryAttempt = await request(app)
      .post('/api/n8n/auto-process?apiKey=mf_live_hutech_nhom7_2026')
      .attach('file', img, 'drive.png');
    expect(queryAttempt.status).toBe(401);

    // Valid x-api-key header succeeds
    const okRes = await request(app)
      .post('/api/n8n/auto-process')
      .set('x-api-key', 'mf_live_hutech_nhom7_2026')
      .field('watermarkText', 'AUTO N8N')
      .attach('file', img, 'drive.png');
    expect(okRes.status).toBe(200);
    expect(okRes.body.success).toBe(true);
    expect(okRes.body.imageBase64.length).toBeGreaterThan(50);
  });
});
