// @ts-check
import { defineConfig } from 'astro/config';
// Plugin de Vite que genera los mapas de profundidad (foto.depth.png) en el build
import { depthMaps } from 'img-auto-parallax-build/vite';

import tailwindcss from '@tailwindcss/vite';

import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  // URL pública del sitio: se usa para armar URLs absolutas (canonical, og:image, og:url)
  site: 'https://a-linea.cl',

  // Escucha en IPv4 e IPv6 (0.0.0.0), necesario para que el túnel de cloudflared llegue al dev server.
  server: { host: true },

  vite: {
    optimizeDeps: {
      exclude: ['img-auto-parallax', 'onnxruntime-web'],
    },

    plugins: [tailwindcss(), depthMaps({ include: 'public/images/*.{jpg,png}' })],

    server: {
       allowedHosts: ['.trycloudflare.com'],
      // Solo en `astro dev`: reenvía /mailsender/* a MailSender para probar en local
      // sin depender del CORS de fn-mail-oriont. En producción se llama directo.
      proxy: {
        '/mailsender': {
          target: 'https://fn-mail-oriont.azurewebsites.net',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/mailsender/, '/api'),
        },
      },
    },
  },

  // Sitemap para Google (se genera en el build: /sitemap-index.xml).
  // Se excluyen las páginas de prueba, que además llevan noindex.
  integrations: [
    sitemap({
      filter: (page) => !/\/(anterior|oriont-landing)\/?$/.test(page),
    }),
  ],
  
});