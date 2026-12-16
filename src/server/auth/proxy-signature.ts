import crypto from 'node:crypto';

const globalForProxySecret = globalThis as typeof globalThis & {
  __kyuubiProxyHmacSecret?: string;
};

function getProxySecret(): string {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return process.env.SUPABASE_SERVICE_ROLE_KEY;
  }
  if (!globalForProxySecret.__kyuubiProxyHmacSecret) {
    globalForProxySecret.__kyuubiProxyHmacSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalForProxySecret.__kyuubiProxyHmacSecret;
}

export interface ProxyContextSignaturePayload {
  userId: string;
  hubId: string;
  hubSlug: string;
  profId: number;
  admin: boolean;
}

function buildSigningMessage(payload: ProxyContextSignaturePayload): string {
  return `${payload.userId}:${payload.hubId}:${payload.hubSlug}:${payload.profId}:${payload.admin ? '1' : '0'}`;
}

export function signProxyContext(payload: ProxyContextSignaturePayload): string {
  const secret = getProxySecret();
  return crypto
    .createHmac('sha256', secret)
    .update(buildSigningMessage(payload))
    .digest('hex');
}

export function verifyProxyContext(
  payload: ProxyContextSignaturePayload,
  signature: string | null
): boolean {
  if (!signature || !/^[a-f0-9]{64}$/i.test(signature)) {
    return false;
  }
  const expected = signProxyContext(payload);
  try {
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expected, 'hex')
    );
  } catch {
    return false;
  }
}
