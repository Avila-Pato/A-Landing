import { MAILSENDER_URL, FROM_ALIAS, PROVIDER, LEAD_TO, TEMPLATE_B64 } from "../config/mailSender";

// Logs solo en `astro dev`; en producción no se imprime nada.
const log = (...args: unknown[]) => import.meta.env.DEV && console.log("[MailSender]", ...args);

/** Envía el formulario a MailSender con los parámetros que pide /api/form-email. */
export async function sendFormEmail(f: FormData, loadTime: number) {
	const body = {
		turnstileToken: f.get("cf-turnstile-response") || "",
		_hp: f.get("_hp") || "",
		_ts: loadTime.toString(),
		messages: [
			{
				templateB64: TEMPLATE_B64,
				subject: "Nuevo contacto",
				to: LEAD_TO,
				fromAlias: FROM_ALIAS,
				provider: PROVIDER,
				placeholders: {
					nombre: f.get("nombre"),
					email: f.get("email"),
					telefono: f.get("telefono"),
					clinica: f.get("clinica"),
					region: f.get("region"),
				},
			},
		],
	};


	// Respuesta del Formulario ver consola
	const token = String(body.turnstileToken);
	log("POST", MAILSENDER_URL);
	log("turnstileToken:", token ? `${token.slice(0, 20)}… (${token.length} chars)` : "VACÍO");
	log("_hp:", body._hp ? `"${body._hp}"  honeypot lleno` : "vacío");
	log("segundos desde la carga:", ((Date.now() - loadTime) / 1000).toFixed(1), "(mínimo 3)");
	log("mensaje:", { ...body.messages[0], templateB64: `${TEMPLATE_B64.length} chars` });

	const res = await fetch(MAILSENDER_URL, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
	});

	log("respuesta:", res.status, await res.clone().text());
	return res;
}
