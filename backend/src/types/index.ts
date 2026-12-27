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
export type JobType = 'IMAGE_BATCH' | 'PDF_BATCH' | 'N8N_AUTO';
export type JobStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'PARTIAL' | 'FAILED';

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  role: string;
  apiKey: string;
  createdAt: string;
}

export interface WatermarkPresetRecord {
  id: string;
  userId?: string | null;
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

export interface MediaItemRecord {
  id: string;
  jobId: string;
  originalName: string;
  outputName: string;
  mimeType: string;
  originalSize: number;
  outputSize: number;
  dimensions: string;
  status: string;
}

export interface BatchJobRecord {
  id: string;
  userId?: string | null;
  presetId?: string | null;
  jobType: JobType;
  status: JobStatus;
  presetName: string;
  totalFiles: number;
  processedFiles: number;
  originalBytes: number;
  outputBytes: number;
  savedPercent: number;
  namingPattern: string;
  createdAt: string;
  completedAt?: string | null;
  items: MediaItemRecord[];
}

export interface WebhookConfigRecord {
  id: string;
  name: string;
  targetUrl: string;
  secret: string;
  enabled: boolean;
  events: string;
  updatedAt: string;
}

export interface WebhookConfigPublic {
  id: string;
  name: string;
  targetUrl: string;
  secret: string;
  hasSecret: boolean;
  secretHint: string;
  enabled: boolean;
  events: string;
  updatedAt: string;
}

export interface WebhookLogRecord {
  id: string;
  configId?: string | null;
  event: string;
  targetUrl: string;
  statusCode: number;
  success: boolean;
  durationMs: number;
  payloadJson: string;
  responseBody: string;
  createdAt: string;
}

export interface ImageProcessOptions {
  watermarkType: WatermarkType;
  watermarkText: string;
  logoBuffer?: Buffer;
  logoScale?: number;
  position: WatermarkPosition;
  opacity: number;
  fontSize: number;
  rotation: number;
  color: string;
  targetWidth?: number;
  targetHeight?: number;
  fitMode: FitMode;
  outputFormat: OutputFormat;
  quality: number;
}

export interface PdfProcessOptions {
  watermarkText: string;
  opacity: number;
  fontSize: number;
  rotation: number;
  color: string;
  pageRange: string; // "all" | "first" | "last" | "1-3,5"
  includeFooter: boolean;
  footerBrand: string;
}
