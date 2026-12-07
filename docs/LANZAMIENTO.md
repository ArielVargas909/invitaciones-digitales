# Guía de Lanzamiento a Producción — Eventos & Papel (Planes Gratuitos)

Este documento reúne el mapa técnico del repositorio, el progreso por fases de puesta en producción usando únicamente planes gratuitos (**GitHub**, **Cloudflare Pages**, **Supabase Free**, **Resend Free**) y el checklist operativo final.

---

## Mapa del proyecto

### 1. Stack y scripts (`package.json`)
- **Frontend**: React 19 + Vite 8 + React Router 7 + Tailwind CSS 3 + Framer Motion + Zod + `@supabase/supabase-js`.
- **Linter**: `oxlint` (`npm run lint`).
- **Build & SEO estático**: `npm run build` ejecuta `vite build` seguido automáticamente por `postbuild` (`node scripts/postbuild.mjs`).
- **Despliegue actual**: `npm run deploy` (`gh-pages -d dist`), con dominio en `public/CNAME` (`eventosypapel.com`).
- **CI actual**: `.github/workflows/ci.yml` ejecuta `npm ci`, `npm run lint` y `npm run build` en push/PR a `main` con Node 24.

### 2. Rutas reales de la aplicación (`src/App.jsx` y `src/routes.js`)
- **Landing comercial**: `/` (`src/landing-options/fiesta/LandingFiesta.jsx`).
- **Temas artesanales (demos)**: `/boda`, `/boda-premium` (alias `/cortina`), `/15-anos`, `/15-anos-gala`, `/graduacion`, `/cumpleanos`, `/corporativo`, `/navidad` (alias `/christmas`), `/graduacion-secundaria` (alias `/highschool-grad`, `/graduacion-colegio`), `/wedding` (alias `/boda-marfil`), `/cumpleanos-fiesta` (alias `/birthday-party`), `/navidad-esfera` (alias `/christmas-globe`).
- **Catálogo de 52 plantillas (motor `themes-pack`)**: `/tema/:slug` (`src/themes-pack/PackTheme.jsx`).
- **Invitación viva desde base de datos**: `/i/:slug` (`src/pages/LiveInvitation.jsx`), con personalización opcional `?g=<token>` y RSVP por RPC.
- **Legales**: `/privacidad` (`src/pages/PrivacyPolicy.jsx`).
- **Panel protegido de organizadores**: `/panel/*` (`src/panel/PanelApp.jsx`):
  - `/panel` — lista de invitaciones (`src/panel/InvitationsList.jsx`)
  - `/panel/nueva` y `/panel/editar/:id` — asistente de 4 pasos (`src/panel/InvitationWizard.jsx`)
  - `/panel/invitacion/:id/invitados` — gestión de invitados + CSV (`src/panel/GuestsManager.jsx`)
  - `/panel/invitacion/:id/rsvp` — tablero de confirmaciones + exportación CSV (`src/panel/RsvpDashboard.jsx`)
  - `/panel/invitacion/:id/pago` — selección de paquete, QR y comprobante (`src/panel/OrderCheckout.jsx`)
  - `/panel/metricas` — embudo y métricas por plantilla e invitación (`src/panel/MetricsView.jsx`)
  - `/panel/admin/pagos` — aprobación de pagos para administradores (`src/panel/AdminPayments.jsx`)
- **404 y errores**: `path="*"` → `src/components/NotFound.jsx` + `src/components/ErrorBoundary.jsx`.

### 3. Datos comerciales y medios compartidos (`src/landing-options/shared/`)
- `pricing.js`: paquetes editables (`PRICING_PACKAGES`), `formatPriceBs()`, `BUSINESS_QR_CONFIG` (`qrImageUrl: '/qr-banco.png'`), `ORDER_SUMMARY` y `FAQ_ITEMS`.
- `contact.js`: marca, logo, `WHATSAPP_NUMBER`, `TIKTOK_URL` y helpers `whatsappUrl`, `whatsappForTemplate`, `whatsappForPackage`.
- `testimonials.js`: `TESTIMONIALS = []` (vacío por defecto; la sección no se renderiza mientras no haya reseñas reales).
- `analytics.js`: helper `track(name, props)` sin cookies de terceros ni PII, respetando DNT/GPC y enviando vía `sendBeacon`/`fetch(..., { keepalive: true })`.

### 4. Pre-renderizado y compatibilidad SPA (`index.html` y `scripts/postbuild.mjs`)
- `scripts/postbuild.mjs` (ubicado en `scripts/`, no en la raíz) genera:
  - `dist/<ruta>/index.html` para rutas fijas y alias.
  - `dist/tema/<slug>/index.html` para los 52 temas del motor `themes-pack`.
  - `dist/404.html` de respaldo SPA para GitHub Pages (redirige a `/?p=...`).
  - `dist/sitemap.xml`.
- `index.html` incluye el script inline que restaura `/?p=...` y enlaces antiguos `#/...` al historial de `BrowserRouter`.

### 5. Base de datos, RLS y Storage (`supabase/migrations/`, 7 archivos)
1. `20261204000100_init_schema.sql`: tablas `organizers`, `invitations`, `guests`, `rsvps`, `orders`, `rsvp_rate_limits` y trigger `on_auth_user_created`.
2. `20261204000200_rls_and_rpcs.sql`: RLS estricto en todas las tablas y RPCs públicas `get_published_invitation`, `get_guest_pass`, `submit_rsvp`.
3. `20261204000300_invitation_expired_status.sql`: distingue invitaciones vencidas (`is_expired`) sin filtrar contenido expirado.
4. `20261204000400_rsvp_upsert_and_dietary.sql`: restricciones alimentarias, honeypot y upsert único por `(invitation_id, guest_id)`.
5. `20261204000500_storage_bucket.sql`: bucket público `invitation-media` (límite actual 5 MB; imágenes + audio) con RLS por carpeta `<auth.uid()>/...`.
6. `20261204000600_payments_qr_and_admin.sql`: `organizers.is_admin` (con trigger anti-escalación), `invitations.is_paid` y `max_guests`, bucket privado `payment-receipts` (nombre real en este repo; equivale al bucket de comprobantes), y RPCs `submit_order_receipt`, `approve_order`, `reject_order`, `admin_list_orders`.
7. `20261205000100_analytics_events.sql`: tabla `events` (sin acceso directo) y RPCs `record_event` y `get_analytics_summary`.

### 6. Diferencias de rutas detectadas respecto al plan
- El script postbuild se encuentra en **`scripts/postbuild.mjs`**.
- El bucket privado de comprobantes se llama **`payment-receipts`** (definido en la migración `0006` y en `src/lib/payments/ManualQrProvider.js`).
- La vista administrativa actual está montada en **`/panel/admin/pagos`** (mantendremos alias `/panel/admin` apuntando a ella para compatibilidad).
- `public/qr-banco.png` aún no existe en `public/` (hay QR antiguos de muestra en `docs/qr/`).
