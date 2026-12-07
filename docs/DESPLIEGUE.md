# Guía de Despliegue — Cloudflare Pages y Reversión a GitHub Pages

Este repositorio soporta dos destinos estáticos mediante la variable de entorno `DEPLOY_TARGET`:

| Destino | Valor de `DEPLOY_TARGET` | Comportamiento |
|---|---|---|
| **Cloudflare Pages (recomendado en producción)** | `cloudflare` | Omite `dist/404.html` (habilita el modo SPA nativo de Pages), desactiva el script de rescate `/?p=...` en `index.html`, aplica `public/_headers` y activa la Pages Function `functions/i/[slug].js` para vistas previas dinámicas por invitación en WhatsApp. |
| **GitHub Pages (respaldo / por defecto)** | `ghpages` (o sin definir) | Genera `dist/404.html` y mantiene el script inline de rescate `/?p=...` en `index.html` para publicar con `npm run deploy`. |

---

## 1. Configuración en Cloudflare Pages (Plan Free)

1. En **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**, selecciona este repositorio y la rama `main`.
2. Ajustes de compilación (**Build settings**):
   - **Framework preset**: `None` (o `Vite`)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Node version** (variable de entorno): `NODE_VERSION = 22` (o `24`)
3. Variables de entorno (**Settings → Environment variables**, en Production y Preview):
   - `DEPLOY_TARGET` = `cloudflare`
   - `VITE_SUPABASE_URL` = `https://<TU_PROJECT_REF>.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `<TU_CLAVE_PUBLICA_ANON>`
   - `SUPABASE_URL` = `https://<TU_PROJECT_REF>.supabase.co` *(leída por `functions/i/[slug].js`)*
   - `SUPABASE_ANON_KEY` = `<TU_CLAVE_PUBLICA_ANON>` *(solo clave pública `anon`, nunca claves privadas)*
4. **Dominio personalizado (`eventosypapel.com`)**:
   - En **Pages → Custom domains**, agrega `eventosypapel.com` (y opcionalmente `www.eventosypapel.com` con redirección al dominio raíz).
   - Apunta el DNS a Cloudflare Pages según el registro CNAME que indica el panel y verifica que el certificado TLS quede **Active**.
5. **Cabeceras de seguridad y caché (`public/_headers`)**:
   - Se copian automáticamente a `dist/_headers` durante el build:
     - `X-Content-Type-Options: nosniff`
     - `Referrer-Policy: strict-origin-when-cross-origin`
     - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`
     - `/assets/*`: `Cache-Control: public, max-age=31536000, immutable`
     - `/` y `/index.html`: `Cache-Control: no-cache, no-store, must-revalidate`

---

## 2. Prueba local de Cloudflare Pages Functions (`wrangler`)

1. Copia `.dev.vars.example` a `.dev.vars` (ignorado por Git) y completa `SUPABASE_URL` y `SUPABASE_ANON_KEY` (puedes apuntar a tu Supabase local `http://127.0.0.1:54321`).
2. Compila en modo Cloudflare (sin `dist/404.html`):
   ```powershell
   $env:DEPLOY_TARGET="cloudflare"; npm run build
   ```
3. Inicia el servidor local de Cloudflare Pages Functions:
   ```powershell
   npx wrangler pages dev dist --port 8788
   ```
4. Prueba la vista previa como WhatsApp:
   ```powershell
   curl.exe -i -A "WhatsApp/2" http://localhost:8788/i/<slug-publicado>
   curl.exe -i -A "WhatsApp/2" http://localhost:8788/i/slug-que-no-existe
   ```
   - Un slug publicado y vigente responde **HTTP 200** con `og:title` personalizado, `robots noindex` y `Cache-Control: public, max-age=60, s-maxage=300`.
   - Un slug inexistente o vencido responde **HTTP 404** con `index.html` y las etiquetas por defecto.

---

## 3. Cómo revertir a GitHub Pages en menos de 5 minutos

Si necesitas volver a publicar en GitHub Pages:

1. Crea/verifica `.env.production.local` con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
2. Compila y publica con `DEPLOY_TARGET=ghpages` (valor por defecto):
   ```powershell
   $env:DEPLOY_TARGET="ghpages"; npm run deploy
   ```
   Esto vuelve a generar `dist/404.html` y mantiene el script de rescate SPA en `index.html`, además de incluir `public/CNAME` (`eventosypapel.com`).
3. En tu proveedor DNS, vuelve a apuntar `eventosypapel.com` a las IPs oficiales de GitHub Pages (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) y verifica en **GitHub → Settings → Pages** que el dominio y **Enforce HTTPS** estén activos.
4. *(Nota)*: en GitHub Pages no corren Cloudflare Pages Functions, por lo que `/i/:slug` seguirá funcionando como SPA pero compartirá las etiquetas Open Graph generales de `index.html`.
