/**
 * Verificación Fase 1:
 *  1) Precios públicos en es-BO (Bs), priceBs null -> "Cotiza por WhatsApp"
 *  2) Los 4 CTA de WhatsApp incluyen paquete y precio
 *  3) testimonials.js vacío por defecto
 *  4) Un pedido en Supabase guarda `package_id` y `price_bs` (snapshot)
 */
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import {
  PRICING_PACKAGES,
  PRICING_DISCLAIMER,
  BUSINESS_QR_CONFIG,
  formatPriceBs,
  isQrConfigPending,
} from '../src/landing-options/shared/pricing.js';
import { whatsappForPackage } from '../src/landing-options/shared/contact.js';
import { TESTIMONIALS } from '../src/landing-options/shared/testimonials.js';

const LOCAL_URL = process.env.SUPABASE_LOCAL_URL || 'http://127.0.0.1:54321';
const LOCAL_ANON =
  process.env.SUPABASE_LOCAL_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';

async function main() {
  // 1) Validar 4 paquetes y formato es-BO
  assert.equal(PRICING_PACKAGES.length, 4, 'Deben existir 4 paquetes');
  assert.deepEqual(
    PRICING_PACKAGES.map((p) => p.id),
    ['basica', 'interactiva', 'premium', 'a-medida']
  );

  assert.equal(formatPriceBs(150, { prefixDesde: true }), 'Desde Bs 150');
  assert.equal(formatPriceBs(300, { prefixDesde: true }), 'Desde Bs 300');
  assert.equal(formatPriceBs(500, { prefixDesde: true }), 'Desde Bs 500');
  assert.ok(formatPriceBs(null).includes('Cotiza'), 'priceBs null debe mostrar "Cotiza"');
  assert.equal(formatPriceBs(null, { prefixDesde: true }), 'Cotiza por WhatsApp');
  assert.ok(PRICING_DISCLAIMER.includes('WhatsApp'));
  assert.equal(TESTIMONIALS.length, 0, 'testimonials.js debe permanecer vacío');
  assert.equal(isQrConfigPending(BUSINESS_QR_CONFIG), true, 'BUSINESS_QR_CONFIG debe señalar TODOs <<...>>');

  // 2) Validar los 4 CTAs de WhatsApp
  for (const pkg of PRICING_PACKAGES) {
    const href = whatsappForPackage(pkg);
    assert.ok(href.startsWith('https://wa.me/'), `CTA de ${pkg.id} debe ser enlace wa.me`);
    const decoded = decodeURIComponent(href.split('?text=')[1] || '');
    assert.ok(decoded.includes(pkg.name), `Mensaje WA de ${pkg.id} debe incluir "${pkg.name}"`);
    if (pkg.priceBs !== null) {
      assert.ok(decoded.includes(`Bs ${pkg.priceBs}`), `Mensaje WA de ${pkg.id} debe incluir "Bs ${pkg.priceBs}"`);
    } else {
      assert.ok(decoded.toLowerCase().includes('cotizar'), 'Mensaje WA de A medida debe mencionar cotizar');
    }
  }
  console.log('OK [1/2] Paquetes, formato es-BO, 4 CTAs WhatsApp y testimonials vacío');

  // 3) Verificar en Supabase local que el pedido guarda package_id y price_bs (snapshot)
  const supabase = createClient(LOCAL_URL, LOCAL_ANON, { auth: { persistSession: false } });
  const email = `phase1-${Date.now()}@example.com`;
  const password = 'TestPassword123!';
  const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({ email, password });
  if (signUpErr) throw signUpErr;
  const userId = signUpData.user.id;

  const slug = `boda-fase1-${Date.now()}`;
  const { data: inv, error: invErr } = await supabase
    .from('invitations')
    .insert({
      organizer_id: userId,
      slug,
      theme_slug: 'boda-rustica',
      content: { name: 'Ana & Luis' },
      status: 'draft',
    })
    .select()
    .single();
  if (invErr) throw invErr;

  const { data: order, error: orderErr } = await supabase
    .from('orders')
    .insert({
      organizer_id: userId,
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

  assert.equal(order.package_id, 'interactiva');
  assert.equal(Number(order.price_bs), 300);
  assert.equal(Number(order.amount_bs), 300);

  // También verificar paquete A medida (price_bs = null)
  const { data: customOrder, error: customErr } = await supabase
    .from('orders')
    .insert({
      organizer_id: userId,
      invitation_id: inv.id,
      package_id: 'a-medida',
      price_bs: null,
      amount_bs: null,
      currency: 'BOB',
      payment_method: 'qr',
      status: 'pending',
      granted_days: 180,
      granted_max_guests: 500,
    })
    .select()
    .single();
  if (customErr) throw customErr;
  assert.equal(customOrder.package_id, 'a-medida');
  assert.equal(customOrder.price_bs, null);

  console.log('OK [2/2] Pedidos guardan snapshot de package_id y price_bs en Supabase');
}

main().catch((err) => {
  console.error('FALLO Fase 1:', err);
  process.exit(1);
});
