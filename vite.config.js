import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * En compilaciones para Cloudflare Pages (`DEPLOY_TARGET=cloudflare`) desactiva
 * el script de rescate SPA de GitHub Pages (`/?p=...`) en `index.html`.
 */
function deployTargetHtmlPlugin() {
  const target = (process.env.DEPLOY_TARGET || 'cloudflare').trim().toLowerCase();
  return {
    name: 'deploy-target-html',
    transformIndexHtml(html) {
      if (target !== 'cloudflare') return html;
      return html.replace(
        /\s*<!-- GHPAGES_SPA_RESCUE_START -->[\s\S]*?<!-- GHPAGES_SPA_RESCUE_END -->\s*/g,
        '\n'
      );
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), deployTargetHtmlPlugin()],
  base: '/',
});
