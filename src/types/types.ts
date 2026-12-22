export type FormFieldType = "text" | "email" | "tel" | "select";

export interface FormField {
  name: string;
  label: string;
  type: FormFieldType;
  placeholder?: string;
  required?: boolean;
  options?: string[]; // solo para type "select"
  maxLength?: number;
  autocomplete?: string;
  mitad?: boolean; // en móvil ocupa media fila (comparte línea con el siguiente campo)
}

// Resumen corto de la política de privacidad, para reutilizar fuera de /privacidad (ej. junto al formulario).
export interface PrivacyPoint {
  titulo: string;
  texto: string;
}

export interface PrivacySummary {
  href: string; // página completa
  actualizado: string;
  puntos: PrivacyPoint[];
}

// TODO: mover a src/data/ (aquí solo deberían ir tipos)
export const PRIVACY: PrivacySummary = {
  href: "/privacidad#privacidad",
  actualizado: "diciembre de 2026",
  puntos: [
    {
      titulo: "Qué datos recogemos",
      texto: "Solo los que ingresas en el formulario: nombre, correo y teléfono, y opcionalmente tu clínica y ciudad. No pedimos datos de salud ni bancarios.",
    },
    {
      titulo: "Para qué los usamos",
      texto: "Únicamente para contactarte, darte información sobre A-línea y, si corresponde, coordinar una evaluación o alianza. No vendemos ni cedemos tus datos.",
    },
    {
      titulo: "Tus derechos",
      texto: "Puedes pedir acceder a tus datos, corregirlos, eliminarlos u oponerte a su uso escribiéndonos en cualquier momento.",
    },
  ],
};
