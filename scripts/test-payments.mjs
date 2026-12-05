/**
 * Pruebas de pagos QR (Bolivia), estados pending → review → paid/rejected,
 * permisos de administrador, guarda de publicación sin pago, límite de invitados
 * y extensibilidad de la interfaz PaymentProvider.
 *
 * Ejecutar: node scripts/test-payments.mjs
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { registerHooks } from 'node:module';
import { execFileSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if ((specifier.startsWith('./') || specifier.startsWith('../')) && !path.extname(specifier)) {
      return nextResolve(`${specifier}.js`, context);
    }
    return nextResolve(specifier, context);
  },
});

const ROOT = path.resolve(import.meta.dirname, '..');
const { getPaymentProvider, registerPaymentProvider, ORDER_STATUS_META } = await import(
  pathToFileURL(path.join(ROOT, 'src/lib/payments/PaymentProvider.js')).href
);

let passed = 0;
async function test(name, fn) {
  await fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

console.log('1) Pruebas de PaymentProvider (Fase 1 QR Bolivia + extensibilidad Fase 2):');

await test('proveedor activo por defecto es QR bancario en BOB sin Stripe', () => {
  const p = getPaymentProvider();
  assert.equal(p.id, 'manual-qr-bo');
  assert.equal(p.currency, 'BOB');
  assert.equal(p.requiresManualProof, true);
  assert.ok(ORDER_STATUS_META.pending && ORDER_STATUS_META.review && ORDER_STATUS_META.paid);
});

await test('registerPaymentProvider permite conectar un agregador local en Fase 2', () => {
  const mockLocalGateway = {
    id: 'agregador-bo-demo',
    label: 'QR Interbancario Automático',
    currency: 'BOB',
    requiresManualProof: false,
    createCheckout: async () => ({ order: { id: 'o1', status: 'pending' } }),
    getOrderStatus: async () => ({ id: 'o1', status: 'paid' }),
  };
  registerPaymentProvider(mockLocalGateway);
  assert.equal(getPaymentProvider('agregador-bo-demo').currency, 'BOB');
});

// 2) Pruebas en vivo contra Supabase local
const SB_URL = 'http://127.0.0.1:54321';
const ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';

console.log('\n2) Pruebas en vivo de flujo pending → review → rejected → review → paid y permisos:');

const tag = Date.now().toString(36);
const emailOrgA = `pay-a-${tag}@eventos.test`;
const emailOrgB = `pay-b-${tag}@eventos.test`;
const emailAdmin = `pay-admin-${tag}@eventos.test`;
const pwd = 'TestPassword123!';

const make = () => createClient(SB_URL, ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const clientA = make();
const clientB = make();
const clientAdmin = make();
const anon = make();

const [sA, sB, sAdmin] = await Promise.all([
  clientA.auth.signUp({ email: emailOrgA, password: pwd }),
  clientB.auth.signUp({ email: emailOrgB, password: pwd }),
  clientAdmin.auth.signUp({ email: emailAdmin, password: pwd }),
]);
assert.ok(!sA.error && !sB.error && !sAdmin.error, 'SignUp de usuarios de prueba falló');
const userA = sA.data.user;
const userAdmin = sAdmin.data.user;

// Promover únicamente al usuario administrador desde BD (no desde cliente)
execFileSync('docker', [
  'exec',
  'supabase_db_eventos-y-papel',
  'psql',
  '-U',
  'postgres',
  '-d',
  'postgres',
  '-c',
  `UPDATE public.organizers SET is_admin = true WHERE id = '${userAdmin.id}';`,
]);

const slug = `boda-qr-${tag}`;
const receiptPath = `${userA.id}/ord/comprobante-${tag}.webp`;
const receiptPath2 = `${userA.id}/ord/comprobante-2-${tag}.webp`;

try {
  let invId;
  let orderId;

  await test('Organizador A NO puede auto-promoverse a admin ni publicar sin pago', async () => {
    const esc = await clientA.from('organizers').update({ is_admin: true }).eq('id', userA.id);
    assert.equal(esc.error?.message, 'admin_escalation_forbidden');

    const pubDirect = await clientA.from('invitations').insert({
      organizer_id: userA.id,
      slug,
      theme_slug: 'boda-rustica',
      content: { name: 'Prueba QR' },
      status: 'published',
    });
    assert.equal(pubDirect.error?.message, 'payment_required_to_publish');

    const draft = await clientA
      .from('invitations')
      .insert({
        organizer_id: userA.id,
        slug,
        theme_slug: 'boda-rustica',
        content: { name: 'Prueba QR' },
        status: 'draft',
      })
      .select()
      .single();
    assert.ok(!draft.error && draft.data.is_paid === false && draft.data.status === 'draft');
    invId = draft.data.id;

    // Tampoco puede editar is_paid o max_guests directamente
    const hackPaid = await clientA.from('invitations').update({ is_paid: true }).eq('id', invId);
    assert.equal(hackPaid.error?.message, 'payment_fields_restricted');
  });

  await test('Organizador A crea pedido pending (BOB/QR) y NO puede aprobarlo ni ver panel admin', async () => {
    const ord = await clientA
      .from('orders')
      .insert({
        organizer_id: userA.id,
        invitation_id: invId,
        package_id: 'completo',
        amount_bs: 130,
        currency: 'BOB',
        payment_method: 'qr',
        status: 'pending',
      })
      .select()
      .single();
    assert.ok(!ord.error && ord.data.status === 'pending', ord.error?.message);
    orderId = ord.data.id;

    const selfApprove = await clientA.rpc('approve_order', { p_order_id: orderId, p_expires_days: 90, p_max_guests: 100 });
    assert.equal(selfApprove.error?.message, 'admin_only');

    const nonAdminList = await clientA.rpc('admin_list_orders', { p_status: 'pending' });
    assert.equal(nonAdminList.error?.message, 'admin_only');
  });

  await test('Organizador A sube comprobante privado → estado cambia pending → review (B bloqueado)', async () => {
    const tinyWebp = new Blob([new Uint8Array([82, 73, 70, 70, 0, 0, 0, 0, 87, 69, 66, 80])], { type: 'image/webp' });
    const up = await clientA.storage.from('payment-receipts').upload(receiptPath, tinyWebp, { contentType: 'image/webp' });
    assert.ok(!up.error, up.error?.message);

    // Organizador B no puede firmar ni ver el comprobante privado de A ni modificar su pedido
    const bSigned = await clientB.storage.from('payment-receipts').createSignedUrl(receiptPath, 60);
    assert.ok(bSigned.error, 'Organizador B NO debe poder leer el comprobante de A');

    const bSubmit = await clientB.rpc('submit_order_receipt', {
      p_order_id: orderId,
      p_receipt_path: `${sB.data.user.id}/fake.webp`,
    });
    assert.equal(bSubmit.error?.message, 'order_not_found');

    const submitted = await clientA.rpc('submit_order_receipt', {
      p_order_id: orderId,
      p_receipt_path: receiptPath,
      p_payment_reference: 'QR-BO-12345',
    });
    assert.ok(!submitted.error && submitted.data.status === 'review', submitted.error?.message);
  });

  await test('Admin rechaza (review → rejected), cliente reenvía (rejected → review) y Admin aprueba (review → paid)', async () => {
    // Admin puede listar pedidos y firmar el comprobante privado
    const adminList = await clientAdmin.rpc('admin_list_orders', { p_status: 'review' });
    assert.ok(!adminList.error && adminList.data.some((o) => o.id === orderId));

    const adminSigned = await clientAdmin.storage.from('payment-receipts').createSignedUrl(receiptPath, 60);
    assert.ok(!adminSigned.error && adminSigned.data.signedUrl);

    // Rechazo con motivo: invitación sigue en draft (sin pago)
    const rej = await clientAdmin.rpc('reject_order', {
      p_order_id: orderId,
      p_review_notes: 'Comprobante borroso, por favor reenvía.',
    });
    assert.ok(!rej.error && rej.data.status === 'rejected');

    const stillDraft = await clientA.from('invitations').select('status, is_paid').eq('id', invId).single();
    assert.equal(stillDraft.data.status, 'draft');
    assert.equal(stillDraft.data.is_paid, false);

    // Cliente vuelve a subir comprobante
    const tinyWebp = new Blob([new Uint8Array([82, 73, 70, 70, 0, 0, 0, 0, 87, 69, 66, 80])], { type: 'image/webp' });
    await clientA.storage.from('payment-receipts').upload(receiptPath2, tinyWebp, { contentType: 'image/webp' });
    const resub = await clientA.rpc('submit_order_receipt', {
      p_order_id: orderId,
      p_receipt_path: receiptPath2,
      p_payment_reference: 'QR-BO-99999',
    });
    assert.ok(!resub.error && resub.data.status === 'review');

    // Admin aprueba con 120 días y límite de 2 invitados
    const app = await clientAdmin.rpc('approve_order', {
      p_order_id: orderId,
      p_expires_days: 120,
      p_max_guests: 2,
      p_review_notes: 'Transferencia QR confirmada en banco',
    });
    assert.ok(!app.error && app.data.status === 'paid' && app.data.max_guests === 2, app.error?.message);

    // Invitación quedó pagada, publicada, con expires_at y visible al público
    const activeInv = await clientA.from('invitations').select('status, is_paid, max_guests, expires_at').eq('id', invId).single();
    assert.equal(activeInv.data.status, 'published');
    assert.equal(activeInv.data.is_paid, true);
    assert.equal(activeInv.data.max_guests, 2);
    assert.ok(activeInv.data.expires_at);

    const publicView = await anon.rpc('get_published_invitation', { p_slug: slug });
    assert.equal(publicView.data?.length, 1);
    assert.equal(publicView.data[0].is_expired, false);
  });

  await test('Límite de invitados (max_guests = 2) se hace cumplir en base de datos', async () => {
    const g1 = await clientA.from('guests').insert({ invitation_id: invId, name: 'Invitado 1', party_size: 2 });
    const g2 = await clientA.from('guests').insert({ invitation_id: invId, name: 'Invitado 2', party_size: 1 });
    assert.ok(!g1.error && !g2.error);

    const g3 = await clientA.from('guests').insert({ invitation_id: invId, name: 'Invitado 3', party_size: 1 });
    assert.equal(g3.error?.message, 'guest_limit_exceeded');
  });
} finally {
  await clientA.storage.from('payment-receipts').remove([receiptPath, receiptPath2]).catch(() => {});
  execFileSync('docker', [
    'exec',
    'supabase_db_eventos-y-papel',
    'psql',
    '-U',
    'postgres',
    '-d',
    'postgres',
    '-c',
    `DELETE FROM auth.users WHERE email IN ('${emailOrgA}', '${emailOrgB}', '${emailAdmin}');`,
  ]);
}

console.log(`\nOK: ${passed} pruebas de pagos QR y permisos pasaron correctamente.`);
