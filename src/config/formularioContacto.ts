// Campos que comparten los formularios de las dos vistas. Cada vista arma su lista con estos
// más los suyos (odontólogos: "Clínica"; clientes: día y hora con SelectorFechaHora).
import type { FormField } from "@/types/types";

export const REGIONES = [
	"Arica y Parinacota", "Tarapacá", "Antofagasta", "Atacama", "Coquimbo", "Valparaíso",
	"Metropolitana", "O'Higgins", "Maule", "Ñuble", "Biobío", "La Araucanía",
	"Los Ríos", "Los Lagos", "Aysén", "Magallanes",
];

// Nombre, correo y teléfono (obligatorios en los dos formularios)
export const CAMPOS_PERSONA: FormField[] = [
	{ name: "nombre", label: "Nombre completo", type: "text", placeholder: "Tu nombre", required: true, maxLength: 120, autocomplete: "name" },
	{ name: "email", label: "Correo electrónico", type: "email", placeholder: "nombre@correo.com", required: true, maxLength: 200, autocomplete: "email" },
	{ name: "telefono", label: "Teléfono", type: "tel", placeholder: "+56 9 1234 5678", required: true, maxLength: 40, autocomplete: "tel" },
];

export const CAMPO_REGION: FormField = { name: "region", label: "Ciudad / Región", type: "select", placeholder: "Selecciona tu ciudad o región", options: REGIONES };
