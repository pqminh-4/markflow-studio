import dns from 'dns';
import net from 'net';
import { env } from '../config/env';

export interface UrlValidationResult {
  valid: boolean;
  reason?: string;
}

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split('.').map((n) => parseInt(n, 10));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true; // link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a >= 224) return true; // multicast/reserved
  return false;
}

function isPrivateIpv6(ip: string): boolean {
  const lower = ip.toLowerCase();
  if (lower === '::1' || lower === '::') return true;
  if (lower.startsWith('fc') || lower.startsWith('fd')) return true; // ULA
  if (lower.startsWith('fe8') || lower.startsWith('fe9') || lower.startsWith('fea') || lower.startsWith('feb')) {
    return true; // link-local
  }
  if (lower.startsWith('::ffff:')) {
    const mapped = lower.slice(7);
    if (net.isIPv4(mapped)) return isPrivateIpv4(mapped);
  }
  return false;
}

function isBlockedIp(ip: string): boolean {
  if (net.isIPv4(ip)) return isPrivateIpv4(ip);
  if (net.isIPv6(ip)) return isPrivateIpv6(ip);
  return true;
}

export async function validateWebhookUrl(
  rawUrl: string,
  options: { checkDns?: boolean } = {}
): Promise<UrlValidationResult> {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, reason: 'URL Webhook không được để trống.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, reason: 'URL Webhook không đúng định dạng hợp lệ.' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      reason: 'Chỉ cho phép giao thức HTTP hoặc HTTPS cho Webhook URL.',
    };
  }

  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!host) {
    return { valid: false, reason: 'Thiếu hostname trong Webhook URL.' };
  }

  if (env.webhookAllowedHosts.includes(host)) {
    return { valid: true };
  }

  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal'
  ) {
    return {
      valid: false,
      reason: `Hostname nội bộ "${host}" bị chặn bởi cơ chế chống SSRF.`,
    };
  }

  if (net.isIP(host) !== 0) {
    if (isBlockedIp(host)) {
      return {
        valid: false,
        reason: `Địa chỉ IP nội bộ/metadata "${host}" bị chặn bởi cơ chế chống SSRF.`,
      };
    }
    return { valid: true };
  }

  if (options.checkDns) {
    try {
      const addresses = await dns.promises.lookup(host, { all: true });
      for (const addr of addresses) {
        if (isBlockedIp(addr.address)) {
          return {
            valid: false,
            reason: `Tên miền "${host}" phân giải về IP nội bộ (${addr.address}) — bị chặn chống SSRF.`,
          };
        }
      }
    } catch {
      // Unresolvable host will be safely handled as unreachable by fetch
    }
  }

  return { valid: true };
}
