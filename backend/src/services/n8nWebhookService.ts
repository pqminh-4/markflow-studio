import { store } from '../config/store';
import type { WebhookLogRecord } from '../types';

export interface WebhookDispatchPayload {
  event: string;
  timestamp: string;
  source: string;
  data: Record<string, unknown>;
}

export async function dispatchN8nWebhook(
  event: string,
  data: Record<string, unknown>,
  overrideUrl?: string
): Promise<WebhookLogRecord | null> {
  const config = await store.getWebhookConfig();
  const targetUrl = (overrideUrl || config.targetUrl || '').trim();

  if (!targetUrl || (!overrideUrl && !config.enabled)) {
    return null;
  }

  const payload: WebhookDispatchPayload = {
    event,
    timestamp: new Date().toISOString(),
    source: 'markflow-studio',
    data,
  };

  const startedAt = Date.now();
  let statusCode = 0;
  let success = false;
  let responseBody = '';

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
