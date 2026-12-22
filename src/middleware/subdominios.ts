// Middleware de subdominios: el único lugar donde se define qué subdominio muestra qué landing. Lo usan:
// - Azure Static Web Apps (sitio estático): la redirección en el navegador de pages/index.astro.
// - Cloudflare Pages: functions/_middleware.ts, en el servidor (entrega la landing en la raíz del subdominio).
// - El origen de los correos (services/mailSender.ts) y el canonical de odontólogos.
// Ojo: no crear aquí un index.ts, Astro lo tomaría como su middleware de servidor.

export const SUBDOMINIOS = {
	"vida.a-linea.cl": { vista: "clientes", ruta: "/" },
	"red.a-linea.cl": { vista: "odontologos", ruta: "/odontologos" },
} as const;

export type Subdominio = keyof typeof SUBDOMINIOS;
export type Vista = (typeof SUBDOMINIOS)[Subdominio]["vista"];

// Subdominio de cada vista (ej. SUBDOMINIO_DE.odontologos → "red.a-linea.cl")
export const SUBDOMINIO_DE = Object.fromEntries(
	Object.entries(SUBDOMINIOS).map(([dominio, { vista }]) => [vista, dominio]),
) as Record<Vista, Subdominio>;

// URL pública de cada vista, para el canonical (ej. "https://red.a-linea.cl/odontologos")
export const urlDeVista = (vista: Vista) => `https://${SUBDOMINIO_DE[vista]}${SUBDOMINIOS[SUBDOMINIO_DE[vista]].ruta}`;

// Desde dónde se envió un formulario: subdominio + página (ej. "vida.a-linea.cl/"). Solo en el navegador.
export const origen = () => `${location.hostname}${location.pathname}`;
