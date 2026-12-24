// Tema ERPNext: aplica la configuración de "Configuracion Tema ERPNext" encima de erpnext_theme.css.
//   - Paleta: reemplaza las variables --erp-* con los colores configurados.
//   - Barra de íconos: genera el color de cada módulo (--g1 / --g2).
//   - Partes apagadas: pone en <html> la clase erp-no-… correspondiente.
//   - Color de las tarjetas: pone en <html> la clase del estilo (erp-cards-…) y el color en
//     --erp-card-color; con "Un color por módulo" el color cambia al cambiar de workspace.
//   - Logo: pone el logo de Navbar Settings arriba de la barra (si está encendido y hay logo).
//   - Colores de la rotación: si el usuario escogió los suyos, reemplazan los 8 del CSS.
//   - Más opciones (3.2): fondo del modo claro, menú oscuro, densidad, letra, animaciones y saludo.
//   - Cifras legibles: con colores muy claros u oscuros calcula una versión que se lea en cada modo.
//   - Marca y esquinas: --erp-brand y --erp-radius; estilo de íconos: clase erp-dock-… en <html>.
// La configuración llega en frappe.boot.erpnext_theme (ver erpnext_theme/tema.py).
(function () {
	const STYLE_ID = "erpnext-theme-config";
	const OFF_CLASSES = [
		"erp-no-palette",
		"erp-no-dock",
		"erp-no-logo",
		"erp-no-cards",
		"erp-no-lists",
		"erp-no-fullwidth",
	];
	const CARD_CLASSES = ["erp-cards-module", "erp-cards-single", "erp-cards-neutral"];
	const DOCK_CLASSES = ["erp-dock-brand", "erp-dock-gray"];
	// Más opciones (versión 3.2): las que puede mandar el servidor en cfg.extra
	const EXTRA_CLASSES = [
		"erp-light-gray",
		"erp-light-cream",
		"erp-dark-sidebar",
		"erp-compact",
		"erp-font-lg",
		"erp-font-inter",
		"erp-font-system",
		"erp-font-rounded",
		"erp-no-motion",
	];
	const FONT_URL = "/assets/erpnext_theme/fonts/nunito-latin-wght-normal.woff2";
	let fontLoaded = false;
	const HEX = /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
	let current = {};

	const color = (value) => (HEX.test(value || "") ? value : null);
	// Texto seguro dentro de un selector CSS entre comillas: [aria-label="…"]
	const cssString = (value) => String(value).replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, " ");

	// ---- Contraste: versión legible de un color sobre el fondo de la tarjeta ----
	const rgb = (hex) => {
		hex = String(hex || "").replace("#", "");
		if (hex.length === 3 || hex.length === 4) hex = hex.slice(0, 3).split("").map((x) => x + x).join("");
		if (hex.length === 8) hex = hex.slice(0, 6);
		if (!/^[0-9a-fA-F]{6}$/.test(hex)) return null;
		return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
	};
	const toHex = (c) => "#" + c.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
	const luminance = (c) => {
		const [r, g, b] = c.map((v) => {
			v /= 255;
			return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
		});
		return 0.2126 * r + 0.7152 * g + 0.0722 * b;
	};
	const contrast = (a, b) => {
		const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
		return (x + 0.05) / (y + 0.05);
	};
	// Oscurece (fondo claro) o aclara (fondo oscuro) el color hasta que se lea (contraste 4.5:1,
	// el de texto normal). Si ya se lee, lo deja igual.
	function readable(hex, bg) {
		const c = rgb(hex);
		const b = rgb(bg);
		if (!c || !b) return hex;
		const target = luminance(b) > 0.4 ? [0, 0, 0] : [255, 255, 255];
		for (let w = 0; w <= 1.0001; w += 0.05) {
			const m = c.map((v, i) => v * (1 - w) + target[i] * w);
			if (contrast(m, b) >= 4.5) return w === 0 ? hex : toHex(m);
		}
		return toHex(target);
	}
	const LIGHT_CARD = "#ffffff";
	const darkCard = (cfg) => color((cfg.palette || {})["--erp-card"]) || "#121722";
	const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";

	function vars(map) {
		return Object.entries(map || {})
			.filter(([name, value]) => /^--erp-[a-z0-9-]+$/.test(name) && color(value))
			.map(([name, value]) => `${name}: ${value};`)
			.join(" ");
	}

	function buildCss(cfg) {
		const parts = [];
		const palette = vars(cfg.palette);
		const accent = vars(cfg.accent);
		if (palette) parts.push(`[data-theme="dark"] { ${palette} }`);
		if (accent) parts.push(`:root { ${accent} }`);
		(cfg.modules || []).forEach((m) => {
			const g1 = color(m.g1);
			const g2 = color(m.g2);
			const labels = (m.labels || []).filter(Boolean);
			if (!g1 || !g2 || !labels.length) return;
			const selector = labels
				.map((label) => `#desk-dock .dock-item[aria-label="${cssString(label)}"]`)
				.join(", ");
			parts.push(`${selector} { --g1: ${g1}; --g2: ${g2}; }`);
		});
		// Colores de la rotación escogidos por el usuario (solo con "Rotación de colores").
		// Reemplazan los 8 del CSS: cada tarjeta toma el color de su posición y la lista vuelve a empezar.
		const cards = cfg.cards || {};
		const rotation = (cards.rotation || []).map(color).filter(Boolean);
		if (!cards.style && rotation.length) {
			const n = rotation.length;
			rotation.forEach((c, i) => {
				parts.push(
					`html:not(.erp-no-cards) .layout-main-section .ce-block:nth-child(${n}n+${i + 1}) .widget { --cc: ${c}; }`
				);
			});
		}
		return parts.join("\n");
	}

	function applyBrandLogo(on) {
		const root = document.documentElement;
		const settings = window.frappe && frappe.boot && frappe.boot.navbar_settings;
		const logo = settings && settings.app_logo;
		if (on && logo) {
			root.style.setProperty("--erp-brand-logo", `url("${String(logo).replace(/["\\\n]/g, "")}")`);
			root.classList.add("erp-has-brand-logo");
		} else {
			root.style.removeProperty("--erp-brand-logo");
			root.classList.remove("erp-has-brand-logo");
		}
	}

	// Color del módulo del workspace abierto: primero el ícono activo de la barra (ya trae su
	// --g1/--g2); si no hay, se busca el nombre del workspace en la tabla de módulos.
	function moduleColors(cfg) {
		const active = document.querySelector("#desk-dock .dock-item.active");
		if (active) {
			const cs = getComputedStyle(active);
			const g1 = color(cs.getPropertyValue("--g1").trim());
			const g2 = color(cs.getPropertyValue("--g2").trim());
			if (g1) return [g1, g2 || g1];
		}
		const route = (window.frappe && frappe.get_route && frappe.get_route()) || [];
		const names = route.map((x) => String(x || "").toLowerCase());
		const hit = (cfg.modules || []).find((m) =>
			(m.labels || []).some((label) => names.includes(String(label).toLowerCase()))
		);
		return hit ? [color(hit.g1), color(hit.g2) || color(hit.g1)] : [null, null];
	}

	function applyCards(cfg) {
		const root = document.documentElement;
		const cards = cfg.cards || {};
		CARD_CLASSES.forEach((cls) => root.classList.toggle(cls, cards.style === cls));

		let c1 = null;
		let c2 = null;
		if (cards.style === "erp-cards-single") {
			c1 = c2 = color(cards.color);
		} else if (cards.style === "erp-cards-module") {
			[c1, c2] = moduleColors(cfg);
		}
		// Sin color propio, las reglas del CSS usan el color de acento.
		if (c1) root.style.setProperty("--erp-card-color", c1);
		else root.style.removeProperty("--erp-card-color");
		if (c2) root.style.setProperty("--erp-card-color-2", c2);
		else root.style.removeProperty("--erp-card-color-2");

		// Versión legible de las cifras para cada modo (el CSS escoge según data-theme).
		const inks = {
			"--erp-card-ink-light": c1 && readable(c1, LIGHT_CARD),
			"--erp-card-ink-light-2": c2 && readable(c2, LIGHT_CARD),
			"--erp-card-ink-dark": c1 && readable(c1, darkCard(cfg)),
			"--erp-card-ink-dark-2": c2 && readable(c2, darkCard(cfg)),
		};
		Object.entries(inks).forEach(([name, value]) => {
			if (value) root.style.setProperty(name, value);
			else root.style.removeProperty(name);
		});

		// Aviso para los bloques HTML personalizados que usan cardColor(): vuelvan a pintarse.
		try {
			document.dispatchEvent(new CustomEvent("erpnext-theme-cards", { detail: { style: cards.style } }));
		} catch (e) {
			/* navegador sin CustomEvent: los bloques se vuelven a pintar con su propio temporizador */
		}
	}

	function apply(cfg) {
		cfg = cfg || {};
		const root = document.documentElement;
		const off = new Set(cfg.off || []);
		OFF_CLASSES.forEach((cls) => root.classList.toggle(cls, off.has(cls)));

		let style = document.getElementById(STYLE_ID);
		if (!style) {
			style = document.createElement("style");
			style.id = STYLE_ID;
			document.head.appendChild(style);
		}
		style.textContent = buildCss(cfg);

		applyBrandLogo(!off.has("erp-no-logo"));

		// Color de marca, esquinas y estilo de los íconos de la barra
		if (color(cfg.brand)) root.style.setProperty("--erp-brand", cfg.brand);
		else root.style.removeProperty("--erp-brand");
		const radius = parseInt(cfg.radius, 10);
		if (radius >= 0 && radius <= 40) root.style.setProperty("--erp-radius", radius + "px");
		else root.style.removeProperty("--erp-radius");
		DOCK_CLASSES.forEach((cls) => root.classList.toggle(cls, cfg.dock_style === cls));

		// Más opciones: fondo del modo claro, menú oscuro, densidad, letra y animaciones
		const extra = new Set(cfg.extra || []);
		EXTRA_CLASSES.forEach((cls) => root.classList.toggle(cls, extra.has(cls)));
		// El menú oscuro en modo claro usa los colores de la paleta oscura
		const p = cfg.palette || {};
		const ds = {
			"--erp-ds-bg": p["--erp-bg"],
			"--erp-ds-panel": p["--erp-panel"],
			"--erp-ds-line": p["--erp-line"],
			"--erp-ds-text": p["--erp-sidebar-text"],
			"--erp-ds-hover": p["--erp-sidebar-hover"],
			"--erp-ds-muted": p["--erp-muted"],
		};
		Object.entries(ds).forEach(([name, value]) => {
			if (color(value)) root.style.setProperty(name, value);
			else root.style.removeProperty(name);
		});
		if (extra.has("erp-font-rounded")) loadRoundedFont();

		current = cfg;
		applyCards(cfg);
		applyGreeting(cfg);
	}

	// Letra redondeada (Nunito, incluida en la app): se descarga solo si se escoge.
	function loadRoundedFont() {
		if (fontLoaded || !window.FontFace || !document.fonts) return;
		fontLoaded = true;
		new FontFace("Nunito Tema", `url(${FONT_URL}) format("woff2")`, { weight: "200 1000", display: "swap" })
			.load()
			.then((face) => document.fonts.add(face))
			.catch(() => (fontLoaded = false));
	}

	// Saludo arriba de cada workspace: "Buenas tardes, Ariel".
	// (Sin fecha: los workspaces suelen mostrarla en su encabezado.)
	function greetingText() {
		const hour = new Date().getHours();
		const hello = hour < 12 ? __("Buenos días") : hour < 19 ? __("Buenas tardes") : __("Buenas noches");
		const boot = (window.frappe && frappe.boot) || {};
		const user = boot.user || {};
		const full = user.first_name || (frappe.session && frappe.session.user_fullname) || "";
		const name = String(full).trim().split(/\s+/)[0] || "";
		return { hello, name };
	}

	function applyGreeting(cfg) {
		document.querySelectorAll(".erp-greeting").forEach((el) => el.remove());
		if (!cfg || !cfg.greeting || !window.frappe || !frappe.get_route) return;
		const route = frappe.get_route() || [];
		if (route[0] !== "Workspaces") return;
		const page = frappe.container && frappe.container.page;
		const host = page && page.querySelector ? page.querySelector(".layout-main-section") : null;
		if (!host) return;
		const { hello, name } = greetingText();
		const el = document.createElement("div");
		el.className = "erp-greeting";
		const b = document.createElement("b");
		b.textContent = hello + (name ? ", " : "");
		if (name) {
			const em = document.createElement("em");
			em.textContent = name;
			// El nombre va en el color de marca, ajustado para que se lea en el modo actual.
			if (color(cfg.brand)) em.style.color = readable(cfg.brand, isDark() ? darkCard(cfg) : LIGHT_CARD);
			b.appendChild(em);
		}
		el.appendChild(b);
		host.prepend(el);
	}

	window.erpnextTheme = {
		apply,
		// Color que le toca a la tarjeta número i (desde 0) con la configuración actual, para
		// bloques HTML personalizados (p. ej. "Accesos Ventas"). own = su color propio.
		cardColor(i, own) {
			const cards = current.cards || {};
			const root = document.documentElement;
			if (root.classList.contains("erp-no-cards")) return own;
			if (cards.style === "erp-cards-neutral") return "#64748b";
			if (cards.style === "erp-cards-module" || cards.style === "erp-cards-single") {
				const v = getComputedStyle(root).getPropertyValue("--erp-card-color").trim();
				return color(v) || color(cards.color) || own;
			}
			const rotation = (cards.rotation || []).map(color).filter(Boolean);
			return rotation.length ? rotation[i % rotation.length] : own;
		},
		// Versión legible de cardColor para texto e íconos, según el modo actual del usuario.
		cardInk(i, own) {
			const c = this.cardColor(i, own);
			return readable(c, isDark() ? darkCard(current) : LIGHT_CARD);
		},
		readable,
		// Vuelve a leer la configuración del servidor y la aplica (lo usa la pantalla de configuración).
		refresh() {
			return frappe
				.xcall("erpnext_theme.tema.get_theme_config")
				.then((cfg) => {
					if (frappe.boot) frappe.boot.erpnext_theme = cfg;
					apply(cfg);
				});
		},
	};

	function start() {
		apply((window.frappe && frappe.boot && frappe.boot.erpnext_theme) || {});
		setTimeout(() => applyGreeting(current), 1500);
		// "Un color por módulo": al cambiar de workspace se toma el color del módulo nuevo.
		// Se espera un momento para que la barra marque el ícono activo.
		if (window.frappe && frappe.router && frappe.router.on) {
			frappe.router.on("change", () =>
				setTimeout(() => {
					applyCards(current);
					applyGreeting(current);
				}, 150)
			);
			// El workspace termina de dibujarse un poco después: se reintenta el saludo.
			frappe.router.on("change", () => setTimeout(() => applyGreeting(current), 1200));
		}
	}

	if (window.frappe && frappe.boot) {
		start();
	} else {
		document.addEventListener("DOMContentLoaded", start);
	}
})();
