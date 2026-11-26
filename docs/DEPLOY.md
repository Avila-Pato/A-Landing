# Despliegue: Azure Static Web Apps + Cloudflare DNS + Turnstile

## Arquitectura

```
Visitante ──DNS (Cloudflare)──▶ Azure Static Web App
                                 ├─ /            → HTML estático (Astro, carpeta dist/)
                                 └─ /api/contact → Azure Function administrada (carpeta api/)
                                                     └─ valida token con Turnstile siteverify
```

| Pieza | Archivo |
|---|---|
| Formulario + widget Turnstile | (pendiente) — debe enviar `cf-turnstile-response` a `/api/contact` |
| Función que valida y recibe el lead | `api/src/functions/contact.js` |
| Config de SWA (runtime API, headers, caché) | `public/staticwebapp.config.json` (se copia a `dist/`) |
| CI/CD | `.github/workflows/azure-static-web-apps.yml` |

## 1. Cloudflare Turnstile

1. Cloudflare Dashboard → **Turnstile** → *Add widget*.
2. Modo: **Managed**. Hostnames: `tudominio.cl`, `www.tudominio.cl`, `<app>.azurestaticapps.net` y `localhost`.
3. Guarda la **Site Key** (pública) y la **Secret Key** (privada).

## 2. Azure Static Web App

1. Portal Azure → *Create Static Web App* → plan **Free** (o Standard si necesitas SLA).
2. Deployment source: **GitHub** (repo y rama `main`). Azure crea su propio workflow:
   **bórralo** y deja solo `.github/workflows/azure-static-web-apps.yml`, o copia el nombre del secret que generó.
3. *Settings → Environment variables* (son de la Function, en runtime):
   - `TURNSTILE_SECRET_KEY` = Secret Key de Turnstile
   - `TURNSTILE_ALLOWED_HOSTNAMES` = `tudominio.cl,www.tudominio.cl,<app>.azurestaticapps.net`
   - `MAILSENDER_FUNCTION_KEY` = Function Key de AzFunc.MailSender (`fn-mail-oriont`)
   - `LEAD_TO_EMAIL` = destinatarios de los leads, separados por coma
   - Opcionales: `MAILSENDER_URL` (default `https://fn-mail-oriont.azurewebsites.net/api`),
     `MAILSENDER_FROM_ALIAS` (default `dental_cl`), `MAILSENDER_PROVIDER` (`GRAPH` por defecto o `MANDRILL`)
4. *Overview → Manage deployment token* → cópialo.

## 3. GitHub (repo)

*Settings → Secrets and variables → Actions*:

| Tipo | Nombre | Valor |
|---|---|---|
| Secret | `AZURE_STATIC_WEB_APPS_API_TOKEN` | deployment token de SWA |
| Variable | `PUBLIC_TURNSTILE_SITE_KEY` | Site Key de Turnstile (se incrusta en el build) |

Push a `main` → despliega producción. Cada PR genera un entorno de preview.

## 4. Cloudflare DNS → dominio propio

En SWA: *Settings → Custom domains → Add → Custom domain on other DNS*.

**Subdominio `www`**
| Tipo | Nombre | Contenido | Proxy |
|---|---|---|---|
| CNAME | `www` | `<app>.azurestaticapps.net` | **DNS only (nube gris)** |

**Dominio raíz (`tudominio.cl`)** — validación por TXT:
| Tipo | Nombre | Contenido | Proxy |
|---|---|---|---|
| TXT | `@` (o `_dnsauth`, según indique Azure) | código que entrega Azure | — |
| CNAME | `@` | `<app>.azurestaticapps.net` (Cloudflare lo aplana) | **DNS only** |

Notas:
- Mantén la **nube gris** al menos hasta que Azure valide el dominio y emita el certificado; si
  la activas (proxy naranja), pon SSL/TLS en **Full (strict)** y ten en cuenta que la renovación
  automática del certificado de Azure puede fallar con proxy. Lo más simple: nube gris.
- Redirección raíz ↔ www: configura una en Cloudflare (*Rules → Redirect Rules*) o en SWA
  marcando uno como dominio por defecto.

## 5. Desarrollo local

```bash
cp .env.example .env
cp api/local.settings.example.json api/local.settings.json   # sin llaves; las llaves van en .env
npm install && (cd api && npm install)

# Opción A – solo frontend (el envío del form fallará, no hay /api):
astro dev --background

# Opción B – frontend + API con el emulador de SWA:
npm i -g @azure/static-web-apps-cli azure-functions-core-tools@4
swa start http://localhost:4321 --run "npm run dev" --api-location api
# abre http://localhost:4280
```

Todas las llaves van en `.env` (la API lo lee en local). Para pruebas puedes usar las **claves de prueba
oficiales** de Cloudflare: site `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`.

## Envío de leads (MailSender)

`api/src/services/email.js` encola cada lead en AzFunc.MailSender (`POST /api/email`, servidor a
servidor, con la Function Key). Turnstile lo valida nuestra propia API antes de enviar.

- Un `202` de MailSender solo significa "encolado". Si el envío falla después (alias/provider
  incompatibles, provider caído), el formulario igual muestra éxito: busca el `id` que queda en el
  log `Lead encolado en MailSender` dentro de Application Insights de MailSender.
- MailSender no soporta `reply-to`: el correo del lead trae un enlace `mailto:` al interesado.
