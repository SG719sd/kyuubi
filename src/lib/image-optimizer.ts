export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
// Limite raw per invio Base64 in Server Action (~1.87 MB codificato, sotto il tetto di 2 MB)
export const MAX_INLINE_LOGO_BYTES = 1_400_000;
export const MAX_INLINE_BANNER_BYTES = 1_000_000;

const MIN_COMPRESS_DIMENSION = 200;

function renderCanvasToWebP(
  img: HTMLImageElement,
  width: number,
  height: number,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error("Impossibile creare il contesto canvas per l'immagine."));
      return;
    }

    ctx.drawImage(img, 0, 0, width, height);

    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Errore durante la conversione in WebP.'));
        }
      },
      'image/webp',
      quality
    );
  });
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
    };

    reader.onerror = (err) => reject(err);
  });
}

/**
 * Ridimensiona e converte un file immagine in formato WebP lato client.
 * Se il file risultante supera maxBytes, riduce progressivamente qualità e dimensioni fino al limite.
 */
export async function compressAndConvertToWebP(
  file: File,
  maxWidth = 800,
  maxHeight = 800,
  quality = 0.82,
  maxBytes = MAX_IMAGE_SIZE_BYTES
): Promise<Blob> {
  const img = await loadImageFromFile(file);

  let { width, height } = img;

  // Calcolo ridimensionamento proporzionale iniziale
  if (width > maxWidth || height > maxHeight) {
    if (width > height) {
      height = Math.round((height * maxWidth) / width);
      width = maxWidth;
    } else {
      width = Math.round((width * maxHeight) / height);
      height = maxHeight;
    }
  }

  const qualitySteps = Array.from(
    new Set([quality, 0.72, 0.6, 0.48, 0.36].filter((q) => q <= quality))
  ).sort((a, b) => b - a);

  let currentWidth = width;
  let currentHeight = height;

  for (let round = 0; round < 4; round++) {
    const qualities = round === 0 ? qualitySteps : [0.6, 0.48, 0.36];

    for (const q of qualities) {
      const blob = await renderCanvasToWebP(img, currentWidth, currentHeight, q);
      if (blob.size <= maxBytes) {
        return blob;
      }
    }

    const nextWidth = Math.max(MIN_COMPRESS_DIMENSION, Math.round(currentWidth * 0.75));
    const nextHeight = Math.max(MIN_COMPRESS_DIMENSION, Math.round(currentHeight * 0.75));
    if (nextWidth === currentWidth && nextHeight === currentHeight) {
      break;
    }
    currentWidth = nextWidth;
    currentHeight = nextHeight;
  }

  throw new Error(
    "L'immagine è troppo pesante anche dopo la compressione (massimo 2 MB). Prova con un'immagine più leggera."
  );
}


/* 

Come riutilizzare il compressore WebP per Piatti, Prodotti e Servizi:
In futuro, quando caricherai immagini per piatti o prodotti, ti basterà riutilizzare la funzione compressAndConvertToWebP:


import { compressAndConvertToWebP } from '@/lib/image-optimizer';

// Esempio per upload piatto (es. max 1200x1200px)
const webpBlob = await compressAndConvertToWebP(file, 1200, 1200, 0.85);
const filePath = `${hubId}/piatti/${Date.now()}-piatto.webp`;

await supabase.storage
  .from('hubs_media')
  .upload(filePath, webpBlob, { contentType: 'image/webp' });

*/