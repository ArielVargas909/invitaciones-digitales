# Guía de Lanzamiento a Producción — Eventos & Papel (Planes Gratuitos)

Este documento reúne el mapa técnico del repositorio, el resumen de cambios realizados por fase, la lista exacta de pasos manuales pendientes, las instrucciones de smoke test y el plan de salida a **Supabase Pro** operando inicialmente con planes gratuitos (**GitHub**, **Cloudflare Pages**, **Supabase Free** y **Resend Free**).

---

## Mapa del proyecto

### 1. Stack y scripts (`package.json`)
- **Frontend**: React 19 + Vite 8 + React Router 7 + Tailwind CSS 3 + Framer Motion + Zod + `@supabase/supabase-js`.
- **Linter**: `oxlint src` (`npm run lint`).
- **Build & SEO estático**: `npm run build` ejecuta `vite build` seguido automáticamente por `postbuild` (`node scripts/postbuild.mjs`).
- **Smoke test**: `npm run smoke -- <BASE_URL> [--slug <slug>]` (`scripts/smoke.mjs`).
- **Despliegue**:
  - **Cloudflare Pages (recomendado)**: `DEPLOY_TARGET=cloudflare npm run build` (sin `dist/404.html`, con `public/_headers` y `functions/i/[slug].js`).
  - **Producción: Cloudflare Pages** (`DEPLOY_TARGET=cloudflare` por defecto). GitHub Pages quedó retirado; para volver, compila con `DEPLOY_TARGET=ghpages`, agrega `public/CNAME` y un flujo de Pages.
- **Workflows en `.github/workflows/`**:
  - `ci.yml`: install, lint y build en cada push/PR a `main`.
  - `keepalive.yml`: ping cada 2 días a `/rest/v1/rpc/ping` (evita pausa de Supabase Free).
  - `backup.yml`: dump semanal `--data-only` comprimido y cifrado con OpenSSL AES-256-CBC + PBKDF2 (retención 30 días).

### 2. Rutas reales de la aplicación (`src/App.jsx` y `src/routes.js`)
- **Landing comercial**: `/` (`src/landing-options/fiesta/LandingFiesta.jsx`).
- **Temas artesanales (demos)**: `/boda`, `/boda-premium` (alias `/cortina`), `/15-anos`, `/15-anos-gala`, `/graduacion`, `/cumpleanos`, `/corporativo`, `/navidad` (alias `/christmas`), `/graduacion-secundaria` (alias `/highschool-grad`, `/graduacion-colegio`), `/wedding` (alias `/boda-marfil`), `/cumpleanos-fiesta` (alias `/birthday-party`), `/navidad-esfera` (alias `/christmas-globe`).
- **Catálogo de plantillas del motor `themes-pack` (activas + retiradas que siguen abriendo)**: `/tema/:slug` (`src/themes-pack/PackTheme.jsx`).
- **Invitación viva desde base de datos**: `/i/:slug` (`src/pages/LiveInvitation.jsx`), con personalización opcional `?g=<token>`, RSVP por RPC y vista previa OG dinámica en Cloudflare (`functions/i/[slug].js`).
- **Legales**: `/privacidad` (`src/pages/PrivacyPolicy.jsx`) y `/terminos` (`src/pages/TermsOfService.jsx`), alimentadas desde `src/landing-options/shared/legal.js`.
- **Panel protegido de organizadores**: `/panel/*` (`src/panel/PanelApp.jsx`):
  - `/panel` — lista de invitaciones (`src/panel/InvitationsList.jsx`)
  - `/panel/nueva` y `/panel/editar/:id` — asistente de 4 pasos (`src/panel/InvitationWizard.jsx`)
  - `/panel/invitacion/:id/invitados` — lista de invitados + CSV (`src/panel/GuestsManager.jsx`)
  - `/panel/invitacion/:id/rsvp` — tablero de confirmaciones + exportación CSV (`src/panel/RsvpDashboard.jsx`)
  - `/panel/invitacion/:id/pago` — selección de paquete, QR/WhatsApp y comprobante (`src/panel/OrderCheckout.jsx`)
  - `/panel/metricas` — embudo y métricas por plantilla e invitación (`src/panel/MetricsView.jsx`)
  - `/panel/admin` y `/panel/admin/pagos` — pago manual, aprobación de comprobantes y tarjeta **Uso** (`src/panel/AdminPayments.jsx`)
- **404 y errores**: `path="*"` → `src/components/NotFound.jsx` + `src/components/ErrorBoundary.jsx`.

### 3. Base de datos, RLS y Storage (`supabase/migrations/`, 10 archivos)
1. `20261204000100_init_schema.sql`: tablas `organizers`, `invitations`, `guests`, `rsvps`, `orders`, `rsvp_rate_limits`.
2. `20261204000200_rls_and_rpcs.sql`: RLS estricto + RPCs `get_published_invitation`, `get_guest_pass`, `submit_rsvp`.
3. `20261204000300_invitation_expired_status.sql`: detección segura de invitaciones vencidas (`is_expired`).
4. `20261204000400_rsvp_upsert_and_dietary.sql`: restricciones alimentarias, honeypot y upsert único por invitado.
5. `20261204000500_storage_bucket.sql`: bucket público `invitation-media` con RLS por carpeta `<auth.uid()>/...`.
6. `20261204000600_payments_qr_and_admin.sql`: `organizers.is_admin`, `invitations.is_paid`/`max_guests`, bucket privado `payment-receipts` y RPCs de pedidos.
7. `20261205000100_analytics_events.sql`: tabla `events` y RPCs `record_event` / `get_analytics_summary` sin PII.
8. `20261206000100_orders_pricing_snapshot.sql`: 4 paquetes (`basica`, `interactiva`, `premium`, `a-medida`) y columna snapshot `orders.price_bs`.
9. `20261206000200_free_tier_safety_nets.sql`: `public.ping()`, `public.admin_usage()` y endurecimiento de buckets (`<= 1 MB`, solo `image/jpeg,png,webp`).
10. `20261206000300_manual_payment_rpc.sql`: método `whatsapp`, auditoría (`marked_paid_by`, `marked_paid_at`) y RPC `admin_mark_order_paid()`.

---

## Resumen de cambios por fase

| Fase | Commit | Resumen |
|---|---|---|
| **Fase 0 — Reconocimiento** | `4938de6` | Lectura integral del repo y documentación de arquitectura y rutas reales (`scripts/postbuild.mjs`, bucket `payment-receipts`, `/panel/admin`). |
| **Fase 1 — Precios y datos comerciales** | `97de0cc` | 4 paquetes editables en `es-BO` (`Básica` Bs 150, `Interactiva` Bs 300, `Premium` Bs 500, `A medida` → "Cotiza por WhatsApp"), nota de confirmación final, 4 CTAs de WhatsApp, snapshot `package_id`/`price_bs` en BD (migración `0008`), fallback limpio a WhatsApp si falta `/qr-banco.png`, `testimonials.js` vacío. |
| **Fase 2 — Cloudflare Pages y OG** | `d5478e1` | `DEPLOY_TARGET=cloudflare\|ghpages` (omite `dist/404.html` y rescate SPA en Cloudflare), `public/_headers`, Pages Function `functions/i/[slug].js` con `HTMLRewriter` + `noindex` + caché `max-age=60, s-maxage=300`, `.dev.vars.example` y `docs/DESPLIEGUE.md`. |
| **Fase 3 — Redes de seguridad plan gratis** | `c6685b5` | Migración `0009` (`ping()`, `admin_usage()`, buckets ≤ 1 MB solo imágenes), workflows `keepalive.yml` y `backup.yml` (cifrado OpenSSL AES-256-CBC + PBKDF2), `docs/RESPALDO.md`, `docs/LIMITES-GRATIS.md`, compresión WebP ≤ 200 KB / 1600 px y topes 6/8 fotos, tarjeta **Uso** en `/panel/admin`. |
| **Fase 4 — Pago manual, legales y smoke** | `bdda10b` | Migración `0010` (`admin_mark_order_paid` con método QR/WhatsApp/efectivo y auditoría), botón **"Marcar como pagado"** en `/panel/admin`, páginas editables `/privacidad` y `/terminos` enlazadas en pie y RSVP, y `scripts/smoke.mjs` (`npm run smoke`). |
| **Fase 5 — Entrega** | *(este commit)* | Consolidación de `docs/LANZAMIENTO.md` con checklist exacto de pasos manuales, smoke contra `*.pages.dev` y plan de salida a Supabase Pro. |

---

## Lista EXACTA de pasos manuales pendientes

Sigue estos pasos en orden antes de anunciar el lanzamiento:

### 1. Datos comerciales y QR bancario en el repositorio
- [ ] En `src/landing-options/shared/pricing.js`, reemplaza los marcadores pendientes en `BUSINESS_QR_CONFIG`:
  - `bankName: '<<TU BANCO>>'` → nombre real de tu banco en Bolivia.
  - `accountHolder: '<<TITULAR>>'` → titular real de la cuenta.
- [ ] Coloca la imagen real de tu QR bancario en `public/qr-banco.png` (mientras no exista, el checkout oculta el QR limpiamente y ofrece pagar por WhatsApp).
- [ ] Revisa `src/landing-options/shared/legal.js` con un abogado antes de escalar ventas.
- [ ] Verifica `WHATSAPP_NUMBER` en `src/landing-options/shared/contact.js`.

### 2. Aplicar las migraciones en Supabase Cloud (comandos de sesión del usuario)
Ejecuta estos comandos en tu terminal local (requieren tu sesión autenticada en Supabase):
```powershell
npx supabase login
npx supabase link --project-ref <TU_PROJECT_REF>
npx supabase db push
```
Luego en **Supabase Dashboard**:
- [ ] **Authentication → URL Configuration**:
  - `Site URL`: `https://eventosypapel.com`
  - `Redirect URLs`: agrega `https://eventosypapel.com/**` y `https://<tu-proyecto>.pages.dev/**`
- [ ] **Authentication → SMTP Settings**: configura **Resend Free** (SPF/DKIM en `eventosypapel.com`) para enviar enlaces mágicos confiables (hasta 100 correos/día y 3.000/mes gratis).
- [ ] Entra una vez a `/panel` con tu correo y luego promueve tu cuenta a administradora desde **SQL Editor**:
  ```sql
  UPDATE public.organizers
  SET is_admin = true
  WHERE email = 'tu-correo@ejemplo.com';
  ```

### 3. Configurar secretos en GitHub Actions
En **GitHub → Settings → Secrets and variables → Actions → New repository secret**, crea **exactamente** estos 4 secretos:
- [ ] `SUPABASE_URL` — URL pública de tu proyecto (`https://<TU_PROJECT_REF>.supabase.co`)
- [ ] `SUPABASE_ANON_KEY` — clave pública `anon` (para `keepalive.yml`)
- [ ] `SUPABASE_DB_URL` — cadena **Session pooler** IPv4 (Supabase → Connect → Session pooler, para `backup.yml`)
- [ ] `BACKUP_PASSPHRASE` — frase secreta larga y única (guárdala en tu gestor de contraseñas)

Prueba ambos workflows manualmente en **GitHub → Actions → Run workflow** (`Supabase Keepalive` y `Supabase Weekly Encrypted Backup`).

### 4. Configurar Cloudflare Pages y conectar el dominio
En **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git** (rama `main`):
- [ ] **Build command**: `npm run build`
- [ ] **Build output directory**: `dist`
- [ ] **Environment variables** (en **Production** y **Preview**):
  - `DEPLOY_TARGET` = `cloudflare`
  - `NODE_VERSION` = `22`
  - `VITE_SUPABASE_URL` = `https://<TU_PROJECT_REF>.supabase.co`
  - `VITE_SUPABASE_ANON_KEY` = `<TU_CLAVE_PUBLICA_ANON>`
  - `SUPABASE_URL` = `https://<TU_PROJECT_REF>.supabase.co`
  - `SUPABASE_ANON_KEY` = `<TU_CLAVE_PUBLICA_ANON>`
- [ ] **Dominio personalizado**: en **Pages → Custom domains**, agrega `eventosypapel.com`, actualiza el DNS según indica Cloudflare y verifica TLS **Active**. *(Consulta `docs/DESPLIEGUE.md` para revertir a GitHub Pages si alguna vez lo necesitas).*
- [ ] *(Opcional si usas Wrangler CLI en local para previews)*: ejecuta `npx wrangler login` en tu terminal.

---

## Cómo ejecutar la prueba de humo contra `*.pages.dev` (y contra tu dominio)

Una vez desplegado en Cloudflare Pages, ejecuta desde tu terminal (reemplazando la URL y opcionalmente un slug publicado real):

```powershell
$env:SUPABASE_URL="https://<TU_PROJECT_REF>.supabase.co"
$env:SUPABASE_ANON_KEY="<TU_CLAVE_PUBLICA_ANON>"
npm run smoke -- https://<tu-proyecto>.pages.dev --slug <slug-publicado>
```

Y luego contra el dominio final:

```powershell
npm run smoke -- https://eventosypapel.com --slug <slug-publicado>
```

La prueba valida automáticamente:
- `GET /` (HTTP 200)
- `GET /tema/boda-rustica` (HTTP 200 + `og:title`)
- `GET /panel` (HTTP 200)
- `GET /privacidad` y `GET /terminos` (HTTP 200)
- `GET /i/<slug>` con `User-Agent: WhatsApp/2` (HTTP 200 + `og:title` personalizado + `robots noindex`)
- `POST /rest/v1/rpc/ping` con la clave pública `anon` (HTTP 200)

---

## Plan de salida a Supabase Pro

Consulta todos los detalles y semáforos en [`docs/LIMITES-GRATIS.md`](./LIMITES-GRATIS.md). En resumen, pasa a **Supabase Pro (USD 25/mes)** cuando ocurra cualquiera de estas señales:
1. **Antes de la primera venta con fecha real confirmada y crítica** (elimina riesgo de pausa y habilita respaldos diarios automáticos / PITR).
2. **Storage > ~700 MB** (70% del tope de 1 GB) o **egress > ~3,5 GB/mes** (70% de 5 GB).
3. **Base de datos > ~350 MB** (70% de 500 MB) — visible en la tarjeta **Uso** de `/panel/admin`.
4. **Correos > ~80/día** (límite Resend Free: 100/día).

El cambio a Pro se realiza desde **Supabase Dashboard → Billing** sin migraciones ni caída del servicio.

---

## Tabla final de verificaciones

| Fase | Qué se verificó | Resultado |
|---|---|---|
| **Fase 0** | Mapa de rutas reales (`scripts/postbuild.mjs`, `payment-receipts`, `/panel/admin`), `npm run lint`, `npm run build` | **OK** |
| **Fase 1** | 4 paquetes `es-BO`, `priceBs: null` → `"Cotiza por WhatsApp"`, 4 CTAs WhatsApp, `testimonials.js` vacío, snapshot `package_id` + `price_bs` en BD (`scripts/test-phase1-pricing.mjs`), `lint` y `build` | **OK** |
| **Fase 2** | `DEPLOY_TARGET=cloudflare` sin `dist/404.html` ni script SPA rescue, `dist/_headers`, `wrangler pages dev dist` + `curl -A "WhatsApp/2"` (`/i/boda-sofia-mateo` → 200 con `og:title` + `noindex`; slug inexistente → 404 con OG por defecto), `git grep` sin secretos | **OK** |
| **Fase 3** | `supabase db reset` (9 migraciones), `anon` ejecuta `ping()` (200), no-admin bloqueado en `admin_usage()`, admin lee BD/buckets/activas, buckets ≤ 1 MB solo `jpeg/png/webp`, compresión/rechazo 5 MB a WebP ≤ 200 KB y topes 6/8 fotos (`scripts/test-phase3-safety.mjs`), sintaxis workflows | **OK** |
| **Fase 4** | `supabase db reset` (10 migraciones), no-admin bloqueado en `admin_mark_order_paid()`, admin marca `paid` con método `whatsapp`, auditoría y activación de invitación (`scripts/test-phase4-manual-pay.mjs`), `/privacidad` y `/terminos` en pie y RSVP, `npm run smoke -- http://localhost:8788 --slug boda-sofia-mateo` (6/6) | **OK** |
| **Fase 5** | Documentación integral en `docs/LANZAMIENTO.md`, `npm run lint`, `npm run build` y auditoría final sin claves privadas en el repo | **OK** |
