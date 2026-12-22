import { origen } from "@/middleware/subdominios";
import { MAILSENDER_URL, FROM_ALIAS, PROVIDER, type CorreoFormulario } from "@/config/mailSender";

// Campos internos del formulario que no van en el correo
const NO_SON_DATOS = new Set(["cf-turnstile-response", "_hp"]);

// Base64 de un texto con tildes/ñ (btoa solo acepta latin1)
const aBase64 = (texto: string) => btoa(String.fromCharCode(...new TextEncoder().encode(texto)));

// Logs solo en `astro dev`; en producción no se imprime nada.
const log = (...args: unknown[]) => import.meta.env.DEV && console.log("[MailSender]", ...args);

/** Envía el formulario a MailSender con los parámetros que pide /api/form-email.
 *  correo: asunto y plantilla propios de cada formulario (odontólogos o clientes). */
export async function sendFormEmail(f: FormData, loadTime: number, correo: CorreoFormulario) {
	const templateB64 = aBase64(correo.plantilla);
	// Todos los campos del formulario pasan como placeholders: cada plantilla usa los suyos
	const placeholders = {
		...Object.fromEntries([...f.entries()].filter(([k]) => !NO_SON_DATOS.has(k)).map(([k, v]) => [k, String(v)])),
		// Desde dónde se envió (ver src/middleware/subdominios.ts)
		origen: origen(),
	};
	const body = {
		turnstileToken: f.get("cf-turnstile-response") || "",
		_hp: f.get("_hp") || "",
		_ts: loadTime.toString(),
		messages: [
			{
				templateB64,
				subject: correo.asunto,
				to: correo.destinatarios,
				fromAlias: FROM_ALIAS,
				provider: PROVIDER,
				placeholders,
			},
		],
	};


	// Respuesta del Formulario ver consola
	const token = String(body.turnstileToken);
	log("POST", MAILSENDER_URL);
	log("turnstileToken:", token ? `${token.slice(0, 20)}… (${token.length} chars)` : "VACÍO");
	log("_hp:", body._hp ? `"${body._hp}"  honeypot lleno` : "vacío");
	log("segundos desde la carga:", ((Date.now() - loadTime) / 1000).toFixed(1), "(mínimo 3)");
	log("mensaje:", JSON.stringify({ ...body.messages[0], templateB64: `${templateB64.length} chars` }, null, 2));

	const res = await fetch(MAILSENDER_URL, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
	});

	log("respuesta:", res.status, await res.clone().text());
	return res;
}
