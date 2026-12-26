import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'markflow-studio-cmp186-secret-key',
  databaseUrl: process.env.DATABASE_URL || '',
  n8nWebhookUrl:
    process.env.N8N_WEBHOOK_URL ||
    'http://n8n:5678/webhook/markflow-job-completed',
  defaultApiKey: process.env.DEFAULT_API_KEY || 'mf_live_hutech_nhom7_2026',
  corsOrigin: process.env.CORS_ORIGIN || '*',
};
