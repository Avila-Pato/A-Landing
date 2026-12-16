// Enlaces que se repiten en varias secciones: se cambian aquí una sola vez.

// Destino de todos los botones "Agenda tu evaluación".
// Pendiente: reemplazar por la URL real del sistema de agenda (ej. "https://agenda.a-linea.cl").
// Mientras tanto lleva al formulario de contacto de la misma página.
export const AGENDA_URL = "#contacto";

// Los enlaces externos (http/https) se abren en otra pestaña; los internos (#seccion), en la misma.
export const esExterno = (href: string) => /^https?:\/\//.test(href);
