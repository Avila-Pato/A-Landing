// AzFunc.MailSender (POST /api/form-email, público, sin Function Key).

// En local pasa por el proxy de astro.config.mjs (evita CORS); en producción va directo.
export const MAILSENDER_URL = import.meta.env.DEV
	? "/mailsender/form-email"
	: "https://fn-mail-oriont.azurewebsites.net/api/form-email";

export const FROM_ALIAS = "dental_cl";
export const PROVIDER = "GRAPH";
export const LEAD_TO = ["patricio.avila@oriont.cl", "ali.gonzalezqa@oriont.cl"];

// Cada formulario manda su propio correo (asunto y plantilla). Las plantillas son HTML con {{campo}}
// por cada name del formulario; se pasan a Base64 al enviarlas (ver services/mailSender.ts).
export interface CorreoFormulario {
	asunto: string;
	plantilla: string;
}

// Formulario de la vista de odontólogos
const CORREO_ODONTOLOGOS: CorreoFormulario = {
	asunto: "Nuevo contacto de odontólogo",
	plantilla:
		"<h2>Nuevo contacto desde la web (odontólogos)</h2><p><b>Nombre:</b> {{nombre}}<br><b>Correo:</b> {{email}}<br><b>Teléfono:</b> {{telefono}}<br><b>Clínica:</b> {{clinica}}<br><b>Región:</b> {{region}}</p>",
};

// Formulario de la vista de clientes: solicitud de evaluación con día y hora
const CORREO_CLIENTES: CorreoFormulario = {
	asunto: "Nueva solicitud de evaluación",
	plantilla:
		"<h2>Nueva solicitud de evaluación (clientes)</h2><p><b>Nombre:</b> {{nombre}}<br><b>Correo:</b> {{email}}<br><b>Teléfono:</b> {{telefono}}<br><b>Región:</b> {{region}}<br><b>Día:</b> {{fecha}}<br><b>Hora:</b> {{hora}}</p>",
};

// El formulario elige su correo por nombre (prop "correo" de FormularioContacto.astro)
export const CORREOS = { odontologos: CORREO_ODONTOLOGOS, clientes: CORREO_CLIENTES };
export type NombreCorreo = keyof typeof CORREOS;
