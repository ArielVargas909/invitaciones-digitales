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
export const ALLOWED_AUDIO_TYPES = new Set(['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/ogg', 'audio/wav', 'audio/x-wav']);

const AUDIO_BY_EXT = { mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', wav: 'audio/wav' };
const IMAGE_BY_EXT = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const extOf = (file) => String(file?.name || '').split('.').pop().toLowerCase();

/** Algunos celulares Android envían el archivo sin tipo: lo deducimos por la extensión. */
function withType(file, byExt) {
  if (!file || file.type) return file;
  const type = byExt[extOf(file)];
  return type ? new File([file], file.name, { type }) : file;
}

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

/** Secciones extra (texto, lista de nombres o fotos) que el cliente puede agregar según su paquete. */
export const MAX_EXTRA_SECTIONS_BY_PACKAGE = { basica: 2, interactiva: 4, premium: 8 };

/**
 * Tope de secciones extra según paquete o cupo de invitados (mismo criterio que las fotos):
 * - Básica (hasta 50 invitados): 2
 * - Interactiva / borrador estándar: 4
 * - Premium / A medida (> 100 invitados): 8
 */
export function getMaxExtraSections({ packageId = null, maxGuests = null } = {}) {
  if (packageId === 'premium' || packageId === 'a-medida') return MAX_EXTRA_SECTIONS_BY_PACKAGE.premium;
  if (packageId === 'basica') return MAX_EXTRA_SECTIONS_BY_PACKAGE.basica;
  if (packageId === 'interactiva') return MAX_EXTRA_SECTIONS_BY_PACKAGE.interactiva;
  if (typeof maxGuests === 'number' && maxGuests > 100) return MAX_EXTRA_SECTIONS_BY_PACKAGE.premium;
  if (typeof maxGuests === 'number' && maxGuests <= 50) return MAX_EXTRA_SECTIONS_BY_PACKAGE.basica;
  return MAX_EXTRA_SECTIONS_BY_PACKAGE.interactiva;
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
  file = withType(file, IMAGE_BY_EXT);

  if (!file || !ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Formato no permitido. Sube una foto (JPG o PNG), no un video ni un documento.');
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
      `La imagen supera el máximo de ${limitLabel} incluso después de achicarla. Usa una foto más ligera.`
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
  const dimensionSteps = [
    maxDimension,
    Math.min(maxDimension, 1280),
    Math.min(maxDimension, 960),
    Math.min(maxDimension, 720),
  ];
  const uniqueDims = [...new Set(dimensionSteps)].filter((d) => d > 0);
  const qualities = [0.82, 0.72, 0.62, 0.52, 0.42, 0.34];
  // Safari (iPhone/Mac antiguos) no sabe generar WebP: devuelve PNG, que pesa demasiado.
  // Si eso pasa usamos JPEG, que todos los navegadores comprimen bien.
  let outputType = 'image/webp';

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
      let blob = await canvasToBlob(canvas, outputType, q);
      if (blob && outputType === 'image/webp' && blob.type !== 'image/webp') {
        outputType = 'image/jpeg';
        blob = await canvasToBlob(canvas, outputType, q);
      }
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
    `La imagen sigue superando el máximo de ${limitLabel} incluso después de achicarla. Usa una foto más ligera o recórtala antes de subirla.`
  );
}

/**
 * Comprime y valida un comprobante de pago (JPG, PNG o WebP, máximo 1 MB tras compresión).
 */
export async function compressReceiptInBrowser(file, options = {}) {
  if (!file || !ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('El comprobante debe ser una foto o captura de pantalla (máx. 1 MB).');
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
    throw new Error('La canción supera los 5 MB. Usa un MP3 más liviano (128 kbps) o recórtala.');
  }
  return true;
}

/** Evita que una subida colgada deje el botón en "Subiendo..." para siempre. */
function withTimeout(promise, ms, what) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`La subida de ${what} tardó demasiado. Revisa tu conexión e intenta de nuevo.`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/**
 * Traduce los errores de Supabase Storage a mensajes claros en español.
 */
export function storageErrorMessage(error, what = 'el archivo') {
  const raw = String(error?.message || error?.error || '').toLowerCase();
  if (raw.includes('bucket not found')) {
    return `No se pudo subir ${what}: falta crear el espacio de archivos "invitation-media" en Supabase (ejecuta la migración de Storage).`;
  }
  if (raw.includes('mime') || raw.includes('not supported') || raw.includes('invalid_mime')) {
    return `No se pudo subir ${what}: el servidor todavía no acepta este tipo de archivo (ejecuta la migración 20261214000100_media_bucket_audio.sql en Supabase).`;
  }
  if (raw.includes('size') || raw.includes('too large') || raw.includes('payload')) {
    return `No se pudo subir ${what}: supera el tamaño máximo que acepta el servidor.`;
  }
  if (raw.includes('row-level security') || raw.includes('unauthorized') || raw.includes('jwt') || raw.includes('403')) {
    return `No se pudo subir ${what}: tu sesión no tiene permiso. Cierra sesión, vuelve a entrar e intenta de nuevo.`;
  }
  return `No pudimos subir ${what}. ${error?.message || 'Intenta nuevamente.'}`;
}

/**
 * Comprime la imagen en el navegador a WebP (<= 200 KB, máx. 1600 px) y la sube a Storage.
 */
export async function uploadInvitationImage(userId, invitationId, file) {
  if (!supabase) throw new Error('No pudimos conectar con el servidor. Revisa tu internet e intenta de nuevo.');
  const compressed = await compressImageInBrowser(file);
  const ext = compressed.type === 'image/jpeg' ? 'jpg' : 'webp';
  const filePath = `${userId}/${invitationId}/photos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await withTimeout(
    supabase.storage.from(MEDIA_BUCKET).upload(filePath, compressed, {
      contentType: compressed.type || 'image/webp',
      cacheControl: '31536000',
      upsert: false,
    }),
    60000,
    'la foto'
  );
  if (error) throw new Error(storageErrorMessage(error, 'la foto'));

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
  if (!supabase) throw new Error('No pudimos conectar con el servidor. Revisa tu internet e intenta de nuevo.');
  file = withType(file, AUDIO_BY_EXT);
  validateAudioFile(file);

  const extMap = { 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/x-wav': 'wav' };
  const ext = extMap[file.type] || 'mp3';
  const filePath = `${userId}/${invitationId}/music/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await withTimeout(
    supabase.storage.from(MEDIA_BUCKET).upload(filePath, file, {
      contentType: file.type,
      cacheControl: '31536000',
      upsert: false,
    }),
    120000,
    'la música'
  );
  if (error) throw new Error(storageErrorMessage(error, 'la música'));

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(filePath);
  return {
    publicUrl: data.publicUrl,
    uploadedBytes: file.size,
    path: filePath,
  };
}
