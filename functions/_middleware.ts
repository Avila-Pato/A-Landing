// Middleware de Cloudflare Pages (Pages Functions): corre en el servidor de Cloudflare en cada visita,
// antes de entregar la página. Lee el subdominio y decide qué landing mostrar.
//   vida.a-linea.cl/            → landing de clientes (la raíz del sitio)
//   red.a-linea.cl/             → landing de odontólogos, en la raíz (se sirve /odontologos sin cambiar la URL)
//   <subdominio>/odontologos    → 301 a red.a-linea.cl/ (una sola dirección por landing)
// Otros dominios (localhost, *.pages.dev de las vistas previas) pasan sin cambios.
// Los subdominios se definen en src/middleware/subdominios.ts
import { SUBDOMINIOS } from "../src/middleware/subdominios";

// Tipos mínimos de Pages Functions (así no hace falta instalar @cloudflare/workers-types)
interface Contexto {
	request: Request;
	next: () => Promise<Response>;
	env: { ASSETS: { fetch: (request: Request) => Promise<Response> } };
}

const sinBarraFinal = (ruta: string) => ruta.replace(/\/+$/, "") || "/";

export const onRequest = async ({ request, next, env }: Contexto) => {
	const url = new URL(request.url);
	const sitio = SUBDOMINIOS[url.hostname as keyof typeof SUBDOMINIOS];
	if (!sitio) return next();

	// Raíz de un subdominio cuya landing no está en la raíz: se entrega esa página con la misma URL
	if (sinBarraFinal(url.pathname) === "/" && sitio.ruta !== "/") {
		const interna = new URL(`${sitio.ruta}/${url.search}`, url);
		return env.ASSETS.fetch(new Request(interna, request));
	}

	return next();
};
