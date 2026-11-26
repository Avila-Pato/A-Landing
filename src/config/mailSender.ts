// AzFunc.MailSender (POST /api/form-email, público, sin Function Key).

// En local pasa por el proxy de astro.config.mjs (evita CORS); en producción va directo.
export const MAILSENDER_URL = import.meta.env.DEV
	? "/mailsender/form-email"
	: "https://fn-mail-oriont.azurewebsites.net/api/form-email";

export const FROM_ALIAS = "dental_cl";
export const PROVIDER = "GRAPH";
export const LEAD_TO = ["patricio.avila@oriont.cl", "ali.gonzalezqa@oriont.cl"];

// HTML con {{nombre}}, {{email}}, {{telefono}}, {{clinica}}, {{region}} en Base64.
export const TEMPLATE_B64 =
	"PGgyPk51ZXZvIGNvbnRhY3RvIGRlc2RlIGxhIHdlYjwvaDI+PHA+PGI+Tm9tYnJlOjwvYj4ge3tub21icmV9fTxicj48Yj5Db3JyZW86PC9iPiB7e2VtYWlsfX08YnI+PGI+VGVsw6lmb25vOjwvYj4ge3t0ZWxlZm9ub319PGJyPjxiPkNsw61uaWNhOjwvYj4ge3tjbGluaWNhfX08YnI+PGI+UmVnacOzbjo8L2I+IHt7cmVnaW9ufX08L3A+";
