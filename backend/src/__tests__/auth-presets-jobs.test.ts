import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../app';

async function getDemoToken(): Promise<string> {
  const loginRes = await request(app).post('/api/auth/login').send({
    email: 'DAT.LM@hutech.edu.vn', // intentionally mixed case to test normalization
    password: 'Hutech@2026',
  });
  expect(loginRes.status).toBe(200);
  return loginRes.body.token as string;
}

describe('MarkFlow Studio Backend — Auth, Presets CRUD & Jobs Management', () => {
  it('supports login (case-insensitive), /auth/me, register, and enforces JWT on /rotate-key', async () => {
    const unauthRotate = await request(app).post('/api/auth/rotate-key');
    expect(unauthRotate.status).toBe(401);

    const token = await getDemoToken();
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe('dat.lm@hutech.edu.vn');

    // Register a new test member & rotate their own key
    const regRes = await request(app).post('/api/auth/register').send({
      fullName: 'Kiểm Thử Viên',
      email: 'Tester.CMP186@hutech.edu.vn',
      password: 'Password@123',
    });
    expect(regRes.status).toBe(201);
    const memberToken = regRes.body.token as string;
    const oldKey = regRes.body.user.apiKey as string;

    const rotRes = await request(app)
      .post('/api/auth/rotate-key')
      .set('Authorization', `Bearer ${memberToken}`);
    expect(rotRes.status).toBe(200);
    expect(rotRes.body.apiKey).not.toBe(oldKey);
    expect(rotRes.body.apiKey).toMatch(/^mf_live_/);
  });

  it('enforces JWT on Preset mutations, validates PUT with Zod, and enforces single isDefault', async () => {
    // Public read works without token
    const listPublic = await request(app).get('/api/presets');
    expect(listPublic.status).toBe(200);
    expect(listPublic.body.presets.length).toBeGreaterThanOrEqual(1);

    // Unauthenticated create rejected
    const unauthCreate = await request(app).post('/api/presets').send({
      name: 'Unauthorized Preset',
    });
    expect(unauthCreate.status).toBe(401);

    const token = await getDemoToken();

    const createRes = await request(app)
      .post('/api/presets')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'TikTok Vertical Test',
        description: 'Preset test CI/CD',
        category: 'VIDEO',
        watermarkType: 'LOGO',
        logoBase64: 'data:image/png;base64,iVBORw0KGgo=',
        position: 'bottom-right',
        targetWidth: 1080,
        targetHeight: 1920,
        outputFormat: 'webp',
        quality: 82,
        isDefault: true,
      });
    expect(createRes.status).toBe(201);
    const id = createRes.body.preset.id as string;
    expect(createRes.body.preset.logoBase64).toContain('base64');
    expect(createRes.body.preset.isDefault).toBe(true);

    // Invalid PUT rejected by Zod
    const badPut = await request(app)
      .put(`/api/presets/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ quality: 999, color: 'not-a-hex' });
    expect(badPut.status).toBe(400);

    // Valid PUT updates only supplied fields
    const okPut = await request(app)
      .put(`/api/presets/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'TikTok Vertical Updated', quality: 88 });
    expect(okPut.status).toBe(200);
    expect(okPut.body.preset.name).toBe('TikTok Vertical Updated');
    expect(okPut.body.preset.quality).toBe(88);
    expect(okPut.body.preset.targetWidth).toBe(1080);

    // Ensure only 1 preset is marked default
    const afterList = await request(app).get('/api/presets');
    const defaults = afterList.body.presets.filter(
      (p: { isDefault: boolean }) => p.isDefault
    );
    expect(defaults).toHaveLength(1);
    expect(defaults[0].id).toBe(id);

    // Restore default back to pre_hutech_fb and delete test preset
    await request(app)
      .put('/api/presets/pre_hutech_fb')
      .set('Authorization', `Bearer ${token}`)
      .send({ isDefault: true });

    const delRes = await request(app)
      .delete(`/api/presets/${id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.deleted).toBe(true);
  });

  it('supports GET /api/jobs/:id, search filter q, and JWT-protected DELETE /api/jobs/:id', async () => {
    const searchRes = await request(app).get('/api/jobs?q=job_demo_001');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.jobs.some((j: { id: string }) => j.id === 'job_demo_001')).toBe(
      true
    );

    const detailRes = await request(app).get('/api/jobs/job_demo_001');
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.job.items.length).toBeGreaterThanOrEqual(1);

    const unauthDel = await request(app).delete('/api/jobs/job_demo_003');
    expect(unauthDel.status).toBe(401);

    const token = await getDemoToken();
    const delRes = await request(app)
      .delete('/api/jobs/job_demo_003')
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.deleted).toBe(true);

    const missingRes = await request(app).get('/api/jobs/job_demo_003');
    expect(missingRes.status).toBe(404);
  });
});
