import { isIP } from 'node:net';

const MAX_IP_LENGTH = 45;
const FALLBACK_IP = 'unknown';

function cleanIpCandidate(raw: string | null | undefined): string | null {
  if (!raw) return null;

  let value = raw.trim();
  if (!value) return null;

  // Rimuove eventuali virgolette (es. header RFC 7239 Forwarded)
  value = value.replace(/^"+|"+$/g, '').trim();

  // Gestisce IPv6 tra parentesi quadre con eventuale porta: [2001:db8::1]:443
  if (value.startsWith('[')) {
    const closeIdx = value.indexOf(']');
    if (closeIdx > 1) {
      value = value.slice(1, closeIdx);
    }
  } else if (value.includes(':') && value.indexOf(':') === value.lastIndexOf(':')) {
    // Gestisce IPv4 con porta: 203.0.113.1:54321
    const hostPart = value.split(':')[0];
    if (isIP(hostPart) === 4) {
      value = hostPart;
    }
  }

  // Normalizza IPv4-mapped IPv6 (es. ::ffff:203.0.113.1 -> 203.0.113.1)
  if (value.toLowerCase().startsWith('::ffff:')) {
    const mappedV4 = value.slice(7);
    if (isIP(mappedV4) === 4) {
      value = mappedV4;
    }
  }

  if (value.length === 0 || value.length > MAX_IP_LENGTH) {
    return null;
  }

  return isIP(value) !== 0 ? value : null;
}

function parseForwardedHeader(headerValue: string | null): string | null {
  if (!headerValue) return null;

  const entries = headerValue.split(',');
  for (const entry of entries) {
    const parts = entry.split(';');
    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed.toLowerCase().startsWith('for=')) {
        const candidate = cleanIpCandidate(trimmed.slice(4));
        if (candidate) return candidate;
      }
    }
  }

  return null;
}

/**
 * Estrae e valida l'indirizzo IP reale del client dagli header HTTP standard,
 * rispettando il vincolo DB char_length(ip_address) <= 45.
 */
export function extractClientIp(headersLike: Headers): string {
  const singleValueHeaders = [
    'cf-connecting-ip',
    'true-client-ip',
    'x-vercel-forwarded-for',
    'x-real-ip',
  ];

  for (const headerName of singleValueHeaders) {
    const candidate = cleanIpCandidate(headersLike.get(headerName));
    if (candidate) return candidate;
  }

  const forwardedFor = headersLike.get('x-forwarded-for');
  if (forwardedFor) {
    const parts = forwardedFor.split(',');
    for (const part of parts) {
      const candidate = cleanIpCandidate(part);
      if (candidate) return candidate;
    }
  }

  const rfc7239 = parseForwardedHeader(headersLike.get('forwarded'));
  if (rfc7239) return rfc7239;

  return FALLBACK_IP;
}

/**
 * Valida un IP già salvato (es. in user_metadata) prima della persistenza su DB.
 */
export function sanitizeStoredIp(raw: unknown, fallback = FALLBACK_IP): string {
  if (typeof raw === 'string') {
    const cleaned = cleanIpCandidate(raw);
    if (cleaned) return cleaned;
  }
  const cleanedFallback = cleanIpCandidate(fallback);
  return cleanedFallback ?? FALLBACK_IP;
}
