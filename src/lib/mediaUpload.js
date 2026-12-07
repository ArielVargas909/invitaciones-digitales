import { supabase } from './supabase.js';

export const MEDIA_BUCKET = 'invitation-media';
export const MAX_PHOTO_DIMENSION = 1600;
export const MAX_IMAGE_BYTES = 200 * 1024; // 200 KB máx. por foto en galería (plan gratis)
export const MAX_RECEIPT_BYTES = 1024 * 1024; // 1 MB máx. por comprobante
export const MAX_RAW_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB límite duro de entrada
export const MAX_AUDIO_BYTES = 5 * 1024 * 1024; // 5 MB (solo si el bucket admite audio)

export const MAX_PHOTOS_INTERACTIVA = 6;
export const MAX_PHOTOS_PREMIUM = 8;

export const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
export const ALLOWED_AUDIO_TYPES = new Set(['audio/mpeg', 'audio/mp4', 'audio/ogg', 'audio/wav']);

/**
 * Devuelve el tope de fotos permitido según paquete o cupo de invitados:
 * - Interactiva / borrador estándar: 6 fotos
 * - Premium / A medida (> 100 invitados): 8 fotos
 */
export function getMaxPhotosLimit({ packageId = null, maxGuests = null } = {}) {
  if (packageId === 'premium' || packageId === 'a-medida') return MAX_PHOTOS_PREMIUM;
  if (typeof maxGuests === 'number' && maxGuests > 100) return MAX_PHOTOS_PREMIUM;
  return MAX_PHOTOS_INTERACTIVA;
}

/**
 * Calcula las nuevas dimensiones proporcionales sin deformar ni agrandar imágenes pequeñas.
 */
export function computeFitDimensions(width, height, maxDimension = MAX_PHOTO_DIMENSION) {
  if (!width || !height) return { width: maxDimension, height: maxDimension };
  const largest = Math.max(width, height);
  if (largest <= maxDimension) return { width, height };
  const scale = maxDimension / largest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('No pudimos leer la imagen seleccionada. Verifica que no esté dañada.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

function formatLimitLabel(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

/**
 * Valida y comprime una imagen en el navegador a WebP antes de subirla a Storage.
 * - Rechaza formatos distintos de JPG/PNG/WebP o archivos mayores a 15 MB.
 * - Redimensiona a máx. 1600 px y comprime progresivamente en WebP hasta <= maxBytes
 *   (200 KB por defecto para fotos de invitación; 1 MB para comprobantes).
 * - Si no logra reducirla por debajo del límite (o no hay Canvas disponible),
 *   se rechaza explícitamente con un mensaje claro en español.
 */
export async function compressImageInBrowser(
  file,
  {
    maxDimension = MAX_PHOTO_DIMENSION,
    maxBytes = MAX_IMAGE_BYTES,
    targetBytes = Math.round(maxBytes * 0.9),
    encoder = null, // permite inyectar un codificador en tests unitarios sin DOM
  } = {}
) {
  const limitLabel = formatLimitLabel(maxBytes);

  if (!file || !ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Formato no permitido. Sube únicamente imágenes JPG, PNG o WebP.');
  }

  if (file.size > MAX_RAW_IMAGE_BYTES) {
    throw new Error('La imagen supera los 15 MB permitidos. Reduce su tamaño antes de subirla.');
  }

  // Ruta inyectable para pruebas automatizadas en Node (sin Canvas real)
  if (typeof encoder === 'function') {
    const qualities = [0.82, 0.7, 0.58, 0.45, 0.35];
    for (const q of qualities) {
      const candidate = await encoder(file, { maxDimension, quality: q, mime: 'image/webp' });
      if (candidate && candidate.size <= targetBytes) return candidate;
      if (candidate && candidate.size <= maxBytes && q === qualities[qualities.length - 1]) {
        return candidate;
      }
    }
    throw new Error(
      `La imagen supera el máximo de ${limitLabel} incluso después de comprimirla a WebP. Usa una foto más ligera.`
    );
  }

  // Si ya es WebP y cumple el límite final, se mantiene tal cual
  if (file.type === 'image/webp' && file.size <= maxBytes) {
    return file;
  }

  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    if (file.size > maxBytes) {
      throw new Error(
        `La imagen supera el máximo de ${limitLabel} y no se pudo comprimir en este entorno.`
      );
    }
    return file;
  }

  const img = await loadImageElement(file);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;

  // Intentamos primero al tamaño máximo pedido (1600 px) y, si sigue superando el tope,
  // reducimos suavemente la resolución para cumplir <= 200 KB en WebP sin fallar fotos pesadas.
  const dimensionSteps = [maxDimension, Math.min(maxDimension, 1280), Math.min(maxDimension, 960)];
  const uniqueDims = [...new Set(dimensionSteps)].filter((d) => d > 0);
  const qualities = [0.82, 0.72, 0.62, 0.52, 0.42, 0.34];

  let bestBlob = null;

  for (const dim of uniqueDims) {
    const { width, height } = computeFitDimensions(srcW, srcH, dim);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('No pudimos inicializar el compresor de imágenes del navegador.');
    }
    ctx.drawImage(img, 0, 0, width, height);

    for (const q of qualities) {
      const blob = await canvasToBlob(canvas, 'image/webp', q);
      if (!blob) continue;
      if (!bestBlob || blob.size < bestBlob.size) {
        bestBlob = blob;
      }
      if (blob.size <= targetBytes) {
        return blob;
      }
    }

    if (bestBlob && bestBlob.size <= maxBytes) {
      return bestBlob;
    }
  }

  if (bestBlob && bestBlob.size <= maxBytes) {
    return bestBlob;
  }

  throw new Error(
    `La imagen sigue superando el máximo de ${limitLabel} tras comprimirla a WebP. Usa una imagen más ligera o recórtala antes de subirla.`
  );
}

/**
 * Comprime y valida un comprobante de pago (JPG, PNG o WebP, máximo 1 MB tras compresión).
 */
export async function compressReceiptInBrowser(file, options = {}) {
  if (!file || !ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Formato de comprobante no válido. Sube una captura en JPG, PNG o WebP (máx. 1 MB).');
  }
  return compressImageInBrowser(file, {
    maxDimension: MAX_PHOTO_DIMENSION,
    maxBytes: MAX_RECEIPT_BYTES,
    targetBytes: 850 * 1024,
    ...options,
  });
}

export function validateAudioFile(file) {
  if (!file || !ALLOWED_AUDIO_TYPES.has(file.type)) {
    throw new Error('Formato de audio no permitido. Usa MP3, OGG, M4A o WAV.');
  }
  if (file.size > MAX_AUDIO_BYTES) {
    throw new Error('El archivo de audio supera el máximo permitido.');
  }
  return true;
}

/**
 * Comprime la imagen en el navegador a WebP (<= 200 KB, máx. 1600 px) y la sube a Storage.
 */
export async function uploadInvitationImage(userId, invitationId, file) {
  if (!supabase) throw new Error('Supabase no está configurado.');
  const compressed = await compressImageInBrowser(file);
  const ext = compressed.type === 'image/jpeg' ? 'jpg' : 'webp';
  const filePath = `${userId}/${invitationId}/photos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(filePath, compressed, {
    contentType: compressed.type || 'image/webp',
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) {
    throw new Error(
      error.message?.toLowerCase().includes('size')
        ? 'La imagen excede el tamaño máximo permitido por el servidor (1 MB).'
        : error.message || 'No pudimos subir la foto. Intenta nuevamente.'
    );
  }

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(filePath);
  return {
    publicUrl: data.publicUrl,
    originalBytes: file.size,
    uploadedBytes: compressed.size,
    path: filePath,
  };
}

/**
 * Valida y sube un archivo de audio bajo `<userId>/<invitationId>/music/`.
 */
export async function uploadInvitationAudio(userId, invitationId, file) {
  if (!supabase) throw new Error('Supabase no está configurado.');
  validateAudioFile(file);

  const extMap = { 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/ogg': 'ogg', 'audio/wav': 'wav' };
  const ext = extMap[file.type] || 'mp3';
  const filePath = `${userId}/${invitationId}/music/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(filePath, file, {
    contentType: file.type,
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) {
    throw new Error(
      'La subida directa de audio está desactivada en el plan gratuito (límite 1 MB solo imágenes). Puedes pegar un enlace directo HTTPS de tu canción.'
    );
  }

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(filePath);
  return {
    publicUrl: data.publicUrl,
    uploadedBytes: file.size,
    path: filePath,
  };
}
