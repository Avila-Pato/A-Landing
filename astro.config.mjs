// @ts-check
import { defineConfig, envField } from 'astro/config';
// Plugin de Vite que genera los mapas de profundidad (foto.depth.png) en el build
import { depthMaps } from 'img-auto-parallax-build/vite';

import tailwindcss from '@tailwindcss/vite';

import sitemap from '@astrojs/sitemap';

import { readdir, rm} from 'node:fs/promises';


// img-auto-parallax trae modelos de IA para calcular la profundidad
// en el navegador, como usamos src.depth nunca se descargan:
// con esta funcion se borran del build para no subir los modelos en cada deploy



/** @returns {import('astro').AstroIntegration} */
function quitarModelosParallas() {
  return {
    name: 'quitar-modelos-parallax',
    hooks: {
      'astro:build:done': async ({ dir, logger}) => {
        const carpeta = new URL('_astro/', dir);
        const archivos = await readdir(carpeta);
        const sobran = archivos.filter((f) => /\.(onnx|wasm)$/.test(f) || f.startsWith('ort.'));
        await Promise.all(sobran.map((f) => rm(new URL(f, carpeta))));
        logger.info(`Se borraron ${sobran.length} modelos de IA de img-auto-parallax del build`);
      }
    }
  }
}


// https://astro.build/config
export default defineConfig({
  // URL pública del sitio: se usa para armar URLs absolutas (canonical, og:image, og:url)
  site: 'https://vida.a-linea.cl', // landing de clientes; odontólogos en red.a-linea.cl (ver src/middleware/subdominios.ts)

  // Escucha en IPv4 e IPv6 (0.0.0.0), necesario para que el túnel de cloudflared llegue al dev server.
  server: { host: true },

  // Dos vistas: /odontologos (dominio principal) y /clientes. La raíz lleva a odontólogos.
  redirects: {
    // La vista de clientes vive en la raíz (vida.a-linea.cl); se mantiene /clientes por enlaces antiguos.
    '/clientes': '/',
  },

  // Variables de entorno validadas: si falta una obligatoria, el build se detiene con un aviso.
  // Valores: .env (producción/build) y .env.development (npm run dev).
  env: {
    schema: {
      // Site key pública de Cloudflare Turnstile: sin ella el formulario no puede enviarse
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({ context: 'client', access: 'public' }),
    },
  },

  vite: {
    optimizeDeps: {
      exclude: ['img-auto-parallax', 'onnxruntime-web'],
    },

    plugins: [tailwindcss(), depthMaps({ include: 'public/images/*.{jpg,png}' })],

    server: {
      allowedHosts: ['.trycloudflare.com'],
      // El proyecto vive en OneDrive: los eventos de archivo de Windows llegan tarde o se pierden.
      // Polling hace que el watcher detecte los cambios de forma confiable.
      watch: { usePolling: true, interval: 300 },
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

  // Sitemap para Google (se genera en el build: /sitemap-index.xml)
  integrations: [
    // /odontologos se publica en red.a-linea.cl (su canonical), así que no va en el sitemap de vida.a-linea.cl
    sitemap({ filter: (pagina) => !pagina.includes('/odontologos') }),
    quitarModelosParallas(),
  ],
  
});