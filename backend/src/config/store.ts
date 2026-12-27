import crypto from 'crypto';
import { PrismaClient } from '@prisma/client';
import { env } from './env';
import {
  SEED_JOBS,
  SEED_PRESETS,
  SEED_USERS,
  SEED_WEBHOOK_CONFIG,
  SEED_WEBHOOK_LOGS,
} from './seedData';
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

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

class StorageAdapter {
  private prisma: PrismaClient | null = null;
  private dbConnected = false;
  private users: UserRecord[] = SEED_USERS.map((u) => ({ ...u }));
  private presets: WatermarkPresetRecord[] = SEED_PRESETS.map((p) => ({ ...p }));
  private jobs: BatchJobRecord[] = SEED_JOBS.map((j) => ({
    ...j,
    items: j.items.map((it) => ({ ...it })),
  }));
  private webhookConfig: WebhookConfigRecord = { ...SEED_WEBHOOK_CONFIG };
  private webhookLogs: WebhookLogRecord[] = SEED_WEBHOOK_LOGS.map((l) => ({ ...l }));

  async init(): Promise<void> {
    if (!env.databaseUrl || env.nodeEnv === 'test') {
      this.dbConnected = false;
      return;
    }
    try {
      this.prisma = new PrismaClient();
      await this.prisma.$connect();
      // Only seed initial bootstrap data when no users exist yet (avoids re-seeding after deleting presets)
      const userCount = await this.prisma.user.count();
      this.dbConnected = true;
      if (userCount === 0) {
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
        where: { email: normalizeEmail(u.email) },
        update: {},
        create: {
          id: u.id,
          email: normalizeEmail(u.email),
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
          logoBase64: p.logoBase64 ?? undefined,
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
    const normalized = normalizeEmail(email);
    if (this.dbConnected && this.prisma) {
      const u = await this.prisma.user.findFirst({
        where: {
          email: { equals: normalized, mode: 'insensitive' },
        },
      });
      if (!u) return null;
      return { ...u, createdAt: u.createdAt.toISOString() };
    }
    return (
      this.users.find((u) => normalizeEmail(u.email) === normalized) || null
    );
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
    const normalized = normalizeEmail(data.email);
    const apiKey = `mf_live_${crypto.randomBytes(12).toString('hex')}`;
    if (this.dbConnected && this.prisma) {
      const u = await this.prisma.user.create({
        data: {
          email: normalized,
          passwordHash: data.passwordHash,
          fullName: data.fullName.trim(),
          role: 'MEMBER',
          apiKey,
        },
      });
      return { ...u, createdAt: u.createdAt.toISOString() };
    }
    const created: UserRecord = {
      id: makeId('usr'),
      email: normalized,
      passwordHash: data.passwordHash,
      fullName: data.fullName.trim(),
      role: 'MEMBER',
      apiKey,
      createdAt: new Date().toISOString(),
    };
    this.users.push(created);
    return created;
  }

  async rotateApiKey(userId: string): Promise<string | null> {
    const newKey = `mf_live_${crypto.randomBytes(12).toString('hex')}`;
    if (this.dbConnected && this.prisma) {
      try {
        await this.prisma.user.update({
          where: { id: userId },
          data: { apiKey: newKey },
        });
        return newKey;
      } catch {
        return null;
      }
    }
    const user = this.users.find((u) => u.id === userId);
    if (!user) return null;
    user.apiKey = newKey;
    return newKey;
  }

  // --- PRESETS ---
  async listPresets(): Promise<WatermarkPresetRecord[]> {
    if (this.dbConnected && this.prisma) {
      const rows = await this.prisma.watermarkPreset.findMany({
        orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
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
    return [...this.presets].sort((a, b) => {
      if (a.isDefault !== b.isDefault) return a.isDefault ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }

  async findPresetById(id: string): Promise<WatermarkPresetRecord | null> {
    if (this.dbConnected && this.prisma) {
      const r = await this.prisma.watermarkPreset.findUnique({ where: { id } });
      if (!r) return null;
      return {
        ...r,
        watermarkType: r.watermarkType as WatermarkPresetRecord['watermarkType'],
        position: r.position as WatermarkPresetRecord['position'],
        fitMode: r.fitMode as WatermarkPresetRecord['fitMode'],
        outputFormat: r.outputFormat as WatermarkPresetRecord['outputFormat'],
        createdAt: r.createdAt.toISOString(),
      };
    }
    return this.presets.find((p) => p.id === id) || null;
  }

  async createPreset(
    input: Omit<WatermarkPresetRecord, 'id' | 'createdAt'>
  ): Promise<WatermarkPresetRecord> {
    if (this.dbConnected && this.prisma) {
      const validUserId = input.userId
        ? (await this.prisma.user.findUnique({ where: { id: input.userId }, select: { id: true } }))
            ?.id
        : undefined;

      const r = await this.prisma.$transaction(async (tx) => {
        if (input.isDefault) {
          await tx.watermarkPreset.updateMany({
            where: { isDefault: true },
            data: { isDefault: false },
          });
        }
        return tx.watermarkPreset.create({
          data: {
            userId: validUserId,
            name: input.name,
            description: input.description,
            category: input.category,
            watermarkType: input.watermarkType,
            watermarkText: input.watermarkText,
            logoBase64: input.logoBase64 ?? null,
            position: input.position,
            opacity: input.opacity,
            fontSize: input.fontSize,
            rotation: input.rotation,
            color: input.color,
            targetWidth: input.targetWidth ?? null,
            targetHeight: input.targetHeight ?? null,
            fitMode: input.fitMode,
            outputFormat: input.outputFormat,
            quality: input.quality,
            namingPattern: input.namingPattern,
            isDefault: input.isDefault,
          },
        });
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

    if (input.isDefault) {
      this.presets = this.presets.map((p) => ({ ...p, isDefault: false }));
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
    patch: Partial<Omit<WatermarkPresetRecord, 'id' | 'createdAt'>>
  ): Promise<WatermarkPresetRecord | null> {
    if (this.dbConnected && this.prisma) {
      try {
        const r = await this.prisma.$transaction(async (tx) => {
          if (patch.isDefault === true) {
            await tx.watermarkPreset.updateMany({
              where: { isDefault: true, NOT: { id } },
              data: { isDefault: false },
            });
          }
          return tx.watermarkPreset.update({
            where: { id },
            data: {
              ...(patch.name !== undefined ? { name: patch.name } : {}),
              ...(patch.description !== undefined
                ? { description: patch.description }
                : {}),
              ...(patch.category !== undefined ? { category: patch.category } : {}),
              ...(patch.watermarkType !== undefined
                ? { watermarkType: patch.watermarkType }
                : {}),
              ...(patch.watermarkText !== undefined
                ? { watermarkText: patch.watermarkText }
                : {}),
              ...(patch.logoBase64 !== undefined
                ? { logoBase64: patch.logoBase64 }
                : {}),
              ...(patch.position !== undefined ? { position: patch.position } : {}),
              ...(patch.opacity !== undefined ? { opacity: patch.opacity } : {}),
              ...(patch.fontSize !== undefined ? { fontSize: patch.fontSize } : {}),
              ...(patch.rotation !== undefined ? { rotation: patch.rotation } : {}),
              ...(patch.color !== undefined ? { color: patch.color } : {}),
              ...(patch.targetWidth !== undefined
                ? { targetWidth: patch.targetWidth }
                : {}),
              ...(patch.targetHeight !== undefined
                ? { targetHeight: patch.targetHeight }
                : {}),
              ...(patch.fitMode !== undefined ? { fitMode: patch.fitMode } : {}),
              ...(patch.outputFormat !== undefined
                ? { outputFormat: patch.outputFormat }
                : {}),
              ...(patch.quality !== undefined ? { quality: patch.quality } : {}),
              ...(patch.namingPattern !== undefined
                ? { namingPattern: patch.namingPattern }
                : {}),
              ...(patch.isDefault !== undefined
                ? { isDefault: patch.isDefault }
                : {}),
            },
          });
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
    if (patch.isDefault === true) {
      this.presets = this.presets.map((p) => ({ ...p, isDefault: false }));
    }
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
  async listJobs(typeFilter?: string, searchQuery?: string): Promise<BatchJobRecord[]> {
    const q = (searchQuery || '').trim().toLowerCase();
    if (this.dbConnected && this.prisma) {
      const rows = await this.prisma.batchJob.findMany({
        where: {
          ...(typeFilter && typeFilter !== 'ALL' ? { jobType: typeFilter } : {}),
          ...(q
            ? {
                OR: [
                  { id: { contains: q, mode: 'insensitive' } },
                  { presetName: { contains: q, mode: 'insensitive' } },
                  { namingPattern: { contains: q, mode: 'insensitive' } },
                ],
              }
            : {}),
        },
        include: { items: true },
        orderBy: { createdAt: 'desc' },
        take: 100,
      });
      return rows.map((r) => ({
        ...r,
        jobType: r.jobType as BatchJobRecord['jobType'],
        status: r.status as BatchJobRecord['status'],
        createdAt: r.createdAt.toISOString(),
        completedAt: r.completedAt ? r.completedAt.toISOString() : null,
        items: r.items.map((it) => ({
          id: it.id,
          jobId: it.jobId,
          originalName: it.originalName,
          outputName: it.outputName,
          mimeType: it.mimeType,
          originalSize: it.originalSize,
          outputSize: it.outputSize,
          dimensions: it.dimensions,
          status: it.status,
        })),
      }));
    }

    let list =
      typeFilter && typeFilter !== 'ALL'
        ? this.jobs.filter((j) => j.jobType === typeFilter)
        : this.jobs;

    if (q) {
      list = list.filter(
        (j) =>
          j.id.toLowerCase().includes(q) ||
          j.presetName.toLowerCase().includes(q) ||
          j.namingPattern.toLowerCase().includes(q)
      );
    }

    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async getJobById(id: string): Promise<BatchJobRecord | null> {
    if (this.dbConnected && this.prisma) {
      const r = await this.prisma.batchJob.findUnique({
        where: { id },
        include: { items: true },
      });
      if (!r) return null;
      return {
        ...r,
        jobType: r.jobType as BatchJobRecord['jobType'],
        status: r.status as BatchJobRecord['status'],
        createdAt: r.createdAt.toISOString(),
        completedAt: r.completedAt ? r.completedAt.toISOString() : null,
        items: r.items.map((it) => ({
          id: it.id,
          jobId: it.jobId,
          originalName: it.originalName,
          outputName: it.outputName,
          mimeType: it.mimeType,
          originalSize: it.originalSize,
          outputSize: it.outputSize,
          dimensions: it.dimensions,
          status: it.status,
        })),
      };
    }
    return this.jobs.find((j) => j.id === id) || null;
  }

  async deleteJob(id: string): Promise<boolean> {
    if (this.dbConnected && this.prisma) {
      try {
        await this.prisma.batchJob.delete({ where: { id } });
        return true;
      } catch {
        return false;
      }
    }
    const before = this.jobs.length;
    this.jobs = this.jobs.filter((j) => j.id !== id);
    return this.jobs.length < before;
  }

  async createJob(
    input: Omit<BatchJobRecord, 'id' | 'createdAt' | 'items'>,
    items: Omit<MediaItemRecord, 'id' | 'jobId'>[]
  ): Promise<BatchJobRecord> {
    if (this.dbConnected && this.prisma) {
      // Safeguard FK integrity: verify referenced user & preset exist before inserting
      const validUserId = input.userId
        ? (
            await this.prisma.user.findUnique({
              where: { id: input.userId },
              select: { id: true },
            })
          )?.id ?? null
        : null;
      const validPresetId = input.presetId
        ? (
            await this.prisma.watermarkPreset.findUnique({
              where: { id: input.presetId },
              select: { id: true },
            })
          )?.id ?? null
        : null;

      const r = await this.prisma.batchJob.create({
        data: {
          userId: validUserId,
          presetId: validPresetId,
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
        items: r.items.map((it) => ({
          id: it.id,
          jobId: it.jobId,
          originalName: it.originalName,
          outputName: it.outputName,
          mimeType: it.mimeType,
          originalSize: it.originalSize,
          outputSize: it.outputSize,
          dimensions: it.dimensions,
          status: it.status,
        })),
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
            secret:
              patch.secret !== undefined && patch.secret !== ''
                ? patch.secret
                : existing.secret,
            enabled: patch.enabled ?? existing.enabled,
            events: patch.events ?? existing.events,
          },
        });
        return { ...updated, updatedAt: updated.updatedAt.toISOString() };
      }
      const created = await this.prisma.webhookConfig.create({
        data: {
          name: patch.name || SEED_WEBHOOK_CONFIG.name,
          targetUrl: patch.targetUrl || SEED_WEBHOOK_CONFIG.targetUrl,
          secret: patch.secret || SEED_WEBHOOK_CONFIG.secret,
          enabled: patch.enabled ?? true,
          events: patch.events || SEED_WEBHOOK_CONFIG.events,
        },
      });
      return { ...created, updatedAt: created.updatedAt.toISOString() };
    }

    this.webhookConfig = {
      ...this.webhookConfig,
      ...patch,
      secret:
        patch.secret !== undefined && patch.secret !== ''
          ? patch.secret
          : this.webhookConfig.secret,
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
    if (this.dbConnected && this.prisma) {
      const [agg, grouped, totalPresets, totalWebhookDispatches, recentRows] =
        await Promise.all([
          this.prisma.batchJob.aggregate({
            _count: { id: true },
            _sum: {
              totalFiles: true,
              originalBytes: true,
              outputBytes: true,
            },
          }),
          this.prisma.batchJob.groupBy({
            by: ['jobType'],
            _count: { id: true },
          }),
          this.prisma.watermarkPreset.count(),
          this.prisma.webhookLog.count(),
          this.prisma.batchJob.findMany({
            include: { items: true },
            orderBy: { createdAt: 'desc' },
            take: 6,
          }),
        ]);

      const totalOriginalBytes = agg._sum.originalBytes || 0;
      const totalOutputBytes = agg._sum.outputBytes || 0;
      const savedBytes = Math.max(0, totalOriginalBytes - totalOutputBytes);
      const avgSavedPercent =
        totalOriginalBytes > 0
          ? Number(((savedBytes / totalOriginalBytes) * 100).toFixed(1))
          : 0;

      const byType = { IMAGE_BATCH: 0, PDF_BATCH: 0, N8N_AUTO: 0 };
      for (const g of grouped) {
        if (g.jobType in byType) {
          byType[g.jobType as keyof typeof byType] = g._count.id;
        }
      }

      return {
        storageMode: this.getStorageMode(),
        totalJobs: agg._count.id,
        totalFiles: agg._sum.totalFiles || 0,
        totalPresets,
        totalWebhookDispatches,
        totalOriginalMB: Number((totalOriginalBytes / (1024 * 1024)).toFixed(2)),
        totalOutputMB: Number((totalOutputBytes / (1024 * 1024)).toFixed(2)),
        savedMB: Number((savedBytes / (1024 * 1024)).toFixed(2)),
        avgSavedPercent,
        byType,
        recentJobs: recentRows.map((r) => ({
          ...r,
          jobType: r.jobType as BatchJobRecord['jobType'],
          status: r.status as BatchJobRecord['status'],
          createdAt: r.createdAt.toISOString(),
          completedAt: r.completedAt ? r.completedAt.toISOString() : null,
          items: r.items.map((it) => ({
            id: it.id,
            jobId: it.jobId,
            originalName: it.originalName,
            outputName: it.outputName,
            mimeType: it.mimeType,
            originalSize: it.originalSize,
            outputSize: it.outputSize,
            dimensions: it.dimensions,
            status: it.status,
          })),
        })),
      };
    }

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
