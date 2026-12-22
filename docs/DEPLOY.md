# Despliegue: subdominios vida / red + Turnstile

Las dos landings son un solo sitio estático (Astro, carpeta `dist/`) con dos subdominios de a-linea.cl:

| Subdominio | Landing |
|---|---|
| `vida.a-linea.cl` | Clientes (raíz del sitio) |
| `red.a-linea.cl` | Odontólogos (`/odontologos`) |

El sitio principal `a-linea.cl` / `www.a-linea.cl` es otro sitio y no se toca. El DNS de a-linea.cl está en
Cloudflare. El hosting es **Cloudflare Workers** (proyecto `a-landing`). El código también sirve para **Azure
Static Web Apps**, pero su workflow de GitHub Actions se borró (ver 2a para volver a usarlo).

| Pieza | Archivo |
|---|---|
| Qué subdominio muestra qué landing | `src/middleware/subdominios.ts` |
| Azure: redirección en el navegador (`red.a-linea.cl/` → `/odontologos`) | `src/pages/index.astro` |
| Cloudflare: Worker (`red.a-linea.cl/` muestra odontólogos sin cambiar la URL) | `worker/index.ts`, `wrangler.jsonc` |
| Cabeceras, caché y 404 | Azure: `public/staticwebapp.config.json` · Cloudflare: `public/_headers` |
| Envío de formularios | `src/scripts/formularioContacto.ts`, `src/services/mailSender.ts` |
| Destinatarios, asuntos y plantillas de correo | `src/config/mailSender.ts` |

## 1. Turnstile (Cloudflare)

Turnstile → el widget de la landing → *Hostname Management*: agregar `vida.a-linea.cl`, `red.a-linea.cl` y
`localhost`. La **Site Key** se usa en el build (`PUBLIC_TURNSTILE_SITE_KEY`). La Secret Key la tiene
fn-mail-oriont (MailSender) y debe ser la pareja de esa Site Key.

## 2a. Hosting en Azure Static Web Apps (no se usa hoy)

0. Recuperar el workflow borrado: `git checkout aca9443 -- .github/workflows/azure-static-web-apps.yml`.
1. Crear un Static Web App nuevo (ej. `a-linea-subdominios`), separado del sitio principal. Deployment source:
   *Other* (el workflow del paso 0).
2. *Overview → Manage deployment token* → copiarlo.
3. GitHub → repo → *Settings → Secrets and variables → Actions*:

   | Tipo | Nombre | Valor |
   |---|---|---|
   | Secret | `AZURE_STATIC_WEB_APPS_API_TOKEN` | deployment token |
   | Variable | `PUBLIC_TURNSTILE_SITE_KEY` | Site Key de Turnstile |

4. Push a `main` → publica. Cada PR a `main` genera una vista previa.
5. Subdominios: en Cloudflare DNS crear `CNAME vida` y `CNAME red` → `<app>.azurestaticapps.net`, con
   **proxy desactivado (nube gris)**. Luego en Azure → *Custom domains → Add → Custom domain on other DNS*.

## 2b. Hosting en Cloudflare Workers

Proyecto `a-landing` en *Workers & Pages*, conectado al repo `Avila-Pato/A-Landing`, rama `main`.

1. *Settings → Build*: build `npm run build`, deploy `npx wrangler deploy`, root `/`. La versión de Node sale
   de `.node-version`.
2. *Settings → Build → Variables and secrets*: agregar `PUBLIC_TURNSTILE_SITE_KEY` (la misma de `.env`). Sin
   ella el build falla (`PUBLIC_TURNSTILE_SITE_KEY is missing`): `.env` no se sube a GitHub.
3. *Settings → Domains & Routes*: agregar `vida.a-linea.cl` y `red.a-linea.cl` como *Custom domain*.

`wrangler.jsonc` sirve `dist/` como assets estáticos. El Worker (`worker/index.ts`) solo corre en `/`: en
`red.a-linea.cl/` entrega la landing de odontólogos. Las demás rutas las sirve Cloudflare directo, con las
cabeceras de `public/_headers` y `dist/404.html` para rutas que no existen.

Probar en local antes de subir: `npm run build` y luego `npx wrangler dev`
(`curl -H "Host: red.a-linea.cl" http://localhost:8787/` debe devolver la landing de odontólogos).

## 3. Correos

- fn-mail-oriont responde `202 {"status":"received"}` a todo, incluso a envíos que después descarta
  (token de Turnstile inválido, honeypot, etc.). El 202 no confirma que el correo salió: si no llega,
  revisar los registros de fn-mail-oriont en Azure.
- Con la clave de prueba de Turnstile (`1x00000000000000000000AA`) el token es falso y los correos no llegan.
- fn-mail-oriont debe aceptar llamadas (CORS) desde `https://vida.a-linea.cl` y `https://red.a-linea.cl`.

## 4. Desarrollo local

```bash
npm install
astro dev --background   # http://localhost:4321
```

En local `/` muestra clientes y `/odontologos` odontólogos (los subdominios no aplican).
`.env.development` usa la clave de prueba de Turnstile; para probar envíos reales, poner ahí la Site Key real
(con `localhost` permitido en el widget).
