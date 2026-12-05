/**
 * Contrato `PaymentProvider` (Fase 2 extensible).
 *
 * Permite conectar en el futuro un agregador local boliviano (QR interbancario
 * automático / webhook) implementando los mismos métodos sin reescribir la UI:
 *
 * @typedef {Object} PaymentProvider
 * @property {string} id - Identificador del proveedor ('manual-qr-bo', 'libelula', etc.)
 * @property {string} label - Nombre visible para el usuario
 * @property {'BOB'} currency - Moneda local (Bolivianos)
 * @property {boolean} requiresManualProof - Si requiere subir comprobante manual
 * @property {(params: { organizerId: string, invitationId: string, pkg: Object }) => Promise<Object>} createCheckout
 * @property {(params: { userId: string, orderId: string, file: File, paymentReference?: string }) => Promise<Object>} submitProof
 * @property {(orderId: string) => Promise<Object | null>} getOrderStatus
 */

import { manualQrProvider } from './ManualQrProvider';

const PROVIDERS = {
  [manualQrProvider.id]: manualQrProvider,
};

/**
 * Devuelve el proveedor de pago activo (por defecto Fase 1: QR bancario manual en Bolivia).
 */
export function getPaymentProvider(providerId = 'manual-qr-bo') {
  return PROVIDERS[providerId] ?? manualQrProvider;
}

/**
 * Permite registrar un nuevo PaymentProvider en tiempo de ejecución o pruebas (Fase 2).
 */
export function registerPaymentProvider(provider) {
  if (!provider?.id || typeof provider.createCheckout !== 'function' || typeof provider.getOrderStatus !== 'function') {
    throw new Error('PaymentProvider inválido: debe implementar id, createCheckout y getOrderStatus.');
  }
  PROVIDERS[provider.id] = provider;
  return provider;
}

/** Etiquetas y avisos de estado visibles para el organizador y el administrador. */
export const ORDER_STATUS_META = {
  pending: {
    label: 'Pendiente de pago',
    notice: 'Escanea el QR de tu banco y sube el comprobante para pasar tu pedido a revisión.',
    tone: 'sun',
  },
  review: {
    label: 'En revisión',
    notice: 'Recibimos tu comprobante. Un administrador lo verificará pronto y activará tu invitación automáticamente.',
    tone: 'violet',
  },
  paid: {
    label: 'Pagado y activo',
    notice: '¡Pago aprobado! Tu invitación está activa, publicada y sin marca de agua.',
    tone: 'green',
  },
  rejected: {
    label: 'Comprobante observado',
    notice: 'Revisa el motivo indicado por el administrador y vuelve a subir un comprobante válido.',
    tone: 'coral',
  },
  cancelled: {
    label: 'Cancelado',
    notice: 'Este pedido fue cancelado.',
    tone: 'muted',
  },
  refunded: {
    label: 'Reembolsado',
    notice: 'Este pedido fue reembolsado.',
    tone: 'muted',
  },
};
