export type ScreenId =
  | 'landing'
  | 'dashboard'
  | 'batch-upload'
  | 'batch-result'
  | 'watermark-designer'
  | 'before-after'
  | 'resize-standardize'
  | 'presets-library'
  | 'pdf-watermark'
  | 'job-history'
  | 'automation-hub'
  | 'settings';

export type WatermarkType = 'TEXT' | 'LOGO' | 'TILED';
export type WatermarkPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center-left'
  | 'center'
  | 'center-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'
  | 'tiled';
export type OutputFormat = 'webp' | 'jpeg' | 'png' | 'avif';
export type FitMode = 'cover' | 'contain' | 'inside' | 'fill';

export interface UserInfo {
  id: string;
  email: string;
  fullName: string;
  role: string;
  apiKey: string;
}

export interface StudioConfig {
  presetId?: string | null;
  presetName: string;
  watermarkType: WatermarkType;
  watermarkText: string;
  logoBase64?: string | null;
  logoScale?: number;
  position: WatermarkPosition;
  opacity: number;
  fontSize: number;
  rotation: number;
  color: string;
  targetWidth?: number | null;
  targetHeight?: number | null;
  fitMode: FitMode;
  outputFormat: OutputFormat;
  quality: number;
  prefix: string;
  namingPattern: string;
}

export interface WatermarkPreset {
  id: string;
  name: string;
  description: string;
  category: string;
  watermarkType: WatermarkType;
  watermarkText: string;
  logoBase64?: string | null;
  position: WatermarkPosition;
  opacity: number;
  fontSize: number;
  rotation: number;
  color: string;
  targetWidth?: number | null;
  targetHeight?: number | null;
  fitMode: FitMode;
  outputFormat: OutputFormat;
  quality: number;
  namingPattern: string;
  isDefault: boolean;
  createdAt: string;
}

export interface ProcessedBatchItem {
  originalName: string;
  outputName: string;
  originalSize: number;
  outputSize: number;
  dimensions: string;
  savedPercent: number;
  dataUrl: string;
}

export interface FailedBatchItem {
  originalName: string;
  error: string;
}

export interface BatchJobItem {
  id: string;
  originalName: string;
  outputName: string;
  mimeType?: string;
  originalSize: number;
  outputSize: number;
  dimensions: string;
  status: string;
}

export interface BatchJob {
  id: string;
  jobType: 'IMAGE_BATCH' | 'PDF_BATCH' | 'N8N_AUTO';
  status: string;
  presetName: string;
  totalFiles: number;
  processedFiles: number;
  originalBytes: number;
  outputBytes: number;
  savedPercent: number;
  namingPattern: string;
  createdAt: string;
  items?: BatchJobItem[];
}

export interface BatchResultPayload {
  job: BatchJob;
  items: ProcessedBatchItem[];
  failedItems?: FailedBatchItem[];
  webhookDispatched?: boolean;
  zipFilename: string;
  zipSize: number;
  zipBase64: string;
}

export interface DashboardStats {
  storageMode: string;
  totalJobs: number;
  totalFiles: number;
  totalPresets: number;
  totalWebhookDispatches: number;
  totalOriginalMB: number;
  totalOutputMB: number;
  savedMB: number;
  avgSavedPercent: number;
  byType: {
    IMAGE_BATCH: number;
    PDF_BATCH: number;
    N8N_AUTO: number;
  };
  recentJobs: BatchJob[];
}

export interface WebhookConfig {
  id: string;
  name: string;
  targetUrl: string;
  secret: string;
  hasSecret?: boolean;
  secretHint?: string;
  enabled: boolean;
  events: string;
  updatedAt: string;
}

export interface WebhookLog {
  id: string;
  event: string;
  targetUrl: string;
  statusCode: number;
  success: boolean;
  durationMs: number;
  payloadJson: string;
  responseBody: string;
  createdAt: string;
}

export interface UploadedPreviewFile {
  id: string;
  file: File;
  previewUrl: string;
}
