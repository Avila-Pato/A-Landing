
// ── Layout ────────────────────────────────────────────────
export const layout = {
  // Contenedor de cada sección: mismo margen lateral que el hero
  seccion: "w-full px-(--page-gutter)",
  // Ancho máximo del contenido, centrado: evita que todo se estire en monitores grandes
  contenido: "mx-auto w-full max-w-full",
  contenido_imagen: "mx-auto w-full max-w-[1720px]"
};

// ── Texto ─────────────────────────────────────────────────
export const texto = {
  primario: "text-(--texto-primario)", 
  secundario: "text-(--texto-secundario)", 
  claro: "text-(--paleta-primaria)",
  apagado: "text-gray-500 font-normal", 
  font: "font-sans",
  textGris: "text-(--paleta-gris)"
};

// ── Encabezados de sección (iguales en todas las secciones) ──
export const seccion = {
  titulo: "text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-wide",
  subtitulo: "text-lg md:text-xl leading-relaxed",
  imagen: "rounded-2xl",
};

// ── Fondos y texto ────────────────────────────────────────────────
export const fondo = {
  blanco: "bg-(--paleta-secundaria)",
};

// ── Botones ───────────────────────────────────────────────
export const boton = {
  base: "inline-block rounded-full font-display font-semibold cursor-pointer transition duration-100 active:scale-95",
  borde: "border border-(--azul-principal)",
  texto: "text-(--second-color)",
  textoPrimario: "text-(--texto-primario)",
  sombra:
    "shadow-[4px_8px_6px_-1px_rgba(0,0,0,0.2),0_12px_4px_-1px_rgba(0,0,0,0.06)]",
  primario: "bg-(--paleta-primaria) hover:bg-(--paleta-secundaria)",
  secundario: "bg-(--paleta-secundaria) hover:bg-(--paleta-primaria)",
  // Botones de acción homogéneos en toda la web: mismo alto, padding simétrico e ícono + texto centrados.
  // (el ícono lleva su propio ancho y el gap es fijo, así el contenido no queda corrido a un lado)
  cta: "inline-flex items-center justify-center gap-[0.6em] rounded-full border border-(--azul-principal) bg-(--azul-principal) px-[1.75em] py-[0.85em] font-display font-semibold leading-none text-white shadow-[0_6px_16px_rgb(20_94_157/0.25)] cursor-pointer transition duration-150 hover:bg-(--second-color) hover:border-(--second-color) active:scale-95",
  ctaSecundario: "inline-flex items-center justify-center gap-[0.6em] rounded-full border border-(--azul-principal) bg-white px-[1.75em] py-[0.85em] font-display font-semibold leading-none text-(--azul-principal) cursor-pointer transition duration-150 hover:bg-(--azul-muy-claro) active:scale-95",
};

// ── Formulario ────────────────────────────────────────────
export const formulario = {
  label: "font-semibold text-(--texto-primario)",
  // El placeholder de ejemplo queda siempre visible (la etiqueta vive arriba, sobre el borde)
  input:
    "w-full rounded-lg border border-(--azul-suave) bg-(--paleta-secundaria) px-4 pt-4 pb-3 text-sm text-(--paleta-terciaria) placeholder:text-(--texto-secundario) focus:outline-none focus:border-(--azul-principal) focus:ring-2 focus:ring-(--azul-principal)/30 transition-colors group-data-[invalid]:border-red-500 group-data-[invalid]:focus:ring-red-500/30",
  // Etiqueta flotante: píldora blanca que se apoya sobre el borde del campo
  labelFlotante:
    "pointer-events-none absolute left-3 px-2 py-0.5 rounded-full bg-(--paleta-secundaria) leading-none transition-all duration-150 group-data-[invalid]:text-red-600!",
  // Siempre arriba, apoyada sobre el borde del campo
  labelArriba: "top-0 -translate-y-1/2 text-[13px] font-bold text-(--second-color) shadow-sm",
  error: "min-h-4 pl-1 text-xs font-semibold text-red-600",
};

// ── Hero ──────────────────────────────────────────────────
export const hero = {
  boton: "w-full sm:w-auto py-[1em] px-[2.5em]",
  statNumero: "text-[clamp(1.25rem,2vw,3rem)] leading-tight font-bold",
  statLabel: "text-[clamp(0.75rem,1.05vw,1.6rem)] text-gray-400",
};
