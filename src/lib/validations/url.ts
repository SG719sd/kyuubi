import { z } from 'zod';

/**
 * Verifica che una stringa URL utilizzi esclusivamente protocollo http: o https:.
 */
export function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Restituisce un URL http/https sicuro oppure null se il protocollo non è consentito.
 */
export function sanitizeHttpUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return isSafeHttpUrl(trimmed) ? trimmed : null;
}

/**
 * Schema Zod riutilizzabile per URL opzionali sicuri (solo http:// o https://).
 */
export function optionalSafeHttpUrlSchema(maxLength = 500, errorMsg = 'URL non valido (ammessi solo http/https)') {
  return z
    .string()
    .max(maxLength)
    .refine((val) => val.trim() === '' || isSafeHttpUrl(val), { message: errorMsg })
    .nullable()
    .optional();
}
