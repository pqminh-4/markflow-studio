import type {
  BatchJob,
  BatchResultPayload,
  DashboardStats,
  FailedBatchItem,
  StudioConfig,
  UserInfo,
  WatermarkPreset,
  WebhookConfig,
  WebhookLog,
} from '../types';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

export function getStoredToken(): string | null {
  try {
    return typeof localStorage !== 'undefined'
      ? localStorage.getItem('markflow_token')
      : null;
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (token) {
      localStorage.setItem('markflow_token', token);
    } else {
      localStorage.removeItem('markflow_token');
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    ...(init?.headers as Record<string, string>),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, data.error || `HTTP ${res.status}`);
  }
  return data as T;
}

export const api = {
  health: () =>
    requestJson<{
      status: string;
      service: string;
      storage: string;
      version: string;
      brand?: string;
    }>('/health'),

  stats: () => requestJson<DashboardStats>('/health/stats'),

  me: () => requestJson<{ user: UserInfo }>('/auth/me'),

  login: (email: string, password: string) =>
    requestJson<{ token: string; user: UserInfo }>('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }),

  register: (fullName: string, email: string, password: string) =>
    requestJson<{ token: string; user: UserInfo }>('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, email, password }),
    }),

  rotateApiKey: () =>
    requestJson<{ apiKey: string }>('/auth/rotate-key', { method: 'POST' }),

  listPresets: () => requestJson<{ presets: WatermarkPreset[] }>('/presets'),

  createPreset: (payload: Partial<WatermarkPreset>) =>
    requestJson<{ preset: WatermarkPreset }>('/presets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  updatePreset: (id: string, payload: Partial<WatermarkPreset>) =>
    requestJson<{ preset: WatermarkPreset }>(`/presets/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  deletePreset: (id: string) =>
    requestJson<{ deleted: boolean }>(`/presets/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  listJobs: (type = 'ALL', q = '') => {
    const params = new URLSearchParams({ type });
    if (q.trim()) params.set('q', q.trim());
    return requestJson<{ jobs: BatchJob[] }>(`/jobs?${params.toString()}`);
  },

  getJob: (id: string) =>
    requestJson<{ job: BatchJob }>(`/jobs/${encodeURIComponent(id)}`),

  deleteJob: (id: string) =>
    requestJson<{ deleted: boolean }>(`/jobs/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  previewImage: async (file: File, cfg: StudioConfig, logoFile?: File | null) => {
    const fd = new FormData();
    fd.append('file', file);
    if (logoFile) {
      fd.append('logo', logoFile);
    } else if (cfg.logoBase64) {
      fd.append('logoBase64', cfg.logoBase64);
    }
    fd.append('watermarkType', cfg.watermarkType);
    fd.append('watermarkText', cfg.watermarkText);
    fd.append('position', cfg.position);
    fd.append('opacity', String(cfg.opacity));
    fd.append('fontSize', String(cfg.fontSize));
    fd.append('rotation', String(cfg.rotation));
    fd.append('color', cfg.color);
    if (cfg.logoScale) fd.append('logoScale', String(cfg.logoScale));
    if (cfg.targetWidth) fd.append('targetWidth', String(cfg.targetWidth));
    if (cfg.targetHeight) fd.append('targetHeight', String(cfg.targetHeight));
    fd.append('fitMode', cfg.fitMode);
    fd.append('outputFormat', cfg.outputFormat);
    fd.append('quality', String(cfg.quality));

    return requestJson<{
      originalSize: number;
      outputSize: number;
      savedPercent: number;
      dimensions: string;
      format: string;
      previewDataUrl: string;
    }>('/batch/preview', { method: 'POST', body: fd });
  },

  processBatch: async (files: File[], cfg: StudioConfig, logoFile?: File | null) => {
    const fd = new FormData();
    files.forEach((f) => fd.append('files', f));
    if (logoFile) {
      fd.append('logo', logoFile);
    } else if (cfg.logoBase64) {
      fd.append('logoBase64', cfg.logoBase64);
    }
    fd.append('watermarkType', cfg.watermarkType);
    fd.append('watermarkText', cfg.watermarkText);
    fd.append('position', cfg.position);
    fd.append('opacity', String(cfg.opacity));
    fd.append('fontSize', String(cfg.fontSize));
    fd.append('rotation', String(cfg.rotation));
    fd.append('color', cfg.color);
    if (cfg.logoScale) fd.append('logoScale', String(cfg.logoScale));
    if (cfg.targetWidth) fd.append('targetWidth', String(cfg.targetWidth));
    if (cfg.targetHeight) fd.append('targetHeight', String(cfg.targetHeight));
    fd.append('fitMode', cfg.fitMode);
    fd.append('outputFormat', cfg.outputFormat);
    fd.append('quality', String(cfg.quality));
    fd.append('prefix', cfg.prefix);
    fd.append('presetName', cfg.presetName);
    fd.append('namingPattern', cfg.namingPattern);
    if (cfg.presetId) fd.append('presetId', cfg.presetId);

    return requestJson<BatchResultPayload>('/batch/process', {
      method: 'POST',
      body: fd,
    });
  },

  processPdfBatch: async (
    files: File[],
    opts: {
      watermarkText: string;
      opacity: number;
      fontSize: number;
      rotation: number;
      color: string;
      pageRange: string;
      includeFooter: boolean;
      footerBrand: string;
      prefix: string;
      namingPattern: string;
    }
  ) => {
    const fd = new FormData();
    files.forEach((f) => fd.append('files', f));
    Object.entries(opts).forEach(([k, v]) => fd.append(k, String(v)));

    return requestJson<{
      job: BatchJob;
      items: {
        originalName: string;
        outputName: string;
        pageCount: number;
        watermarkedPages: number;
        originalSize: number;
        outputSize: number;
        pdfBase64: string;
      }[];
      failedItems?: FailedBatchItem[];
      webhookDispatched?: boolean;
      zipFilename: string;
      zipSize: number;
      zipBase64: string;
    }>('/pdf/process', { method: 'POST', body: fd });
  },

  getWebhookConfig: () => requestJson<{ config: WebhookConfig }>('/webhooks/config'),

  saveWebhookConfig: (payload: Partial<WebhookConfig>) =>
    requestJson<{ config: WebhookConfig }>('/webhooks/config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  listWebhookLogs: () => requestJson<{ logs: WebhookLog[] }>('/webhooks/logs'),

  testWebhook: (targetUrl?: string) =>
    requestJson<{ log: WebhookLog | null }>('/webhooks/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetUrl }),
    }),
};
