# Eventos & Papel · Invitaciones Digitales Interactivas

Catálogo web y colección de invitaciones digitales interactivas listas para compartir por WhatsApp, publicado en [eventosypapel.com](https://eventosypapel.com) con Cloudflare Pages y Supabase como backend.

## Stack principal

- **React 19** + **Vite 8** + **React Router 7** (`BrowserRouter`)
- **Tailwind CSS 3** + **Framer Motion** + **Lucide React**
- **oxlint** para análisis estático rápido
- Generación estática postbuild (sin SSR) para SEO, Open Graph, `404.html` y `sitemap.xml`

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo de Vite con recarga rápida. |
| `npm run lint` | Ejecuta `oxlint src` sobre todo el código fuente. |
| `npm run build` | Compila la app con Vite y ejecuta `scripts/postbuild.mjs` para generar HTML estático por ruta, `404.html` y `sitemap.xml` en `dist/`. |
| `npm run preview` | Sirve la compilación de `dist/` localmente para validación previa al despliegue. |
| *(despliegue)* | Producción en Cloudflare Pages: cada `git push` a `main` compila con `npm run build` (salida `dist`) y publica solo. |

## Arquitectura del proyecto

```text
├── .github/workflows/ci.yml   # CI: instalación, lint y build en push/PR
├── assets-src/                # Imágenes originales en alta resolución
├── docs/                      # Guías (despliegue, lanzamiento, límites gratis, respaldo) y códigos QR
├── functions/                 # Cloudflare Pages Functions (/api/* de administración y solicitudes, /i/:slug con Open Graph)
├── public/                    # Archivos estáticos copiados tal cual a dist/ (favicons, logos WebP, og-image.jpg, robots.txt)
├── supabase/                  # Migraciones SQL, políticas RLS y pruebas
├── scripts/
│   └── postbuild.mjs          # Genera dist/<ruta>/index.html, dist/tema/<slug>/index.html, 404.html y sitemap.xml
└── src/
    ├── App.jsx                # BrowserRouter, MotionConfig, LegacyHashRedirect, ErrorBoundary y NotFound
    ├── routes.js              # Tabla única de rutas canónicas, alias (<Navigate replace />) y carga diferida (React.lazy)
    ├── index.css              # Tailwind + reglas globales de accesibilidad (:focus-visible, prefers-reduced-motion, skip link)
    ├── components/
    │   ├── ErrorBoundary.jsx  # Captura errores de renderizado o carga de chunks con recuperación amigable
    │   └── NotFound.jsx       # Página 404 para rutas o slugs inexistentes
    ├── hooks/
    │   └── useCountdown.js    # Hook compartido de cuenta regresiva usado por todos los temas
    ├── landing-options/
    │   ├── fiesta/            # Landing principal (LandingFiesta, QuickSampleModal, VideoPresentation)
    │   └── shared/            # Datos del catálogo, TemplatePreview, contacto WhatsApp e íconos
    ├── pages/                 # Invitación en vivo (/i/:slug), privacidad y términos
    ├── panel/                 # Panel de administración (/panel)
    ├── themes/                # Diseños EXCLUSIVOS hechos a mano (solo demo; se cotizan aparte, no salen del panel)
    └── themes-pack/           # Motor de invitaciones + temas declarativos servidos en /tema/:slug y vendibles desde el panel
        ├── engine/            # Aperturas (Intros + IntrosFuture), secciones, efectos, transiciones y estilos
        └── themes/            # Definiciones; index.js es la fuente única (temas, retirados y "nuevos")
```

## Cómo agregar una nueva plantilla

- **Tema del motor (recomendado, se puede vender desde el panel):** agrega una entrada `theme(...)` en un archivo de `src/themes-pack/themes/`. Si creas un archivo nuevo, impórtalo en `themes/index.js`. Aparece solo en el catálogo, el panel, `/tema/<slug>`, los HTML estáticos y el sitemap.
  - Aperturas disponibles: `envelope`, `curtain`, `gift`, `seal`, `constellation`, `portal`, `ticket`, `hologram`, `terminal`, `scratch`, `vinyl`, `polaroid`.
  - Efectos: `confetti`, `petals`, `gold`, `stars`, `bubbles`, `hearts`, `notes`, `lines`, `clouds`, `fireflies`, `pixels`, `balloons`, `snow`, `aurora`, `orbs`, `rain`, `grid`, `leaves`.
  - Tarjetas: `glass`, `paper`, `solid`, `outline`, `neon`, `holo`, `terminal`. Marcos: `none`, `double`, `corners`, `glow`, `hud`.
  - El modo claro/oscuro se fija en la paleta de cada tema (`mode: 'light' | 'dark'`).
- **Retirar un tema:** agrega su slug a `RETIRED_SLUGS` en `themes/index.js`. **No lo borres**: las invitaciones ya vendidas que lo usan seguirían rompiéndose.
- **Diseño exclusivo:** crea la carpeta en `src/themes/<nombre>/`, regístralo en `src/routes.js` y en `src/landing-options/shared/templates.js` (se marca "Exclusivo" automáticamente).

## Flujo de venta (diciembre 2026)

1. **Página principal** (`src/landing-options/simple/`): arriba de todo, el panel "Pídelo ahora" (tipo de evento + plan con precio + nombre y celular) abre WhatsApp y guarda la solicitud. Debajo, el catálogo: 5 diseños por categoría, cada uno con su precio ("La quiero" abre el mismo pedido con ese diseño).
2. **Solicitudes** (panel admin): "Crear acceso" crea la cuenta del cliente con el plan que eligió y genera su **enlace personal reutilizable** (`/panel?codigo=...`). En "Clientes" se puede ver/cambiar ese enlace y el plan.
3. **Panel del cliente**: elige diseño (los de precio mayor a su plan salen en rojo con ventana de aviso), llena sus datos, guarda y toca "Pedir el pago" (le llega un aviso push al administrador).
4. **Pagos** (admin): se le pasa el QR por WhatsApp y se marca pagado → la invitación se publica sola.
5. Publicada: el cliente comparte su enlace y tiene **4 ediciones gratis**; luego pide una edición extra (`EXTRA_EDIT_PRICE_BS` en `pricing.js`) y el admin la habilita con "+1 edición".

Precios de cada diseño: el plan de cada tema (`{ plan }` en `themes/coleccion-2027.js` o `PLAN_OVERRIDES` en `themes/index.js`).
Requiere ejecutar en Supabase `supabase/migrations/20261218000100_client_builds_invitation.sql`.

## Accesibilidad y SEO

- Respeta `prefers-reduced-motion` de forma global (CSS + Framer Motion + temporizadores/canvas).
- Navegación completa por teclado (`:focus-visible`, enlace de salto, modales con `role="dialog"`, focus trap y `Escape`).
- Enlaces antiguos con `#/...` redirigen automáticamente a rutas limpias sin romper URLs ya compartidas.
