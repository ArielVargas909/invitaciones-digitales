import { supabase } from './supabase';

export const MEDIA_BUCKET = 'invitation-media';
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB límite final tras compresión
export const MAX_RAW_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB límite duro de entrada
export const MAX_AUDIO_BYTES = 5 * 1024 * 1024; // 5 MB para música de fondo

export const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
export const ALLOWED_AUDIO_TYPES = new Set(['audio/mpeg', 'audio/mp4', 'audio/ogg', 'audio/wav']);

/**
 * Calcula las nuevas dimensiones proporcionales sin deformar ni agrandar imágenes pequeñas.
 */
export function computeFitDimensions(width, height, maxDimension = 1600) {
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
      reject(new Error('No pudimos leer la imagen seleccionada.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

/**
 * Valida y comprime una imagen en el navegador antes de subirla a Storage.
 * - Rechaza formatos no permitidos o archivos mayores a 15 MB.
 * - Redimensiona a máx. 1600 px y comprime progresivamente en WebP (o JPEG) hasta < 2 MB.
 * - Si una imagen > 2 MB no logra reducirse por debajo de 2 MB (o no hay Canvas disponible),
 *   se rechaza explícitamente para nunca subir archivos pesados.
 */
export async function compressImageInBrowser(
  file,
  {
    maxDimension = 1600,
    maxBytes = MAX_IMAGE_BYTES,
    targetBytes = 900 * 1024,
    encoder = null, // permite inyectar un codificador en tests unitarios sin DOM
  } = {}
) {
  if (!file || !ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Formato no permitido. Usa imágenes JPG, PNG o WebP.');
  }

  if (file.size > MAX_RAW_IMAGE_BYTES) {
    throw new Error('La imagen supera los 15 MB permitidos. Reduce su tamaño antes de subirla.');
  }

  // Ruta inyectable para pruebas automatizadas en Node (sin Canvas real)
  if (typeof encoder === 'function') {
    const qualities = [0.82, 0.7, 0.58, 0.45];
    for (const q of qualities) {
      const candidate = await encoder(file, { maxDimension, quality: q });
      if (candidate && candidate.size <= targetBytes) return candidate;
      if (candidate && candidate.size <= maxBytes && q === qualities[qualities.length - 1]) {
        return candidate;
      }
    }
    throw new Error('La imagen supera los 2 MB incluso después de comprimirla.');
  }

  // Si ya pesa menos de 250 KB y es WebP, se mantiene tal cual
  if (file.type === 'image/webp' && file.size <= 250 * 1024) {
    return file;
  }

  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    if (file.size > maxBytes) {
      throw new Error('La imagen supera los 2 MB y no se pudo comprimir en este entorno.');
    }
    return file;
  }

  const img = await loadImageElement(file);
  const { width, height } = computeFitDimensions(img.naturalWidth || img.width, img.naturalHeight || img.height, maxDimension);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No pudimos inicializar el compresor de imágenes del navegador.');
  }
  ctx.drawImage(img, 0, 0, width, height);

  const qualities = [0.84, 0.72, 0.6, 0.48];
  let bestBlob = null;

  for (const mime of ['image/webp', 'image/jpeg']) {
    for (const q of qualities) {
      const blob = await canvasToBlob(canvas, mime, q);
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

  throw new Error('La imagen sigue superando los 2 MB tras comprimirla. Usa una foto más ligera.');
}

export function validateAudioFile(file) {
  if (!file || !ALLOWED_AUDIO_TYPES.has(file.type)) {
    throw new Error('Formato de audio no permitido. Usa MP3, OGG, M4A o WAV.');
  }
  if (file.size > MAX_AUDIO_BYTES) {
    throw new Error('El archivo de audio supera el máximo de 5 MB.');
  }
  return true;
}

/**
 * Comprime la imagen en el navegador y la sube a Storage bajo `<userId>/<invitationId>/photos/`.
 */
export async function uploadInvitationImage(userId, invitationId, file) {
  if (!supabase) throw new Error('Supabase no está configurado.');
  const compressed = await compressImageInBrowser(file);
  const ext = compressed.type === 'image/jpeg' ? 'jpg' : 'webp';
  const filePath = `${userId}/${invitationId}/photos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(filePath, compressed, {
    contentType: compressed.type,
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) throw error;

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
  if (error) throw error;

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(filePath);
  return {
    publicUrl: data.publicUrl,
    uploadedBytes: file.size,
    path: filePath,
  };
}
