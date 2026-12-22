// Lógica común de los formularios de contacto (vista de clientes y de odontólogos):
// validación de campos, Turnstile diferido, envío a MailSender, confirmación de envío y aviso (toast) de error.
// La usa components/sections/FormularioContacto.astro; cada formulario dice en data-correo qué correo envía.
import { sendFormEmail } from "@/services/mailSender";
import { CORREOS, type NombreCorreo } from "@/config/mailSender";

declare global {
	interface Window {
		turnstile?: { reset: (widget?: string | HTMLElement) => void };
	}
}

// Cada regla devuelve el mensaje de error, o "" si el valor es válido.
const reglas: Record<string, (v: string) => string> = {
	nombre: (v) =>
		!v ? "Ingresa tu nombre."
		: v.length < 3 ? "El nombre es muy corto."
		: !/^[\p{L}][\p{L}\s.'-]*$/u.test(v) ? "Usa solo letras." : "",
	email: (v) =>
		!v ? "Ingresa tu correo."
		: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "Revisa el formato del correo (ej: nombre@correo.com)." : "",
	telefono: (v) => {
		if (!v) return "Ingresa tu teléfono.";
		if (!/^\+?[\d\s()-]+$/.test(v)) return "Usa solo números (puedes empezar con +).";
		const digitos = v.replace(/\D/g, "").length;
		return digitos < 8 || digitos > 15 ? "Revisa el número: debe tener entre 8 y 15 dígitos." : "";
	},
	clinica: (v) => (v && v.length < 2 ? "El nombre de la clínica es muy corto." : ""),
	// Solo existen en el formulario de clientes (selector de día y hora)
	fecha: (v) => (!v ? "Selecciona un día." : ""),
	hora: (v) => (!v ? "Selecciona una hora." : ""),
};

const VISIBLE = ["opacity-100", "translate-y-0", "pointer-events-auto"];
const OCULTO = ["opacity-0", "translate-y-2", "pointer-events-none"];

export function iniciarFormularioContacto(form: HTMLFormElement) {
	const correo = CORREOS[form.dataset.correo as NombreCorreo];
	const loadTime = Date.now();
	const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
	const submitLabel = submit?.querySelector<HTMLSpanElement>("[data-submit-label]");
	const textoBoton = submitLabel?.textContent ?? "";

	// ── Toast ──────────────────────────────────────────────
	// Se busca dentro de la sección del formulario: la página puede tener otro formulario con su propio toast
	const toast = form.closest("section")?.querySelector<HTMLDivElement>("[data-toast]") ?? null;
	const toastIcon = toast?.querySelector<HTMLSpanElement>("[data-toast-icon]");
	const toastMsg = toast?.querySelector<HTMLParagraphElement>("[data-toast-msg]");
	let toastTimer: number | undefined;

	function hideToast() {
		toast?.classList.remove(...VISIBLE);
		toast?.classList.add(...OCULTO);
	}

	function showStatus(type: "ok" | "error", message: string) {
		if (!toast || !toastIcon || !toastMsg) return;
		const ok = type === "ok";
		toastMsg.textContent = message;
		toastIcon.textContent = ok ? "✓" : "!";
		toastIcon.classList.toggle("bg-(--paleta-primaria)", ok);
		toastIcon.classList.toggle("text-(--texto-primario)", ok);
		toastIcon.classList.toggle("bg-red-50", !ok);
		toastIcon.classList.toggle("text-red-500", !ok);
		toast.classList.remove(...OCULTO);
		toast.classList.add(...VISIBLE);
		clearTimeout(toastTimer);
		toastTimer = window.setTimeout(hideToast, 6000);
	}

	function setLoading(loading: boolean) {
		if (submit) submit.disabled = loading;
		form.setAttribute("aria-busy", String(loading));
		if (submitLabel) submitLabel.textContent = loading ? "Enviando…" : textoBoton;
		if (loading) hideToast();
	}

	// ── Confirmación de envío ──────────────────────────────
	// Tras un envío correcto se oculta el formulario y se muestra el mensaje de éxito en su lugar
	const exito = form.parentElement?.querySelector<HTMLElement>("[data-exito]") ?? null;
	const exitoTexto = exito?.querySelector<HTMLElement>("[data-exito-texto]");

	function mostrarExito(datos: FormData) {
		if (!exito) return showStatus("ok", "Datos enviados. Te contactaremos pronto.");
		if (exitoTexto) {
			// {campo} → valor enviado (ej. {fecha}, {hora}); "Martes, 22 de…" → "martes, 22 de…" dentro de la frase
			exitoTexto.textContent = (exitoTexto.dataset.plantilla ?? "").replace(/\{(\w+)\}/g, (_, c) => {
				const v = String(datos.get(c) ?? "");
				return c === "fecha" ? v.charAt(0).toLowerCase() + v.slice(1) : v;
			});
		}
		// Mismo alto que el formulario, para que la sección no se achique ni se descuadre al cambiar
		exito.style.minHeight = `${form.offsetHeight}px`;
		form.hidden = true;
		exito.hidden = false;
		// Se lleva la vista al título de la sección ("Agenda tu evaluación" / "Lleva A-línea…"), con la confirmación debajo
		const titulo = form.parentElement?.querySelector<HTMLElement>("header") ?? exito;
		titulo.style.scrollMarginTop = "2rem";
		titulo.scrollIntoView({ behavior: "smooth", block: "start" });
		exito.focus({ preventScroll: true });
	}

	exito?.querySelector("[data-exito-volver]")?.addEventListener("click", () => {
		exito.hidden = true;
		form.hidden = false;
		form.querySelector<HTMLElement>("input:not([type=hidden]), select")?.focus();
	});

	// ── Turnstile diferido ─────────────────────────────────
	// El script de Cloudflare se carga recién cuando el formulario se acerca a la pantalla
	// (200px antes), así no pesa en la carga inicial.
	function cargarTurnstile() {
		// Móvil: si el diseño tiene un lugar para la verificación fuera de la tarjeta, se mueve ahí antes de dibujarla
		const slotMovil = form.querySelector<HTMLElement>("[data-turnstile-movil]");
		const bloqueTurnstile = form.querySelector<HTMLElement>('[data-campo="turnstile"]');
		if (slotMovil && bloqueTurnstile && window.matchMedia("(max-width: 47.99rem)").matches) {
			slotMovil.appendChild(bloqueTurnstile);
		}
		// El widget normal mide mínimo 300px: en columnas más angostas se usa el compacto (150px).
		// Se decide antes de cargar el script, que lee data-size al dibujarlo.
		const widget = form.querySelector<HTMLElement>(".cf-turnstile");
		if (widget && widget.clientWidth > 0 && widget.clientWidth < 300) widget.dataset.size = "compact"; // 0 = oculto
		// El script de Cloudflare se carga una sola vez y dibuja todos los .cf-turnstile de la página
		if (document.querySelector("script[data-turnstile]")) return;
		const s = document.createElement("script");
		s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
		s.async = true;
		s.defer = true;
		s.dataset.turnstile = "";
		document.head.appendChild(s);
	}

	if ("IntersectionObserver" in window) {
		const obs = new IntersectionObserver(
			(entries) => {
				if (entries.some((e) => e.isIntersecting)) {
					cargarTurnstile();
					obs.disconnect();
				}
			},
			{ rootMargin: "200px 0px" },
		);
		obs.observe(form);
	} else {
		cargarTurnstile();
	}

	// ── Validación ─────────────────────────────────────────
	function setError(campo: string, mensaje: string) {
		const wrap = form.querySelector<HTMLElement>(`[data-campo="${campo}"]`);
		const error = wrap?.querySelector<HTMLElement>("[data-error]");
		const control = wrap?.querySelector<HTMLElement>("input, select");
		if (!wrap || !error) return;
		error.textContent = mensaje;
		wrap.toggleAttribute("data-invalid", !!mensaje);
		control?.setAttribute("aria-invalid", String(!!mensaje));
	}

	function validarCampo(campo: string): boolean {
		const regla = reglas[campo];
		const control = form.elements.namedItem(campo) as HTMLInputElement | null;
		if (!regla || !control) return true;
		const mensaje = regla(control.value.trim());
		setError(campo, mensaje);
		return !mensaje;
	}

	function validarTurnstile(): boolean {
		// En dev sin site key no hay widget: no bloquear el envío
		if (!form.querySelector(".cf-turnstile")?.getAttribute("data-sitekey")) return true;
		const token = (form.elements.namedItem("cf-turnstile-response") as HTMLInputElement | null)?.value;
		setError("turnstile", token ? "" : "Confirma que no eres un robot.");
		return !!token;
	}

	function validarTodo(): boolean {
		const invalidos = Object.keys(reglas).filter((c) => !validarCampo(c));
		const turnstileOk = validarTurnstile();
		if (invalidos.length) {
			const primero = form.elements.namedItem(invalidos[0]) as HTMLInputElement | null;
			if (primero?.type === "hidden") form.querySelector(`[data-campo="${invalidos[0]}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
			else primero?.focus();
		}
		return !invalidos.length && turnstileOk;
	}

	// Valida al salir del campo; si ya tenía error, re-valida mientras escribe
	for (const campo of Object.keys(reglas)) {
		const control = form.elements.namedItem(campo) as HTMLInputElement | null;
		control?.addEventListener("blur", () => { if (control.value) validarCampo(campo); });
		control?.addEventListener("input", () => {
			if (control.closest("[data-invalid]")) validarCampo(campo);
		});
	}

	form.addEventListener("submit", async (e) => {
		e.preventDefault();
		if (!validarTodo()) return;
		setLoading(true);
		try {
			const datos = new FormData(form);
			const res = await sendFormEmail(datos, loadTime, correo);
			if (!res.ok) throw new Error(`MailSender respondió ${res.status}`);
			form.reset();
			form.querySelectorAll<HTMLElement>("[data-campo]").forEach((w) => setError(w.dataset.campo!, ""));
			mostrarExito(datos);
		} catch (err) {
			console.error(err);
			showStatus("error", "No se pudo enviar. Inténtalo de nuevo.");
		} finally {
			window.turnstile?.reset(form.querySelector<HTMLElement>(".cf-turnstile") ?? undefined); // el token es de un solo uso
			setLoading(false);
		}
	});
}
