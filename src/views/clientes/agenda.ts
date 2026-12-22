// Horarios que se ofrecen en "Selecciona la hora" del formulario de clientes.
// PENDIENTE: hoy es una lista fija (igual para todos los días). Cuando exista el sistema de agenda,
// la disponibilidad real debe venir de ahí (ej. un fetch por día) en vez de esta lista.
export const HORARIOS: { hora: string; agotado?: boolean }[] = [
	{ hora: "11:30" },
	{ hora: "12:00" },
	{ hora: "13:00" },
	{ hora: "14:00" },
	{ hora: "15:00" },
	{ hora: "15:30" },
	{ hora: "16:00", agotado: true },
	{ hora: "16:30" },
	{ hora: "17:00", agotado: true },
	{ hora: "17:30" },
	{ hora: "18:00" },
	{ hora: "18:30", agotado: true },
];
