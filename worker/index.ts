// Worker de Cloudflare: sirve el sitio estático de dist/ y decide qué landing mostrar según el subdominio.
//   vida.a-linea.cl/   → landing de clientes (la raíz del sitio, se entrega tal cual)
//   red.a-linea.cl/    → landing de odontólogos, en la raíz (se sirve /odontologos sin cambiar la URL)
// Otros dominios (localhost, *.workers.dev de las vistas previas) pasan sin cambios.
// Los subdominios se definen en src/middleware/subdominios.ts.
//
// Solo corre en "/" (ver run_worker_first en wrangler.jsonc): el resto de las rutas las entrega
// Cloudflare directo desde dist/, con las cabeceras de public/_headers.
import { SUBDOMINIOS } from "../src/middleware/subdominios";

// Tipos mínimos del Worker (así no hace falta instalar @cloudflare/workers-types)
interface Env {
	ASSETS: { fetch: (request: Request) => Promise<Response> };
}

// public/_headers no se aplica a lo que responde el Worker: se repiten aquí las de "/*"
const CABECERAS: Record<string, string> = {
	"X-Content-Type-Options": "nosniff",
	"X-Frame-Options": "DENY",
	"Referrer-Policy": "strict-origin-when-cross-origin",
	"Permissions-Policy": "camera=(), microphone=(), geolocation=()",
	"Strict-Transport-Security": "max-age=31536000; includeSubDomains",
};

const sinBarraFinal = (ruta: string) => ruta.replace(/\/+$/, "") || "/";

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);
		const sitio = SUBDOMINIOS[url.hostname as keyof typeof SUBDOMINIOS];

		// Raíz de un subdominio cuya landing no está en la raíz: se entrega esa página con la misma URL
		let pedido = request;
		if (sitio && sinBarraFinal(url.pathname) === "/" && sitio.ruta !== "/") {
			pedido = new Request(new URL(`${sitio.ruta}/${url.search}`, url), request);
		}

		const respuesta = await env.ASSETS.fetch(pedido);
		const conCabeceras = new Response(respuesta.body, respuesta);
		for (const [nombre, valor] of Object.entries(CABECERAS)) conCabeceras.headers.set(nombre, valor);
		return conCabeceras;
	},
};
