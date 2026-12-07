import { supabase } from '../supabase';
import { compressImageInBrowser } from '../mediaUpload';
import { BUSINESS_QR_CONFIG } from '../../landing-options/shared/pricing';

export const RECEIPTS_BUCKET = 'payment-receipts';
const MAX_RECEIPT_PDF_BYTES = 5 * 1024 * 1024;
const ALLOWED_RECEIPT_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase no está configurado.');
  }
  return supabase;
}

async function prepareReceiptUpload(file) {
  if (!file || !ALLOWED_RECEIPT_TYPES.has(file.type)) {
    throw new Error('Formato de comprobante no válido. Usa imagen JPG, PNG, WebP o PDF.');
  }
  if (file.type === 'application/pdf') {
    if (file.size > MAX_RECEIPT_PDF_BYTES) {
      throw new Error('El comprobante PDF supera el máximo de 5 MB.');
    }
    return { blob: file, ext: 'pdf', contentType: 'application/pdf' };
  }
  const compressed = await compressImageInBrowser(file);
  const ext = compressed.type === 'image/jpeg' ? 'jpg' : 'webp';
  return { blob: compressed, ext, contentType: compressed.type };
}

/**
 * Implementación Fase 1 de `PaymentProvider`: QR bancario manual en Bolivia (BOB).
 * No recopila ni guarda datos de tarjetas.
 */
export const manualQrProvider = {
  id: 'manual-qr-bo',
  label: 'QR Bancario (Bolivia)',
  currency: 'BOB',
  requiresManualProof: true,

  async createCheckout({ organizerId, invitationId, pkg }) {
    const client = requireClient();
    const priceBs =
      typeof pkg.priceBs === 'number' && Number.isFinite(pkg.priceBs) ? pkg.priceBs : null;

    const { data, error } = await client
      .from('orders')
      .insert({
        organizer_id: organizerId,
        invitation_id: invitationId,
        package_id: pkg.id,
        price_bs: priceBs,
        amount_bs: priceBs,
        currency: 'BOB',
        payment_method: 'qr',
        status: 'pending',
        granted_days: pkg.defaultDays ?? 90,
        granted_max_guests: pkg.defaultMaxGuests ?? 150,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      order: data,
      qrConfig: BUSINESS_QR_CONFIG,
    };
  },

  async submitProof({ userId, orderId, file, paymentReference = '' }) {
    const client = requireClient();
    const prepared = await prepareReceiptUpload(file);
    const receiptPath = `${userId}/${orderId}/comprobante-${Date.now()}.${prepared.ext}`;

    const { error: uploadError } = await client.storage
      .from(RECEIPTS_BUCKET)
      .upload(receiptPath, prepared.blob, {
        contentType: prepared.contentType,
        upsert: false,
      });
    if (uploadError) throw uploadError;

    const { data, error } = await client.rpc('submit_order_receipt', {
      p_order_id: orderId,
      p_receipt_path: receiptPath,
      p_payment_reference: paymentReference.trim() || null,
    });
    if (error) throw error;
    return data;
  },

  async getOrderStatus(orderId) {
    const client = requireClient();
    const { data, error } = await client
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .maybeSingle();
    if (error) throw error;
    return data;
  },
};
