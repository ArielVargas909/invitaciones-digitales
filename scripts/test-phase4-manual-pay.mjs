/**
 * Verificación Fase 4 — Pago manual por administrador:
 *  1) Un usuario NO administrador es rechazado al llamar admin_mark_order_paid()
 *  2) Un administrador marca un pedido pending como pagado (método whatsapp + nota)
 *  3) El pedido queda paid con auditoría (marked_paid_by, marked_paid_at, payment_method, review_notes)
 *  4) La invitación pasa automáticamente a published, is_paid = true, expires_at según paquete y max_guests
 */
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';

const LOCAL_URL = process.env.SUPABASE_LOCAL_URL || 'http://127.0.0.1:54321';
const LOCAL_ANON =
  process.env.SUPABASE_LOCAL_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';

function getPgContainer() {
  const out = execSync('docker ps --format {{.Names}}', { encoding: 'utf8' });
  const match = out
    .split(/\r?\n/)
    .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
    .find((n) => n.includes('supabase_db_'));
  if (!match) throw new Error('Contenedor local supabase_db_* no encontrado.');
  return match;
}

function runPsql(sql) {
  const container = getPgContainer();
  return execSync(`docker exec -i ${container} psql -U postgres -d postgres -tAc "${sql.replace(/"/g, '\\"')}"`, {
    encoding: 'utf8',
  }).trim();
}

async function main() {
  const orgClient = createClient(LOCAL_URL, LOCAL_ANON, { auth: { persistSession: false } });
  const orgEmail = `org-pay-${Date.now()}@example.com`;
  const { data: orgAuth, error: orgErr } = await orgClient.auth.signUp({
    email: orgEmail,
    password: 'TestPassword123!',
  });
  if (orgErr) throw orgErr;
  const orgId = orgAuth.user.id;

  // Organizador crea invitación en borrador + pedido pending (Interactiva, 120 días, 100 inv)
  const slug = `boda-pago-manual-${Date.now()}`;
  const { data: inv, error: invErr } = await orgClient
    .from('invitations')
    .insert({
      organizer_id: orgId,
      slug,
      theme_slug: 'boda-rustica',
      content: { name: 'Camila & Diego' },
      status: 'draft',
    })
    .select()
    .single();
  if (invErr) throw invErr;

  const { data: order, error: orderErr } = await orgClient
    .from('orders')
    .insert({
      organizer_id: orgId,
      invitation_id: inv.id,
      package_id: 'interactiva',
      price_bs: 300,
      amount_bs: 300,
      currency: 'BOB',
      payment_method: 'qr',
      status: 'pending',
      granted_days: 120,
      granted_max_guests: 100,
    })
    .select()
    .single();
  if (orderErr) throw orderErr;

  // 1) El organizador (no admin) NO puede marcar su pedido como pagado
  const { error: nonAdminErr } = await orgClient.rpc('admin_mark_order_paid', {
    p_order_id: order.id,
    p_payment_method: 'whatsapp',
    p_review_notes: 'Intento no autorizado',
  });
  assert.ok(nonAdminErr, 'Un no administrador no debe poder marcar pagos');
  assert.ok(
    nonAdminErr.message.includes('admin_only') || nonAdminErr.code === '42501',
    `Error esperado admin_only, recibido: ${nonAdminErr.message}`
  );
  console.log('OK [1/3] Usuario no administrador rechazado en admin_mark_order_paid()');

  // 2) Crear administrador real y marcar como pagado vía WhatsApp + nota
  const adminClient = createClient(LOCAL_URL, LOCAL_ANON, { auth: { persistSession: false } });
  const adminEmail = `admin-pay-${Date.now()}@example.com`;
  const { data: adminAuth, error: adminErr } = await adminClient.auth.signUp({
    email: adminEmail,
    password: 'TestPassword123!',
  });
  if (adminErr) throw adminErr;
  const adminId = adminAuth.user.id;
  runPsql(`UPDATE public.organizers SET is_admin = true WHERE id = '${adminId}';`);

  const { data: paidRes, error: paidErr } = await adminClient.rpc('admin_mark_order_paid', {
    p_order_id: order.id,
    p_payment_method: 'whatsapp',
    p_review_notes: 'Pago confirmado por WhatsApp (Bs 300)',
  });
  if (paidErr) throw paidErr;

  assert.equal(paidRes.status, 'paid');
  assert.equal(paidRes.payment_method, 'whatsapp');
  assert.equal(paidRes.marked_paid_by, adminId);
  assert.ok(paidRes.marked_paid_at, 'Debe registrar marked_paid_at');
  assert.equal(paidRes.review_notes, 'Pago confirmado por WhatsApp (Bs 300)');
  assert.equal(paidRes.max_guests, 100);
  assert.ok(paidRes.expires_at, 'Debe calcular expires_at');
  console.log('OK [2/3] Admin marcó pedido como paid con método whatsapp y auditoría completa');

  // 3) Confirmar que la invitación quedó publicada, pagada y con vencimiento (~120 días)
  const { data: updatedInv, error: invReadErr } = await orgClient
    .from('invitations')
    .select('status, is_paid, max_guests, expires_at')
    .eq('id', inv.id)
    .single();
  if (invReadErr) throw invReadErr;

  assert.equal(updatedInv.status, 'published');
  assert.equal(updatedInv.is_paid, true);
  assert.equal(updatedInv.max_guests, 100);
  const daysLeft = (new Date(updatedInv.expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
  assert.ok(daysLeft > 118 && daysLeft < 122, `Vigencia esperada ~120 días, obtenida: ${daysLeft.toFixed(1)}`);
  console.log(`OK [3/3] Invitación activada y publicada con vigencia de ${daysLeft.toFixed(1)} días y cupo 100`);
}

main().catch((err) => {
  console.error('FALLO Fase 4:', err);
  process.exit(1);
});
