// Revisión del panel por rol (cliente y administrador) con Supabase simulado: no usa datos reales.
// Uso: npm run build; npx vite preview --port 4173; node scripts/revision-panel-roles.mjs
import { chromium } from '@playwright/test';
const KEY = 'sb-vjpvejtrpnypclvbzpkz-auth-token';
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const exp = Math.floor(Date.now() / 1000) + 3600;
const sesion = (id) => ({
  access_token: `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: id, exp, role: 'authenticated', aud: 'authenticated' })}.firma`,
  refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: exp,
  user: { id, aud: 'authenticated', role: 'authenticated', email: `${id}@prueba.bo`, app_metadata: {}, user_metadata: {} },
});
const INV = (id, owner, extra = {}) => ({ id, organizer_id: owner, slug: `boda-${id}`, theme_slug: 'boda-rustica', content: { name: 'Ana & Luis', date: '2027-03-20T22:00:00.000Z' }, status: 'published', is_paid: true, max_guests: 100, expires_at: '2027-03-25T00:00:00Z', created_at: '2026-12-01', updated_at: '2026-12-01', ...extra });
const problemas = [];
const ok = (cond, msg) => { if (!cond) problemas.push(msg); };
const b = await chromium.launch();

async function abrir(rol) {
  const ctx = await b.newContext({ viewport: { width: 360, height: 740 } });
  const id = rol === 'admin' ? 'admin-1' : 'cliente-1';
  await ctx.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(sesion(id))]);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => problemas.push(`${rol}: error JS ${e.message.slice(0, 100)}`));
  // Perfil lento a propósito: para ver que el menú de admin no "parpadea"
  await p.route(/\/rest\/v1\/organizers/, async (r) => { await new Promise((res) => setTimeout(res, 1500)); r.fulfill({ json: { id, full_name: rol === 'admin' ? 'Ariel Admin' : 'Marlene Vargas', email: 'x', whatsapp: '', is_admin: rol === 'admin' } }); });
  await p.route(/\/rest\/v1\/invitations/, (r) => r.fulfill({ json: rol === 'admin' ? [INV('a', 'cliente-1'), INV('b', 'admin-1', { status: 'draft', is_paid: false })] : [INV('a', 'cliente-1'), INV('c', 'cliente-1', { status: 'draft', is_paid: false })] }));
  await p.route(/\/rest\/v1\/rpc\//, (r) => r.fulfill({ json: null }));
  await p.route(/\/auth\/v1\//, (r) => r.fulfill({ json: sesion(id).user }));
  await p.route(/\/api\/admin-clients/, (r) => r.fulfill(rol === 'admin'
    ? { json: { clients: [{ id: 'admin-1', full_name: 'Ariel', is_admin: true, is_self: true }, { id: 'cliente-1', full_name: 'Marlene Vargas', whatsapp: '59170000000', is_admin: false }] } }
    : { status: 403, json: { error: 'solo_administradores' } }));
  await p.route(/\/api\/admin-requests/, (r) => r.fulfill({ json: { new_count: 0, requests: [] } }));
  return { ctx, p };
}

// --- Cliente ---
{
  const { ctx, p } = await abrir('cliente');
  await p.goto('http://localhost:4173/panel');
  let vioMenuAdmin = false;
  for (let i = 0; i < 12; i++) { if (await p.getByText(/Pagos|Métricas|Nueva/).first().isVisible().catch(() => false)) vioMenuAdmin = true; await p.waitForTimeout(150); }
  await p.waitForLoadState('networkidle');
  const t = await p.locator('body').innerText();
  ok(!vioMenuAdmin, 'cliente: se vio el menú de admin mientras cargaba');
  ok(t.includes('Mi invitación') && t.includes('Marlene Vargas'), 'cliente: falta encabezado "Mi invitación" con su nombre');
  for (const txt of ['Ver mi invitación', 'Compartir por WhatsApp', 'Mis invitados', 'Quién confirmó', 'Pedir un cambio por WhatsApp', 'Pagar con QR', 'Pago aprobado']) ok(t.includes(txt), `cliente: falta "${txt}"`);
  for (const txt of ['Nueva', 'Métricas', 'Pagos', 'Solicitudes', 'Clientes', 'Panel de administración']) ok(!new RegExp(`\\b${txt}\\b`).test(t), `cliente: aparece "${txt}"`);
  const wa = await p.getByRole('link', { name: 'Pedir un cambio por WhatsApp' }).first().getAttribute('href');
  ok(decodeURIComponent(wa).includes('quiero cambiar algo de mi invitación "Ana & Luis"'), 'cliente: mensaje de WhatsApp sin el nombre');
  const btn = await p.getByRole('link', { name: 'Mis invitados' }).first().boundingBox();
  ok(btn.height >= 44, `cliente: botón de ${btn.height}px (menos de 44)`);
  const ancho = await p.evaluate(() => document.documentElement.scrollWidth);
  ok(ancho <= 360, `cliente: la página se desborda (${ancho}px)`);
  await p.screenshot({ path: 'capturas/panel-cliente-360.png', fullPage: true });
  for (const ruta of ['/panel/admin/pagos', '/panel/nueva', '/panel/editar/a', '/panel/metricas', '/panel/admin/clientes/nuevo', '/panel/admin/otra']) {
    await p.goto(`http://localhost:4173${ruta}`);
    await p.waitForTimeout(2200);
    ok(new URL(p.url()).pathname === '/panel', `cliente: ${ruta} no redirige (queda en ${new URL(p.url()).pathname})`);
    ok(!(await p.getByText(/Paso 1|Pagos pendientes|Nuevo cliente/).first().isVisible().catch(() => false)), `cliente: ${ruta} mostró contenido de admin`);
  }
  await ctx.close();
}
// --- Administrador ---
{
  const { ctx, p } = await abrir('admin');
  await p.goto('http://localhost:4173/panel');
  await p.waitForLoadState('networkidle'); await p.waitForTimeout(500);
  const t = await p.locator('body').innerText();
  ok(t.includes('Panel de administración'), 'admin: falta encabezado');
  ok(t.includes('Cliente: Marlene Vargas') && t.includes('Cliente: Tuya (sin cliente)'), 'admin: no muestra el cliente de cada invitación');
  ok(await p.getByRole('link', { name: /Nueva/ }).first().isVisible(), 'admin: falta botón Nueva');
  await p.screenshot({ path: 'capturas/panel-admin-360.png', fullPage: true });
  await p.goto('http://localhost:4173/panel/nueva'); await p.waitForTimeout(2500);
  const opciones = await p.locator('#wizard-owner option').allInnerTexts();
  ok(opciones.length === 2 && opciones[1].includes('Marlene Vargas'), `admin: selector de cliente = ${JSON.stringify(opciones)}`);
  await p.locator('#wizard-owner').screenshot({ path: 'capturas/panel-admin-selector.png' });
  await p.goto('http://localhost:4173/panel/admin/pagos'); await p.waitForTimeout(2000);
  ok(new URL(p.url()).pathname === '/panel/admin/pagos', 'admin: /panel/admin/pagos redirigió');
  await ctx.close();
}
// --- Enlace de acceso de un cliente abierto donde ya hay sesión de admin ---
{
  const { ctx, p } = await abrir('admin');
  await p.goto('http://localhost:4173/panel?acceso=token-de-prueba');
  await p.waitForLoadState('networkidle');
  await p.waitForTimeout(2000);
  const t = await p.locator('body').innerText();
  ok(t.includes('Tu acceso está listo') && t.includes('admin-1@prueba.bo'), 'enlace de cliente: no avisa que hay otra cuenta abierta');
  for (const txt of ['Panel de administración', 'Pagos', 'Clientes', 'Métricas']) ok(!new RegExp(`\\b${txt}\\b`).test(t), `enlace de cliente: muestra "${txt}" del admin`);
  ok(await p.getByRole('button', { name: 'Cerrar la otra cuenta y entrar' }).isVisible(), 'enlace de cliente: falta el botón para entrar como cliente');
  await p.screenshot({ path: 'capturas/panel-enlace-con-admin-360.png', fullPage: true });
  await p.getByRole('button', { name: /No, seguir con/ }).click();
  await p.waitForTimeout(1500);
  ok(new URL(p.url()).search === '' && (await p.locator('body').innerText()).includes('Panel de administración'), 'enlace de cliente: "seguir con mi cuenta" no vuelve al panel');
  await ctx.close();
}

await b.close();
console.log(problemas.length ? `PROBLEMAS (${problemas.length}):\n${problemas.join('\n')}` : 'Sin problemas.');
