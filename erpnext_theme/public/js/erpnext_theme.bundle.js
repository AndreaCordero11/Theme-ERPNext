// Tema ERPNext: aplica la configuración de "Configuracion Tema ERPNext" encima de erpnext_theme.css.
//   - Paleta: reemplaza las variables --erp-* con los colores configurados.
//   - Barra de íconos: genera el color de cada módulo (--g1 / --g2).
//   - Partes apagadas: pone en <html> la clase erp-no-… correspondiente.
//   - Color de las tarjetas: pone en <html> la clase del estilo (erp-cards-…) y el color en
//     --erp-card-color; con "Un color por módulo" el color cambia al cambiar de workspace.
//   - Logo: pone el logo de Navbar Settings arriba de la barra (si está encendido y hay logo).
//   - Colores de la rotación: si el usuario escogió los suyos, reemplazan los 8 del CSS.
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
	const HEX = /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
	let current = {};

	const color = (value) => (HEX.test(value || "") ? value : null);
	// Texto seguro dentro de un selector CSS entre comillas: [aria-label="…"]
	const cssString = (value) => String(value).replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, " ");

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

		current = cfg;
		applyCards(cfg);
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
		// "Un color por módulo": al cambiar de workspace se toma el color del módulo nuevo.
		// Se espera un momento para que la barra marque el ícono activo.
		if (window.frappe && frappe.router && frappe.router.on) {
			frappe.router.on("change", () => setTimeout(() => applyCards(current), 150));
		}
	}

	if (window.frappe && frappe.boot) {
		start();
	} else {
		document.addEventListener("DOMContentLoaded", start);
	}
})();
