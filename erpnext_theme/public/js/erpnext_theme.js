// Tema ERPNext: aplica la configuración de "Configuracion Tema ERPNext" encima de erpnext_theme.css.
//   - Paleta: reemplaza las variables --erp-* con los colores configurados.
//   - Barra de íconos: genera el color de cada módulo (--g1 / --g2).
//   - Partes apagadas: pone en <html> la clase erp-no-… correspondiente.
//   - Logo: pone el logo de Navbar Settings arriba de la barra (si está encendido y hay logo).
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
	const HEX = /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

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
	}

	window.erpnextTheme = {
		apply,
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
	}

	if (window.frappe && frappe.boot) {
		start();
	} else {
		document.addEventListener("DOMContentLoaded", start);
	}
})();
