# Eventos & Papel · Invitaciones Digitales Interactivas

Catálogo web y colección de invitaciones digitales interactivas listas para compartir por WhatsApp, publicado en [eventosypapel.com](https://eventosypapel.com) mediante GitHub Pages.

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
├── archive/                   # Vistas de landing anteriores conservadas sin compilar
├── assets-src/                # Imágenes originales en alta resolución
├── docs/qr/                   # Códigos QR del proyecto (PNG y SVG)
├── public/                    # Archivos estáticos copiados tal cual a dist/ (favicons, logos WebP, og-image.jpg, robots.txt)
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
    ├── themes/                # Plantillas personalizadas (bodas, 15 años, graduación, cumpleaños, corporativo, Navidad)
    └── themes-pack/           # Motor genérico + 52 temas declarativos en themes/*.js servidos en /tema/:slug
```

## Cómo agregar una nueva plantilla

- **Tema declarativo (recomendado):** agrega una nueva entrada con `theme(...)` en el archivo correspondiente de `src/themes-pack/themes/`. Quedará registrada automáticamente en el catálogo, en `/tema/<slug>`, en los HTML estáticos de `postbuild.mjs` y en `sitemap.xml`.
- **Tema personalizado:** crea la carpeta en `src/themes/<nombre>/`, regístralo en `src/routes.js` (con `lazy(...)` y sus `aliases` si aplica) y añade su metadato en `scripts/postbuild.mjs` y `src/landing-options/shared/templates.js`.

## Accesibilidad y SEO

- Respeta `prefers-reduced-motion` de forma global (CSS + Framer Motion + temporizadores/canvas).
- Navegación completa por teclado (`:focus-visible`, enlace de salto, modales con `role="dialog"`, focus trap y `Escape`).
- Enlaces antiguos con `#/...` redirigen automáticamente a rutas limpias sin romper URLs ya compartidas.
