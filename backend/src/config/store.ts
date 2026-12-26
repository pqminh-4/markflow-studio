import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { PrismaClient } from '@prisma/client';
import { env } from './env';
import type {
  BatchJobRecord,
  MediaItemRecord,
  UserRecord,
  WatermarkPresetRecord,
  WebhookConfigRecord,
  WebhookLogRecord,
} from '../types';

const makeId = (prefix: string) =>
  `${prefix}_${crypto.randomBytes(6).toString('hex')}`;

const defaultPasswordHash = bcrypt.hashSync('Hutech@2026', 8);

const SEED_USERS: UserRecord[] = [
  {
    id: 'usr_nhom7_lead',
    email: 'dat.lm@hutech.edu.vn',
    passwordHash: defaultPasswordHash,
    fullName: 'Lê Minh Đạt (Nhóm trưởng - Nhóm 7)',
    role: 'ADMIN',
    apiKey: env.defaultApiKey,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'usr_nhom7_member',
    email: 'minh.pq@hutech.edu.vn',
    passwordHash: defaultPasswordHash,
    fullName: 'Phan Quốc Minh',
    role: 'MEMBER',
    apiKey: 'mf_live_hutech_member_pqm',
    createdAt: '2026-12-02T08:00:00.000Z',
  },
];

const SEED_PRESETS: WatermarkPresetRecord[] = [
  {
    id: 'pre_hutech_fb',
    userId: 'usr_nhom7_lead',
    name: 'HUTECH Facebook Post (1200×630)',
    description: 'Chuẩn hóa ảnh truyền thông Facebook kèm dấu bản quyền góc phải dưới, xuất WebP tối ưu.',
    category: 'SOCIAL',
    watermarkType: 'TEXT',
    watermarkText: '© HUTECH IT • Nhóm 7',
    position: 'bottom-right',
    opacity: 0.65,
    fontSize: 30,
    rotation: 0,
    color: '#FFFFFF',
    targetWidth: 1200,
    targetHeight: 630,
    fitMode: 'cover',
    outputFormat: 'webp',
    quality: 84,
    namingPattern: '{prefix}_FB_{index}_{date}',
    isDefault: true,
    createdAt: '2026-12-05T09:00:00.000Z',
  },
  {
    id: 'pre_ig_square',
    userId: 'usr_nhom7_lead',
    name: 'Instagram Square Brand (1080×1080)',
    description: 'Cắt vuông chuẩn Instagram kèm Watermark lặp chéo bảo vệ chống sao chép.',
    category: 'SOCIAL',
    watermarkType: 'TILED',
    watermarkText: 'MARKFLOW STUDIO',
    position: 'tiled',
    opacity: 0.25,
    fontSize: 32,
    rotation: -28,
    color: '#FFFFFF',
    targetWidth: 1080,
    targetHeight: 1080,
    fitMode: 'cover',
    outputFormat: 'webp',
    quality: 85,
    namingPattern: '{prefix}_IG1x1_{index}_{date}',
    isDefault: false,
    createdAt: '2026-12-06T09:00:00.000Z',
  },
  {
    id: 'pre_yt_thumb',
    userId: 'usr_nhom7_lead',
    name: 'YouTube Thumbnail HD (1280×720)',
    description: 'Tối ưu ảnh bìa video 16:9 độ nét cao, đóng dấu góc trên trái.',
    category: 'VIDEO',
    watermarkType: 'TEXT',
    watermarkText: 'CMP186 • OFFICIAL',
    position: 'top-left',
    opacity: 0.72,
    fontSize: 28,
    rotation: 0,
    color: '#F8FAFC',
    targetWidth: 1280,
    targetHeight: 720,
    fitMode: 'cover',
    outputFormat: 'jpeg',
    quality: 90,
    namingPattern: '{prefix}_YT_{index}_{date}',
    isDefault: false,
    createdAt: '2026-12-07T09:00:00.000Z',
  },
  {
    id: 'pre_web_banner',
    userId: 'usr_nhom7_lead',
    name: 'Web Hero Banner AVIF/WebP (1920×600)',
    description: 'Nén siêu nhẹ cho website trường/doanh nghiệp, giảm 65% băng thông tải trang.',
    category: 'WEB',
    watermarkType: 'TEXT',
    watermarkText: '© MarkFlow Media Kit',
    position: 'bottom-center',
    opacity: 0.5,
    fontSize: 26,
    rotation: 0,
    color: '#FFFFFF',
    targetWidth: 1920,
    targetHeight: 600,
    fitMode: 'cover',
    outputFormat: 'webp',
    quality: 80,
    namingPattern: '{prefix}_HERO_{index}_{date}',
    isDefault: false,
    createdAt: '2026-12-08T09:00:00.000Z',
  },
];

const SEED_JOBS: BatchJobRecord[] = [
  {
    id: 'job_demo_001',
    userId: 'usr_nhom7_lead',
    presetId: 'pre_hutech_fb',
    jobType: 'IMAGE_BATCH',
    status: 'COMPLETED',
    presetName: 'HUTECH Facebook Post (1200×630)',
    totalFiles: 12,
    processedFiles: 12,
    originalBytes: 24_800_000,
    outputBytes: 6_450_000,
    savedPercent: 73.99,
    namingPattern: 'HUTECH_FB_{index}_{date}',
    createdAt: '2026-12-20T09:15:00.000Z',
    completedAt: '2026-12-20T09:15:04.000Z',
    items: [
      {
        id: 'itm_001',
        jobId: 'job_demo_001',
        originalName: 'IMG_8801_HoiThaoCNTT.png',
        outputName: 'HUTECH_FB_001_20261220.webp',
        mimeType: 'image/webp',
        originalSize: 2_350_000,
        outputSize: 540_000,
        dimensions: '1200×630',
        status: 'DONE',
      },
      {
        id: 'itm_002',
        jobId: 'job_demo_001',
        originalName: 'IMG_8802_SinhVienDemo.png',
        outputName: 'HUTECH_FB_002_20261220.webp',
        mimeType: 'image/webp',
        originalSize: 2_100_000,
        outputSize: 512_000,
        dimensions: '1200×630',
        status: 'DONE',
      },
    ],
  },
  {
    id: 'job_demo_002',
    userId: 'usr_nhom7_lead',
    presetId: null,
    jobType: 'PDF_BATCH',
    status: 'COMPLETED',
    presetName: 'PDF Confidential + Footer',
    totalFiles: 3,
    processedFiles: 3,
    originalBytes: 4_200_000,
    outputBytes: 4_280_000,
    savedPercent: 0,
    namingPattern: 'DOC_WM_{index}_{date}',
    createdAt: '2026-12-22T14:30:00.000Z',
    completedAt: '2026-12-22T14:30:02.000Z',
    items: [
      {
        id: 'itm_003',
        jobId: 'job_demo_002',
        originalName: 'Brochure_TuyenSinh_2026.pdf',
        outputName: 'DOC_WM_001_20261222.pdf',
        mimeType: 'application/pdf',
        originalSize: 1_800_000,
        outputSize: 1_830_000,
        dimensions: '6 pages',
        status: 'DONE',
      },
    ],
  },
  {
    id: 'job_demo_003',
    userId: 'usr_nhom7_lead',
    presetId: 'pre_ig_square',
    jobType: 'N8N_AUTO',
    status: 'COMPLETED',
    presetName: 'Instagram Square Brand (1080×1080)',
    totalFiles: 5,
    processedFiles: 5,
    originalBytes: 9_600_000,
    outputBytes: 2_880_000,
    savedPercent: 70.0,
    namingPattern: 'AUTO_IG_{index}_{date}',
    createdAt: '2026-12-24T10:05:00.000Z',
    completedAt: '2026-12-24T10:05:02.000Z',
    items: [],
  },
];

const SEED_WEBHOOK_CONFIG: WebhookConfigRecord = {
  id: 'wh_default_n8n',
  name: 'n8n Media Pipeline Notification',
  targetUrl: env.n8nWebhookUrl,
  secret: 'mf_whsec_hutech_nhom7',
  enabled: true,
  events: 'job.completed,pdf.completed,n8n.ingest',
  updatedAt: '2026-12-25T08:00:00.000Z',
};

const SEED_WEBHOOK_LOGS: WebhookLogRecord[] = [
  {
    id: 'whl_001',
    configId: 'wh_default_n8n',
    event: 'job.completed',
    targetUrl: env.n8nWebhookUrl,
    statusCode: 200,
    success: true,
    durationMs: 118,
    payloadJson: JSON.stringify({
      event: 'job.completed',
      jobId: 'job_demo_001',
      totalFiles: 12,
      savedPercent: 73.99,
      presetName: 'HUTECH Facebook Post (1200×630)',
    }),
    responseBody: '{"status":"logged_to_sheet_and_notified"}',
    createdAt: '2026-12-20T09:15:05.000Z',
  },
];

class StorageAdapter {
  private prisma: PrismaClient | null = null;
  private dbConnected = false;
  private users: UserRecord[] = [...SEED_USERS];
  private presets: WatermarkPresetRecord[] = [...SEED_PRESETS];
  private jobs: BatchJobRecord[] = [...SEED_JOBS];
  private webhookConfig: WebhookConfigRecord = { ...SEED_WEBHOOK_CONFIG };
  private webhookLogs: WebhookLogRecord[] = [...SEED_WEBHOOK_LOGS];

  async init(): Promise<void> {
    if (!env.databaseUrl || env.nodeEnv === 'test') {
      this.dbConnected = false;
      return;
    }
    try {
      this.prisma = new PrismaClient();
      await this.prisma.$connect();
      // Verify schema exists by counting presets
      const count = await this.prisma.watermarkPreset.count();
      this.dbConnected = true;
      if (count === 0) {
        await this.seedDatabase();
      }
    } catch {
      this.dbConnected = false;
      if (this.prisma) {
        await this.prisma.$disconnect().catch(() => {});
        this.prisma = null;
      }
    }
  }

  private async seedDatabase(): Promise<void> {
    if (!this.prisma) return;
    for (const u of SEED_USERS) {
      await this.prisma.user.upsert({
        where: { email: u.email },
        update: {},
        create: {
          id: u.id,
          email: u.email,
          passwordHash: u.passwordHash,
          fullName: u.fullName,
          role: u.role,
          apiKey: u.apiKey,
        },
      });
    }
    for (const p of SEED_PRESETS) {
      await this.prisma.watermarkPreset.upsert({
        where: { id: p.id },
        update: {},
        create: {
          id: p.id,
          userId: p.userId ?? undefined,
          name: p.name,
          description: p.description,
          category: p.category,
          watermarkType: p.watermarkType,
          watermarkText: p.watermarkText,
          position: p.position,
          opacity: p.opacity,
          fontSize: p.fontSize,
          rotation: p.rotation,
          color: p.color,
          targetWidth: p.targetWidth ?? undefined,
          targetHeight: p.targetHeight ?? undefined,
          fitMode: p.fitMode,
          outputFormat: p.outputFormat,
          quality: p.quality,
          namingPattern: p.namingPattern,
          isDefault: p.isDefault,
        },
      });
    }
    const existingCfg = await this.prisma.webhookConfig.findFirst();
    if (!existingCfg) {
      await this.prisma.webhookConfig.create({
        data: {
          id: SEED_WEBHOOK_CONFIG.id,
          name: SEED_WEBHOOK_CONFIG.name,
          targetUrl: SEED_WEBHOOK_CONFIG.targetUrl,
          secret: SEED_WEBHOOK_CONFIG.secret,
          enabled: SEED_WEBHOOK_CONFIG.enabled,
          events: SEED_WEBHOOK_CONFIG.events,
        },
      });
    }
  }

  getStorageMode(): 'postgresql' | 'memory-fallback' {
    return this.dbConnected && this.prisma ? 'postgresql' : 'memory-fallback';
  }

  // --- USERS ---
  async findUserByEmail(email: string): Promise<UserRecord | null> {
    if (this.dbConnected && this.prisma) {
      const u = await this.prisma.user.findUnique({ where: { email } });
      if (!u) return null;
      return { ...u, createdAt: u.createdAt.toISOString() };
    }
    return this.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  async findUserById(id: string): Promise<UserRecord | null> {
    if (this.dbConnected && this.prisma) {
      const u = await this.prisma.user.findUnique({ where: { id } });
      if (!u) return null;
      return { ...u, createdAt: u.createdAt.toISOString() };
    }
    return this.users.find((u) => u.id === id) || null;
  }

  async findUserByApiKey(apiKey: string): Promise<UserRecord | null> {
    if (this.dbConnected && this.prisma) {
      const u = await this.prisma.user.findUnique({ where: { apiKey } });
      if (!u) return null;
      return { ...u, createdAt: u.createdAt.toISOString() };
    }
    return this.users.find((u) => u.apiKey === apiKey) || null;
  }

  async createUser(data: {
    email: string;
    passwordHash: string;
    fullName: string;
  }): Promise<UserRecord> {
    const apiKey = `mf_live_${crypto.randomBytes(12).toString('hex')}`;
    if (this.dbConnected && this.prisma) {
      const u = await this.prisma.user.create({
        data: {
          email: data.email,
          passwordHash: data.passwordHash,
          fullName: data.fullName,
          role: 'MEMBER',
          apiKey,
        },
      });
      return { ...u, createdAt: u.createdAt.toISOString() };
    }
    const created: UserRecord = {
      id: makeId('usr'),
      email: data.email,
      passwordHash: data.passwordHash,
      fullName: data.fullName,
      role: 'MEMBER',
      apiKey,
      createdAt: new Date().toISOString(),
    };
    this.users.push(created);
    return created;
  }

  async rotateApiKey(userId: string): Promise<string> {
    const newKey = `mf_live_${crypto.randomBytes(12).toString('hex')}`;
    if (this.dbConnected && this.prisma) {
      await this.prisma.user.update({
        where: { id: userId },
        data: { apiKey: newKey },
      });
      return newKey;
    }
    const user = this.users.find((u) => u.id === userId);
    if (user) user.apiKey = newKey;
    return newKey;
  }

  // --- PRESETS ---
  async listPresets(): Promise<WatermarkPresetRecord[]> {
    if (this.dbConnected && this.prisma) {
      const rows = await this.prisma.watermarkPreset.findMany({
        orderBy: { createdAt: 'desc' },
      });
      return rows.map((r) => ({
        ...r,
        watermarkType: r.watermarkType as WatermarkPresetRecord['watermarkType'],
        position: r.position as WatermarkPresetRecord['position'],
        fitMode: r.fitMode as WatermarkPresetRecord['fitMode'],
        outputFormat: r.outputFormat as WatermarkPresetRecord['outputFormat'],
        createdAt: r.createdAt.toISOString(),
      }));
    }
    return [...this.presets].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async createPreset(
    input: Omit<WatermarkPresetRecord, 'id' | 'createdAt'>
  ): Promise<WatermarkPresetRecord> {
    if (this.dbConnected && this.prisma) {
      const r = await this.prisma.watermarkPreset.create({
        data: {
          userId: input.userId ?? undefined,
          name: input.name,
          description: input.description,
          category: input.category,
          watermarkType: input.watermarkType,
          watermarkText: input.watermarkText,
          logoBase64: input.logoBase64 ?? undefined,
          position: input.position,
          opacity: input.opacity,
          fontSize: input.fontSize,
          rotation: input.rotation,
          color: input.color,
          targetWidth: input.targetWidth ?? undefined,
          targetHeight: input.targetHeight ?? undefined,
          fitMode: input.fitMode,
          outputFormat: input.outputFormat,
          quality: input.quality,
          namingPattern: input.namingPattern,
          isDefault: input.isDefault,
        },
      });
      return {
        ...r,
        watermarkType: r.watermarkType as WatermarkPresetRecord['watermarkType'],
        position: r.position as WatermarkPresetRecord['position'],
        fitMode: r.fitMode as WatermarkPresetRecord['fitMode'],
        outputFormat: r.outputFormat as WatermarkPresetRecord['outputFormat'],
        createdAt: r.createdAt.toISOString(),
      };
    }
    const created: WatermarkPresetRecord = {
      ...input,
      id: makeId('pre'),
      createdAt: new Date().toISOString(),
    };
    this.presets.unshift(created);
    return created;
  }

  async updatePreset(
    id: string,
    patch: Partial<WatermarkPresetRecord>
  ): Promise<WatermarkPresetRecord | null> {
    if (this.dbConnected && this.prisma) {
      try {
        const r = await this.prisma.watermarkPreset.update({
          where: { id },
          data: {
            name: patch.name,
            description: patch.description,
            category: patch.category,
            watermarkType: patch.watermarkType,
            watermarkText: patch.watermarkText,
            position: patch.position,
            opacity: patch.opacity,
            fontSize: patch.fontSize,
            rotation: patch.rotation,
            color: patch.color,
            targetWidth: patch.targetWidth,
            targetHeight: patch.targetHeight,
            fitMode: patch.fitMode,
            outputFormat: patch.outputFormat,
            quality: patch.quality,
            namingPattern: patch.namingPattern,
          },
        });
        return {
          ...r,
          watermarkType: r.watermarkType as WatermarkPresetRecord['watermarkType'],
          position: r.position as WatermarkPresetRecord['position'],
          fitMode: r.fitMode as WatermarkPresetRecord['fitMode'],
          outputFormat: r.outputFormat as WatermarkPresetRecord['outputFormat'],
          createdAt: r.createdAt.toISOString(),
        };
      } catch {
        return null;
      }
    }
    const idx = this.presets.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    this.presets[idx] = { ...this.presets[idx], ...patch, id };
    return this.presets[idx];
  }

  async deletePreset(id: string): Promise<boolean> {
    if (this.dbConnected && this.prisma) {
      try {
        await this.prisma.watermarkPreset.delete({ where: { id } });
        return true;
      } catch {
        return false;
      }
    }
    const before = this.presets.length;
    this.presets = this.presets.filter((p) => p.id !== id);
    return this.presets.length < before;
  }

  // --- JOBS ---
  async listJobs(typeFilter?: string): Promise<BatchJobRecord[]> {
    if (this.dbConnected && this.prisma) {
      const rows = await this.prisma.batchJob.findMany({
        where: typeFilter && typeFilter !== 'ALL' ? { jobType: typeFilter } : undefined,
        include: { items: true },
        orderBy: { createdAt: 'desc' },
        take: 50,
      });
      return rows.map((r) => ({
        ...r,
        jobType: r.jobType as BatchJobRecord['jobType'],
        status: r.status as BatchJobRecord['status'],
        createdAt: r.createdAt.toISOString(),
        completedAt: r.completedAt ? r.completedAt.toISOString() : null,
        items: r.items.map((it) => ({ ...it })),
      }));
    }
    const list = typeFilter && typeFilter !== 'ALL'
      ? this.jobs.filter((j) => j.jobType === typeFilter)
      : this.jobs;
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async createJob(
    input: Omit<BatchJobRecord, 'id' | 'createdAt' | 'items'>,
    items: Omit<MediaItemRecord, 'id' | 'jobId'>[]
  ): Promise<BatchJobRecord> {
    if (this.dbConnected && this.prisma) {
      const r = await this.prisma.batchJob.create({
        data: {
          userId: input.userId ?? undefined,
          presetId: input.presetId ?? undefined,
          jobType: input.jobType,
          status: input.status,
          presetName: input.presetName,
          totalFiles: input.totalFiles,
          processedFiles: input.processedFiles,
          originalBytes: input.originalBytes,
          outputBytes: input.outputBytes,
          savedPercent: input.savedPercent,
          namingPattern: input.namingPattern,
          completedAt: input.completedAt ? new Date(input.completedAt) : new Date(),
          items: {
            create: items.map((it) => ({
              originalName: it.originalName,
              outputName: it.outputName,
              mimeType: it.mimeType,
              originalSize: it.originalSize,
              outputSize: it.outputSize,
              dimensions: it.dimensions,
              status: it.status,
            })),
          },
        },
        include: { items: true },
      });
      return {
        ...r,
        jobType: r.jobType as BatchJobRecord['jobType'],
        status: r.status as BatchJobRecord['status'],
        createdAt: r.createdAt.toISOString(),
        completedAt: r.completedAt ? r.completedAt.toISOString() : null,
        items: r.items.map((it) => ({ ...it })),
      };
    }
    const jobId = makeId('job');
    const created: BatchJobRecord = {
      ...input,
      id: jobId,
      createdAt: new Date().toISOString(),
      completedAt: input.completedAt || new Date().toISOString(),
      items: items.map((it) => ({ ...it, id: makeId('itm'), jobId })),
    };
    this.jobs.unshift(created);
    return created;
  }

  // --- WEBHOOKS ---
  async getWebhookConfig(): Promise<WebhookConfigRecord> {
    if (this.dbConnected && this.prisma) {
      const cfg = await this.prisma.webhookConfig.findFirst();
      if (cfg) {
        return { ...cfg, updatedAt: cfg.updatedAt.toISOString() };
      }
    }
    return this.webhookConfig;
  }

  async updateWebhookConfig(
    patch: Partial<WebhookConfigRecord>
  ): Promise<WebhookConfigRecord> {
    if (this.dbConnected && this.prisma) {
      const existing = await this.prisma.webhookConfig.findFirst();
      if (existing) {
        const updated = await this.prisma.webhookConfig.update({
          where: { id: existing.id },
          data: {
            name: patch.name ?? existing.name,
            targetUrl: patch.targetUrl ?? existing.targetUrl,
            secret: patch.secret ?? existing.secret,
            enabled: patch.enabled ?? existing.enabled,
            events: patch.events ?? existing.events,
          },
        });
        return { ...updated, updatedAt: updated.updatedAt.toISOString() };
      }
    }
    this.webhookConfig = {
      ...this.webhookConfig,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    return this.webhookConfig;
  }

  async listWebhookLogs(): Promise<WebhookLogRecord[]> {
    if (this.dbConnected && this.prisma) {
      const rows = await this.prisma.webhookLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 40,
      });
      return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
    }
    return [...this.webhookLogs].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async addWebhookLog(
    log: Omit<WebhookLogRecord, 'id' | 'createdAt'>
  ): Promise<WebhookLogRecord> {
    if (this.dbConnected && this.prisma) {
      const created = await this.prisma.webhookLog.create({
        data: {
          configId: log.configId ?? undefined,
          event: log.event,
          targetUrl: log.targetUrl,
          statusCode: log.statusCode,
          success: log.success,
          durationMs: log.durationMs,
          payloadJson: log.payloadJson,
          responseBody: log.responseBody,
        },
      });
      return { ...created, createdAt: created.createdAt.toISOString() };
    }
    const created: WebhookLogRecord = {
      ...log,
      id: makeId('whl'),
      createdAt: new Date().toISOString(),
    };
    this.webhookLogs.unshift(created);
    return created;
  }

  async getDashboardStats() {
    const jobs = await this.listJobs();
    const presets = await this.listPresets();
    const logs = await this.listWebhookLogs();

    const totalFiles = jobs.reduce((acc, j) => acc + j.totalFiles, 0);
    const totalOriginalBytes = jobs.reduce((acc, j) => acc + j.originalBytes, 0);
    const totalOutputBytes = jobs.reduce((acc, j) => acc + j.outputBytes, 0);
    const savedBytes = Math.max(0, totalOriginalBytes - totalOutputBytes);
    const avgSavedPercent =
      totalOriginalBytes > 0
        ? Number(((savedBytes / totalOriginalBytes) * 100).toFixed(1))
        : 0;

    return {
      storageMode: this.getStorageMode(),
      totalJobs: jobs.length,
      totalFiles,
      totalPresets: presets.length,
      totalWebhookDispatches: logs.length,
      totalOriginalMB: Number((totalOriginalBytes / (1024 * 1024)).toFixed(2)),
      totalOutputMB: Number((totalOutputBytes / (1024 * 1024)).toFixed(2)),
      savedMB: Number((savedBytes / (1024 * 1024)).toFixed(2)),
      avgSavedPercent,
      byType: {
        IMAGE_BATCH: jobs.filter((j) => j.jobType === 'IMAGE_BATCH').length,
        PDF_BATCH: jobs.filter((j) => j.jobType === 'PDF_BATCH').length,
        N8N_AUTO: jobs.filter((j) => j.jobType === 'N8N_AUTO').length,
      },
      recentJobs: jobs.slice(0, 6),
    };
  }
}

export const store = new StorageAdapter();
