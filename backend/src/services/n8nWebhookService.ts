import { store } from '../config/store';
import { validateWebhookUrl } from '../utils/urlSecurity';
import type { WebhookLogRecord } from '../types';

export interface WebhookDispatchPayload {
  event: string;
  timestamp: string;
  source: string;
  data: Record<string, unknown>;
}

function isEventSubscribed(eventsCsv: string, event: string): boolean {
  if (event === 'webhook.test') return true;
  const subscribed = (eventsCsv || '')
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);
  return subscribed.includes(event);
}

export async function isWebhookEligible(event: string): Promise<boolean> {
  const config = await store.getWebhookConfig();
  const targetUrl = (config.targetUrl || '').trim();
  if (!targetUrl || !config.enabled) return false;
  if (!isEventSubscribed(config.events, event)) return false;
  const check = await validateWebhookUrl(targetUrl);
  return check.valid;
}

export async function dispatchN8nWebhook(
  event: string,
  data: Record<string, unknown>,
  overrideUrl?: string
): Promise<WebhookLogRecord | null> {
  const config = await store.getWebhookConfig();
  const targetUrl = (overrideUrl || config.targetUrl || '').trim();

  if (!targetUrl) {
    return null;
  }

  if (!overrideUrl && (!config.enabled || !isEventSubscribed(config.events, event))) {
    return null;
  }

  const urlCheck = await validateWebhookUrl(targetUrl, { checkDns: true });
  if (!urlCheck.valid) {
    return store.addWebhookLog({
      configId: config.id,
      event,
      targetUrl,
      statusCode: 400,
      success: false,
      durationMs: 0,
      payloadJson: JSON.stringify({ event, data }),
      responseBody: urlCheck.reason || 'Webhook URL bị chặn bởi cơ chế bảo mật SSRF.',
    });
  }

  const payload: WebhookDispatchPayload = {
    event,
    timestamp: new Date().toISOString(),
    source: 'markflow-studio',
    data,
  };

  const startedAt = Date.now();
  let statusCode: number;
  let success: boolean;
  let responseBody: string;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-MarkFlow-Event': event,
        'X-MarkFlow-Secret': config.secret || '',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timer);
    statusCode = res.status;
    success = res.ok;
    responseBody = (await res.text()).slice(0, 500);
  } catch (err) {
    statusCode = 503;
    success = false;
    responseBody =
      err instanceof Error
        ? `Webhook endpoint unreachable (${err.message})`
        : 'Webhook dispatch error';
  }

  const durationMs = Date.now() - startedAt;

  return store.addWebhookLog({
    configId: config.id,
    event,
    targetUrl,
    statusCode,
    success,
    durationMs,
    payloadJson: JSON.stringify(payload),
    responseBody,
  });
}
