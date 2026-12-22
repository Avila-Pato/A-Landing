// Enlaces que se repiten en varias secciones: se cambian aquí una sola vez.

// Destino de todos los botones "Agenda tu evaluación".
// Pendiente: reemplazar por la URL real del sistema de agenda (ej. "https://agenda.a-linea.cl").
// Mientras tanto lleva al formulario de contacto de la misma página.
export const AGENDA_URL = "#contacto";

// Los enlaces externos (http/https) se abren en otra pestaña; los internos (#seccion), en la misma.
export const esExterno = (href: string) => /^https?:\/\//.test(href);

// Subdominios de cada vista: clientes en vida.a-linea.cl (`site` de astro.config.mjs) y odontólogos en red.a-linea.cl.
// Los dos apuntan al mismo sitio en Azure; al entrar por red.a-linea.cl, la raíz lleva a /odontologos.
export const DOMINIO_ODONTOLOGOS = "red.a-linea.cl";
export const URL_ODONTOLOGOS = `https://${DOMINIO_ODONTOLOGOS}/odontologos`;
