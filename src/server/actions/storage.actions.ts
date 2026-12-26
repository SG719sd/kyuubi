'use server';

import path from 'node:path';
import { StorageService } from '@/server/services/storage.service';
import { requireHubAdmin } from '@/server/auth/guards';

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_IMAGE_MIMES = new Set([
  'image/webp',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/gif',
]);
const ALLOWED_FOLDERS = new Set([
  'logo',
  'banner',
  'piatti',
  'prodotti',
  'servizi',
  'professionisti',
]);
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SAFE_FILENAME_REGEX = /^[a-zA-Z0-9._-]+\.(webp|png|jpe?g|gif)$/i;

function detectImageMime(bytes: Uint8Array): string | null {
  if (bytes.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }

  // GIF: GIF87a / GIF89a
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return 'image/gif';
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }

  return null;
}

function parseAndValidateHubStoragePath(rawPath: string): { hubId: string; cleanPath: string } {
  if (!rawPath || typeof rawPath !== 'string') {
    throw new Error('Percorso di destinazione non valido.');
  }
  if (rawPath.includes('\\') || rawPath.includes('..') || rawPath.includes('\0')) {
    throw new Error('Percorso file non consentito.');
  }

  const clean = path.posix.normalize(rawPath.trim()).replace(/^\/+/, '');
  const parts = clean.split('/');

  if (parts.length !== 3) {
    throw new Error('Struttura del percorso storage non valida.');
  }

  const [hubId, folder, filename] = parts;

  if (!UUID_REGEX.test(hubId)) {
    throw new Error('ID Hub nel percorso storage non valido.');
  }
  if (!ALLOWED_FOLDERS.has(folder)) {
    throw new Error('Cartella di destinazione non consentita.');
  }
  if (!SAFE_FILENAME_REGEX.test(filename)) {
    throw new Error('Nome file o estensione non consentita.');
  }

  return { hubId, cleanPath: `${hubId}/${folder}/${filename}` };
}

/**
 * Server action per il caricamento sicuro di file e immagini su Supabase Storage.
 * Verifica autenticazione, permessi Admin sull'Hub target, MIME type, firma binaria, dimensione e path confinement.
 */
export async function uploadMediaAction(formData: FormData): Promise<{
  success: boolean;
  url?: string;
  error?: string;
}> {
  try {
    const file = formData.get('file') as File | null;
    const storagePath = formData.get('storagePath') as string | null;

    if (!file || !storagePath) {
      return { success: false, error: 'File o percorso di destinazione non fornito.' };
    }

    const { hubId, cleanPath } = parseAndValidateHubStoragePath(storagePath);

    // Verifica autorizzazione sull'Hub proprietario del path
    await requireHubAdmin(hubId);

    if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
      return {
        success: false,
        error: 'Dimensione file non valida (massimo 2 MB consentiti).',
      };
    }

    const declaredMime = (file.type || 'image/webp').toLowerCase();
    if (!ALLOWED_IMAGE_MIMES.has(declaredMime)) {
      return {
        success: false,
        error: 'Formato immagine non consentito. Usa WebP, PNG, JPEG o GIF.',
      };
    }

    const arrayBuffer = await file.arrayBuffer();
    const detectedMime = detectImageMime(new Uint8Array(arrayBuffer));
    if (!detectedMime) {
      return {
        success: false,
        error: 'Il contenuto del file non corrisponde a un formato immagine valido (WebP, PNG, JPEG o GIF).',
      };
    }

    const result = await StorageService.uploadFile(cleanPath, arrayBuffer, detectedMime);

    if (result.error) {
      return { success: false, error: result.error };
    }

    return { success: true, url: result.url };
  } catch (err: any) {
    console.error('[uploadMediaAction] Errore:', err);
    return {
      success: false,
      error: err.message || 'Errore durante il caricamento del file.',
    };
  }
}

/**
 * Server action per la cancellazione sicura di un file dallo storage.
 * Verifica che il chiamante sia Admin dell'Hub proprietario della risorsa.
 */
export async function deleteMediaAction(filePathOrUrl: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const extracted = StorageService.extractStoragePath(filePathOrUrl);
    const { hubId, cleanPath } = parseAndValidateHubStoragePath(extracted);

    await requireHubAdmin(hubId);

    const ok = await StorageService.deleteFile(cleanPath);
    return { success: ok };
  } catch (err: any) {
    console.error('[deleteMediaAction] Errore:', err);
    return { success: false, error: err.message };
  }
}

