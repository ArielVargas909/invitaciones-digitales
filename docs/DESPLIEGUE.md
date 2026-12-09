# Guía de Despliegue — Cloudflare Pages y Reversión a GitHub Pages

Este repositorio soporta dos destinos estáticos mediante la variable de entorno `DEPLOY_TARGET` (sin alterar el despliegue actual a GitHub Pages ni el dominio configurado en `public/CNAME`):

| Destino | Valor de `DEPLOY_TARGET` | Comportamiento |
|---|---|---|
| **Cloudflare Pages (listo para conectar desde Git)** | `cloudflare` | Omite `dist/404.html` (habilita el modo SPA nativo de Pages), desactiva el script de rescate `/?p=...` en `index.html`, aplica `public/_headers` y activa la Pages Function `functions/i/[slug].js` para vistas previas dinámicas por invitación en WhatsApp. |
| **GitHub Pages (actual / por defecto)** | `ghpages` (o sin definir) | Genera `dist/404.html` y mantiene el script inline de rescate `/?p=...` en `index.html` para publicar con `npm run deploy`. |

---

## Cloudflare Pages

### 1. Configuración desde Git (Plan Free)

1. En **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**, selecciona este repositorio y la rama `main`.
2. Ajustes de compilación (**Build settings**):
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Root directory**: `/` *(la carpeta `functions/` en la raíz se detecta automáticamente)*
3. Variables de entorno (**Settings → Environment variables**, en **Production** y **Preview**):
   - `DEPLOY_TARGET` = `cloudflare`
   - `NODE_VERSION` = `22` *(o `24`)*
   - `VITE_SUPABASE_URL` = `https://<TU_PROJECT_REF>.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `<TU_CLAVE_PUBLICA_ANON>`
   - `SUPABASE_URL` = `https://<TU_PROJECT_REF>.supabase.co` *(leída por `functions/i/[slug].js`)*
   - `SUPABASE_ANON_KEY` = `<TU_CLAVE_PUBLICA_ANON>` *(únicamente clave pública `anon`; nunca claves privadas administrativas del servidor)*
4. **Cabeceras de seguridad y caché (`public/_headers`)**:
   - Se copian automáticamente a `dist/_headers` durante el build y **no bloquean** Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`) ni llamadas a Supabase (`*.supabase.co`):
     - `X-Content-Type-Options: nosniff`
     - `Referrer-Policy: strict-origin-when-cross-origin`
     - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`
     - `/assets/*`: `Cache-Control: public, max-age=31536000, immutable`
     - `/` y `/index.html`: `Cache-Control: no-cache, no-store, must-revalidate`
5. **Dominio personalizado (`eventosypapel.com`)** *(solo cuando decidas migrar el tráfico)*:
   - En **Pages → Custom domains**, agrega `eventosypapel.com` (y opcionalmente `www.eventosypapel.com` con redirección al dominio raíz), actualiza el DNS según indica Cloudflare y verifica que TLS quede **Active**.

### 2. Cómo hacer rollback

- **Rollback instantáneo en Cloudflare Pages (sin tocar código)**: en **Pages → Deployments**, abre el menú `...` de un despliegue anterior estable y haz clic en **Rollback to this deployment** (toma segundos).
- **Rollback a GitHub Pages (volver al flujo actual en < 5 minutos)**:
  1. Crea/verifica `.env.production.local` (ignorado por Git) con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
  2. Compila y publica con `DEPLOY_TARGET=ghpages` (valor por defecto):
     ```powershell
     $env:DEPLOY_TARGET="ghpages"; npm run deploy
     ```
     Esto regenera `dist/404.html`, conserva el rescate de rutas `/?p=...` en `index.html` e incluye `public/CNAME` (`eventosypapel.com`).
  3. En tu proveedor DNS, apunta nuevamente `eventosypapel.com` a las IPs oficiales de GitHub Pages (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) y verifica en **GitHub → Settings → Pages** que el dominio y **Enforce HTTPS** estén activos.
  4. *(Nota)*: en GitHub Pages no corren Cloudflare Pages Functions, por lo que `/i/:slug` seguirá funcionando como SPA pero mostrará las etiquetas Open Graph generales de `index.html`.

---

## Prueba local de Cloudflare Pages Functions (`wrangler`)

1. Copia `.dev.vars.example` a `.dev.vars` (ignorado por Git) y completa `SUPABASE_URL` y `SUPABASE_ANON_KEY` (por ejemplo apuntando a tu Supabase local `http://127.0.0.1:54321`).
2. Compila en modo Cloudflare (sin `dist/404.html`):
   ```powershell
   $env:DEPLOY_TARGET="cloudflare"; npm run build
   ```
3. Inicia el servidor local de Cloudflare Pages Functions:
   ```powershell
   npx wrangler pages dev dist --port 8788
   ```
4. Prueba las rutas con `curl.exe`:
   ```powershell
   curl.exe -s -o NUL -w "HOME=%{http_code}\n" http://localhost:8788/
   curl.exe -s -o NUL -w "PANEL=%{http_code}\n" http://localhost:8788/panel
   curl.exe -i -A "WhatsApp/2" http://localhost:8788/i/boda-sofia-mateo
   curl.exe -i -A "WhatsApp/2" http://localhost:8788/i/no-existe
   ```
   - `/` y `/panel` responden **HTTP 200**.
   - Un slug publicado y vigente responde **HTTP 200** con `og:title` personalizado, `robots noindex` y `Cache-Control: public, max-age=60, s-maxage=300`.
   - `/i/no-existe` (o vencido) responde **HTTP 404** con `index.html` y las etiquetas por defecto.

### Cómo crear una invitación de prueba si aún no hay datos

- **Opción A — En local (Docker + Supabase CLI)**:
  1. Con Docker Desktop encendido, inicia Supabase local: `npx supabase start`.
  2. Crea una invitación publicada de ejemplo en PostgreSQL local:
     ```sql
     INSERT INTO auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
     VALUES ('11111111-1111-1111-1111-111111111111','authenticated','authenticated','demo-org@eventosypapel.com','',now(),'{}','{"full_name":"Demo Org"}',now(),now())
     ON CONFLICT (id) DO NOTHING;

     INSERT INTO public.invitations (organizer_id, slug, theme_slug, content, status, is_paid, max_guests, expires_at)
     VALUES (
       '11111111-1111-1111-1111-111111111111',
       'boda-sofia-mateo',
       'boda-rustica',
       '{"kicker":"Nos casamos","name":"Sofía & Mateo","date":"2027-06-19T22:30:00Z","locations":[{"name":"Hacienda Los Robles","address":"Santa Cruz","time":"18:30 hrs"}]}'::jsonb,
       'published',
       true,
       150,
       now() + interval '180 days'
     )
     ON CONFLICT (slug) DO UPDATE SET status='published', is_paid=true, expires_at=now() + interval '180 days';
     ```
- **Opción B — Desde el Panel (local o producción)**:
  1. Entra a `/panel`, crea una invitación en borrador (ej. slug `boda-sofia-mateo`) y genera un pedido.
  2. Desde una cuenta con `is_admin = true` en `/panel/admin`, haz clic en **Marcar como pagado**; la invitación quedará publicada y disponible en `/i/<slug>`.
