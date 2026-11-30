import type { ImageMetadata } from "astro";

export type StepIcon = "consulta" | "escaneo" | "paquete" | "evolucion";

export interface Step {
  title: string;
  text: string;
  icon?: StepIcon; // ícono de la tarjeta de pasos en móvil
  image?: ImageMetadata; // importada desde src/assets (no usar rutas en texto)
  imagePosition?: string; // parte de la foto que se ve al recortar, ej. "top", "bottom", "center 20%"
}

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

// Etiqueta sobre una foto, unida por una línea punteada a un punto. Coordenadas en % (0–100).
export interface Marcador {
  titulo: string;
  texto: string;
  punto: [number, number]; // dónde va el punto (x, y)
  desde: [number, number]; // dónde empieza la línea (borde de la etiqueta)
  etiqueta: { x: number; y: number; lado?: "izquierda" | "derecha" }; // x se mide desde el lado indicado
}
