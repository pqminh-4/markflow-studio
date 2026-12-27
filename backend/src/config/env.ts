import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const defaultAllowedHosts =
  nodeEnv === 'production' ? '' : 'n8n,localhost,127.0.0.1';

const webhookAllowedHosts = (
  process.env.WEBHOOK_ALLOWED_HOSTS ?? defaultAllowedHosts
)
  .split(',')
  .map((h) => h.trim().toLowerCase())
  .filter(Boolean);

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv,
  jwtSecret: process.env.JWT_SECRET || 'markflow-studio-cmp186-secret-key',
  databaseUrl: process.env.DATABASE_URL || '',
  n8nWebhookUrl:
    process.env.N8N_WEBHOOK_URL ||
    'http://n8n:5678/webhook/markflow-job-completed',
  defaultApiKey: process.env.DEFAULT_API_KEY || 'mf_live_hutech_nhom7_2026',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  webhookAllowedHosts,
};

if (
  env.nodeEnv === 'production' &&
  env.jwtSecret === 'markflow-studio-cmp186-secret-key'
) {
  console.warn(
    '[MarkFlow Security] Đang dùng JWT_SECRET mặc định ở môi trường production — hãy cấu hình biến môi trường JWT_SECRET riêng.'
  );
}
