// Copyright (c) 2026, Andrea Cordero
// License: MIT. See license.txt
//
// Pantalla de configuración del tema:
//   - Selector de temas (tarjetas con los "Tema Predefinido"): un clic llena el formulario.
//   - Vista previa en vivo: una mini pantalla de ERPNext que cambia mientras se editan los colores.
//   - Selectores visuales (versión 3.1): bolitas de color de marca, botones con dibujito para
//     tarjetas / íconos / esquinas / modo, y los colores de la rotación. Escriben en los campos
//     ocultos color_marca, estilo_tarjetas, estilo_iconos, esquinas, modo_usuarios_nuevos y
//     colores_rotacion (los mismos que se guardan, exportan e importan).
//   - Botones: Tema → Guardar como tema nuevo / Exportar / Importar; Restablecer.

const TEMA_PREVIEW_FIELDS = [
	"color_marca",
	"calcular_tonos",
	"estilo_tarjetas",
	"color_tarjetas",
	"colores_rotacion",
	"estilo_iconos",
	"esquinas",
	"color_acento",
	"color_acento_fuerte",
	"color_acento_suave",
	"color_acento_fondo",
	"color_fondo",
	"color_menu_lateral",
	"color_tarjeta",
	"color_borde",
	"color_texto",
	"color_texto_secundario",
	"color_titulos",
	"activar_efectos_tarjetas",
	"activar_barra_iconos",
];
const TEMA_RADIUS = { Rectas: 6, Redondeadas: 14, "Muy redondeadas": 20 };
const TEMA_HEX = /^#[0-9a-fA-F]{6}$/;
// Los 8 colores originales de la rotación (los mismos de defaults.DEFAULT_ROTATION y del CSS).
const TEMA_ROTACION = ["#ef4444", "#f97316", "#ec4899", "#22c55e", "#3b82f6", "#8b5cf6", "#64748b", "#0d9488"];
const TEMA_MAX_ROTACION = 12;
// Bolitas del color de marca
const TEMA_SWATCHES = [
	"#dc2626", "#ea580c", "#d97706", "#16a34a", "#0d9488", "#0284c7",
	"#2563eb", "#4f46e5", "#7c3aed", "#db2777", "#4b5563", "#111827",
];

// ---------- utilidades de color (las mismas reglas que erpnext_theme/colores.py) ----------
const tema_rgb = (hex) => {
	if (!TEMA_HEX.test(hex || "")) return null;
	return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
};
const tema_hex = (rgb) =>
	"#" + rgb.map((c) => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, "0")).join("");
const tema_mix = (a, b, w) => {
	const ra = tema_rgb(a);
	const rb = tema_rgb(b);
	if (!ra || !rb) return a;
	return tema_hex(ra.map((x, i) => x * w + rb[i] * (1 - w)));
};
const tema_tonos = (marca, tarjetaOscura) => ({
	color_acento: marca.toLowerCase(),
	color_acento_fuerte: tema_mix(marca, "#000000", 0.8),
	color_acento_suave: tema_mix(marca, "#ffffff", 0.45),
	color_acento_fondo: tema_mix(marca, tarjetaOscura || "#121722", 0.28),
});
// Versión legible de un color sobre un fondo (contraste 4.5:1), igual que erpnext_theme.bundle.js.
function tema_readable(hex, bg) {
	const lum = (c) =>
		c
			.map((v) => {
				v /= 255;
				return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
			})
			.reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
	const ratio = (a, b) => {
		const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
		return (x + 0.05) / (y + 0.05);
	};
	const c = tema_rgb(hex);
	const b = tema_rgb(bg);
	if (!c || !b) return hex;
	const target = lum(b) > 0.4 ? [0, 0, 0] : [255, 255, 255];
	for (let w = 0; w <= 1.0001; w += 0.05) {
		const m = c.map((v, i) => v * (1 - w) + target[i] * w);
		if (ratio(m, b) >= 4.5) return w === 0 ? hex : tema_hex(m);
	}
	return tema_hex(target);
}
const tema_ok = (v, fallback) => (TEMA_HEX.test(v || "") ? v : fallback);

frappe.ui.form.on("Configuracion Tema ERPNext", {
	onload(frm) {
		frm.__preview_mode = "Claro";
	},

	refresh(frm) {
		frm.set_intro(
			__(
				"Escoge un tema o ajusta los colores y revisa la vista previa. Los cambios se aplican al guardar; los demás usuarios los ven al recargar la página."
			),
			"blue"
		);

		const reset = (what, label) =>
			frappe.confirm(__("¿Restablecer {0} a los valores originales?", [label]), () =>
				frappe
					.xcall("erpnext_theme.install.reset_defaults", { what })
					.then(() => frm.reload_doc())
					.then(() => window.erpnextTheme && window.erpnextTheme.refresh())
			);
		frm.add_custom_button(__("Paleta"), () => reset("paleta", __("la paleta")), __("Restablecer"));
		frm.add_custom_button(
			__("Colores de módulos"),
			() => reset("modulos", __("los colores de módulos")),
			__("Restablecer")
		);
		frm.add_custom_button(__("Todo"), () => reset("todo", __("toda la configuración")), __("Restablecer"));

		frm.add_custom_button(__("Guardar como tema nuevo"), () => tema_save_as(frm), __("Tema"));
		frm.add_custom_button(__("Exportar"), () => tema_export(), __("Tema"));
		frm.add_custom_button(__("Importar"), () => tema_import(frm), __("Tema"));

		tema_render_selector(frm);
		tema_render_pickers(frm);
		tema_render_preview(frm);
	},

	after_save(frm) {
		// Aplica la configuración nueva en esta pestaña sin recargar.
		window.erpnextTheme && window.erpnextTheme.refresh();
		tema_render_selector(frm);
	},

	color_marca(frm) {
		tema_update_tones(frm);
	},
	calcular_tonos(frm) {
		tema_update_tones(frm);
	},
});

// Cualquier campo que afecte el aspecto vuelve a dibujar la vista previa.
TEMA_PREVIEW_FIELDS.forEach((field) => {
	if (["color_marca", "calcular_tonos"].includes(field)) return;
	frappe.ui.form.on("Configuracion Tema ERPNext", field, (frm) => tema_render_preview(frm));
});
frappe.ui.form.on("Color Modulo Dock", {
	color_claro: (frm) => tema_render_preview(frm),
	color_oscuro: (frm) => tema_render_preview(frm),
});

// Con "Calcular los tonos" encendido, los acentos siguen al color de marca (como lo hace el servidor).
function tema_update_tones(frm) {
	tema_render_pickers(frm);
	const marca = frm.doc.color_marca;
	if (frm.doc.calcular_tonos && TEMA_HEX.test(marca || "")) {
		const tonos = tema_tonos(marca, frm.doc.color_tarjeta);
		Object.entries(tonos).forEach(([field, value]) => {
			if (frm.doc[field] !== value) frm.doc[field] = value;
		});
		frm.refresh_fields(Object.keys(tonos));
	}
	tema_render_preview(frm);
}

// ---------------------------------------------------------------------------------------------
// Selector de temas
// ---------------------------------------------------------------------------------------------
function tema_render_selector(frm) {
	const field = frm.fields_dict.selector_temas;
	if (!field) return;
	const $w = field.$wrapper.empty();

	frappe.db
		.get_list("Tema Predefinido", {
			fields: ["name", "color_marca", "descripcion", "es_estandar", "valores"],
			order_by: "es_estandar desc, creation asc",
			limit: 50,
		})
		.then((temas) => {
			const esc = frappe.utils.escape_html;
			const cards = temas
				.map((t) => {
					let v = {};
					try {
						v = JSON.parse(t.valores || "{}");
					} catch (e) {
						v = {};
					}
					const marca = tema_ok(t.color_marca || v.color_marca, "#3b82f6");
					const rail = tema_ok(v.color_menu_lateral, "#111827");
					const neutro = v.estilo_tarjetas === "Neutro";
					const rot = v.estilo_tarjetas === "Rotación de colores";
					const t1 = neutro ? "#f3f4f6" : rot ? "#fee2e2" : tema_mix(marca, "#ffffff", 0.15);
					const t2 = neutro ? "#f3f4f6" : rot ? "#dbeafe" : tema_mix(marca, "#ffffff", 0.15);
					const t3 = neutro ? "#6b7280" : marca;
					const t4 = neutro ? "#f3f4f6" : rot ? "#dcfce7" : tema_mix(marca, "#ffffff", 0.15);
					const sel = frm.doc.tema === t.name;
					return `
					<div class="tema-card ${sel ? "sel" : ""}" data-name="${esc(t.name)}" title="${esc(t.descripcion || "")}">
						${sel ? '<span class="tema-ok">✓</span>' : ""}
						<div class="tema-mini">
							<div class="tema-rail" style="background:${rail}"></div>
							<div class="tema-body">
								<i style="background:${t1}"></i><i style="background:${t2}"></i>
								<i style="background:${t3}"></i><i style="background:${t4}"></i>
							</div>
						</div>
						<div class="tema-name">${esc(t.name)}</div>
					</div>`;
				})
				.join("");

			$w.html(`
				<style>
					.tema-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(170px,1fr)); gap:12px; margin-bottom:6px; }
					.tema-card { border:1.5px solid var(--border-color); border-radius:12px; padding:10px; cursor:pointer;
						position:relative; transition:border-color .15s, box-shadow .15s; background:var(--card-bg); }
					.tema-card:hover { border-color: var(--gray-500); }
					.tema-card.sel { border-color: var(--erp-brand, var(--primary)); box-shadow:0 0 0 3px color-mix(in srgb, var(--erp-brand, #3b82f6) 18%, transparent); }
					.tema-mini { height:58px; border-radius:8px; display:flex; overflow:hidden; border:1px solid var(--border-color); margin-bottom:8px; background:#fff; }
					.tema-rail { width:14px; }
					.tema-body { flex:1; padding:6px; display:grid; grid-template-columns:1fr 1fr; gap:4px; }
					.tema-body i { border-radius:4px; display:block; }
					.tema-name { font-size:12.5px; font-weight:600; color:var(--text-color); }
					.tema-ok { position:absolute; top:7px; right:7px; width:18px; height:18px; border-radius:50%;
						background:var(--erp-brand, var(--primary)); color:#fff; font-size:11px; display:flex; align-items:center; justify-content:center; }
					.tema-new { border-style:dashed; display:flex; flex-direction:column; align-items:center; justify-content:center;
						color:var(--text-muted); font-size:12.5px; min-height:100px; gap:4px; }
					.tema-new b { font-size:22px; line-height:1; }
				</style>
				<div class="tema-grid">
					${cards}
					<div class="tema-card tema-new" data-new="1"><b>+</b>${__("Guardar como tema nuevo")}</div>
				</div>`);

			$w.find(".tema-card").on("click", function () {
				if ($(this).attr("data-new")) return tema_save_as(frm);
				tema_apply(frm, $(this).attr("data-name"));
			});
		});
}

async function tema_apply(frm, name) {
	const values = await frappe.xcall("erpnext_theme.tema.get_theme_values", { name });
	const rows = values.colores_modulos;
	delete values.colores_modulos;
	for (const [field, value] of Object.entries(values)) {
		frm.doc[field] = value;
	}
	if (Array.isArray(rows) && rows.length) {
		frm.clear_table("colores_modulos");
		rows.forEach((r) => frm.add_child("colores_modulos", r));
	}
	frm.doc.tema = name;
	if (frm.doc.calcular_tonos && TEMA_HEX.test(frm.doc.color_marca || "")) {
		Object.assign(frm.doc, tema_tonos(frm.doc.color_marca, frm.doc.color_tarjeta));
	}
	frm.dirty();
	frm.refresh_fields();
	tema_render_selector(frm);
	tema_render_pickers(frm);
	tema_render_preview(frm);
	frappe.show_alert({
		message: __("Tema «{0}» aplicado en la pantalla. Revisa la vista previa y dale Guardar.", [name]),
		indicator: "blue",
	});
}

function tema_save_as(frm) {
	if (frm.is_dirty()) {
		frappe.msgprint(__("Primero guarda la configuración: el tema nuevo se crea con lo que está guardado."));
		return;
	}
	frappe.prompt(
		[
			{ fieldname: "nombre", fieldtype: "Data", label: __("Nombre del tema"), reqd: 1 },
			{ fieldname: "descripcion", fieldtype: "Small Text", label: __("Descripción") },
		],
		(v) =>
			frappe
				.xcall("erpnext_theme.tema.save_as_theme", { nombre: v.nombre, descripcion: v.descripcion })
				.then((name) => {
					frm.doc.tema = name;
					frappe.show_alert({ message: __("Tema «{0}» creado.", [name]), indicator: "green" });
					tema_render_selector(frm);
				}),
		__("Guardar como tema nuevo"),
		__("Crear")
	);
}

function tema_export() {
	frappe.xcall("erpnext_theme.tema.export_theme").then((data) => {
		const blob = new Blob([JSON.stringify(data, null, 1)], { type: "application/json" });
		const a = document.createElement("a");
		a.href = URL.createObjectURL(blob);
		a.download = `tema-erpnext-${frappe.datetime.now_date()}.json`;
		document.body.appendChild(a);
		a.click();
		setTimeout(() => {
			URL.revokeObjectURL(a.href);
			a.remove();
		}, 500);
	});
}

function tema_import(frm) {
	const input = document.createElement("input");
	input.type = "file";
	input.accept = ".json,application/json";
	input.onchange = () => {
		const file = input.files && input.files[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () =>
			frappe.confirm(__("¿Reemplazar la configuración actual con el tema del archivo {0}?", [file.name]), () =>
				frappe
					.xcall("erpnext_theme.tema.import_theme", { data: reader.result })
					.then(() => frm.reload_doc())
					.then(() => {
						window.erpnextTheme && window.erpnextTheme.refresh();
						frappe.show_alert({ message: __("Tema importado."), indicator: "green" });
					})
			);
		reader.readAsText(file);
	};
	input.click();
}

// ---------------------------------------------------------------------------------------------
// Vista previa en vivo
// ---------------------------------------------------------------------------------------------
function tema_render_preview(frm) {
	const field = frm.fields_dict.vista_previa;
	if (!field) return;
	const d = frm.doc;
	const dark = frm.__preview_mode === "Oscuro";
	const marca = tema_ok(d.color_marca, "#3b82f6");
	const fuerte = tema_ok(d.color_acento_fuerte, tema_mix(marca, "#000000", 0.8));
	const radius = TEMA_RADIUS[d.esquinas] || 14;

	// Superficies según el modo
	const bg = dark ? tema_ok(d.color_fondo, "#0a0d13") : "#f8fafc";
	const panel = dark ? tema_ok(d.color_menu_lateral, "#0e121a") : "#ffffff";
	const card = dark ? tema_ok(d.color_tarjeta, "#121722") : "#ffffff";
	const line = dark ? tema_ok(d.color_borde, "#1d2432") : "#e5e7eb";
	const ink = dark ? tema_ok(d.color_texto, "#e6e9ef") : "#1f2937";
	const muted = dark ? tema_ok(d.color_texto_secundario, "#8b93a7") : "#6b7280";
	const heading = dark ? tema_ok(d.color_titulos, "#f3f5f9") : "#111827";

	// Color de cada tarjeta según el estilo
	const ventas = (d.colores_modulos || []).find((r) => ["Ventas", "Selling"].includes(r.modulo));
	const ventasColor = tema_ok(ventas && ventas.color_claro, "#60a5fa");
	const rotacion = tema_rotacion(d);
	const efectos = d.activar_efectos_tarjetas !== 0;
	const cardColor = (i) => {
		if (!efectos) return null;
		switch (d.estilo_tarjetas) {
			case "Un color por módulo":
				return ventasColor;
			case "Un solo color":
				return tema_ok(d.color_tarjetas, marca);
			case "Neutro":
				return null;
			default:
				return rotacion[i % rotacion.length];
		}
	};

	// Íconos de la barra
	const modColor = (names, fallback) => {
		const r = (d.colores_modulos || []).find((x) => names.includes(x.modulo));
		return r ? [tema_ok(r.color_claro, fallback[0]), tema_ok(r.color_oscuro, fallback[1])] : fallback;
	};
	const iconos = [
		modColor(["Ventas", "Selling"], ["#60a5fa", "#1d4ed8"]),
		modColor(["Compras", "Buying"], ["#fb923c", "#c2410c"]),
		modColor(["Almacén", "Stock"], ["#4ade80", "#15803d"]),
		modColor(["Cuentas", "Accounting"], ["#818cf8", "#4338ca"]),
		modColor(["Configuración", "Settings"], ["#64748b", "#1e293b"]),
	].map((g) => {
		if (d.activar_barra_iconos === 0) return ["#e5e7eb", "#d1d5db"];
		if (d.estilo_iconos === "Color de marca") return [tema_mix(marca, "#ffffff", 0.78), tema_mix(marca, "#000000", 0.72)];
		if (d.estilo_iconos === "Gris") return ["#9ca3af", "#4b5563"];
		return g;
	});

	const nums = [
		["Pedidos de hoy", "$ 1.240.000"],
		["Órdenes de hoy", "8"],
		["Facturado hoy", "$ 980.500"],
		["Ticket promedio", "$ 85.900"],
	];
	const tarjetas = nums
		.map(([t, n], i) => {
			const c = cardColor(i);
			const fondo = c ? `linear-gradient(180deg, ${tema_mix(c, card, 0.08)}, ${card})` : card;
			// La cifra se ajusta para que se lea en el modo de la vista previa (como en el sitio).
			const cifra = c ? tema_readable(c, card) : heading;
			const glow = c
				? `<span class="pv-glow" style="background:radial-gradient(closest-side, ${tema_mix(c, card, 0.3)}, transparent)"></span>`
				: "";
			return `<div class="pv-card" style="background:${fondo};border-color:${line};border-radius:${radius - 4}px">
				${glow}<small style="color:${muted}">${t}</small><b style="color:${cifra}">${n}</b></div>`;
		})
		.join("");

	const dock = iconos
		.map(
			([g1, g2], i) =>
				`<i style="background:linear-gradient(145deg,${g1},${g2});border-radius:${Math.max(4, radius - 6)}px;${
					i === 0 ? `box-shadow:0 0 0 2px ${panel},0 0 0 4px ${g1}` : "opacity:.85"
				}"></i>`
		)
		.join("");

	const activo = dark ? tema_mix(marca, panel, 0.25) : tema_mix(marca, "#ffffff", 0.12);

	field.$wrapper.html(`
		<style>
			.pv-box { border:1px solid var(--border-color); border-radius:12px; overflow:hidden; }
			.pv-bar { display:flex; justify-content:space-between; align-items:center; padding:8px 12px; font-size:12px;
				font-weight:600; background:var(--card-bg); border-bottom:1px solid var(--border-color); color:var(--text-color); }
			.pv-live { color:#16a34a; font-weight:600; font-size:11px; }
			.pv-modes button { border:1px solid var(--border-color); background:var(--card-bg); color:var(--text-color);
				border-radius:7px; font-size:11px; padding:2px 9px; margin-left:4px; }
			.pv-modes button.on { border-color:${marca}; color:${marca}; font-weight:700; }
			.pv-screen { display:flex; height:330px; }
			.pv-dock { width:46px; padding-top:10px; display:flex; flex-direction:column; align-items:center; gap:9px; }
			.pv-dock i { width:26px; height:26px; display:block; }
			.pv-side { width:104px; padding:10px 6px; font-size:10.5px; }
			.pv-side div { padding:5px 7px; border-radius:6px; margin-bottom:2px; }
			.pv-main { flex:1; padding:12px; overflow:hidden; }
			.pv-main h4 { margin:0 0 9px; font-size:16px; font-weight:800; }
			.pv-cards { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
			.pv-card { border:1px solid; padding:9px 10px; position:relative; overflow:hidden; }
			.pv-card small { font-size:9.5px; display:block; }
			.pv-card b { display:block; font-size:16px; font-weight:800; margin-top:2px; white-space:nowrap; }
			.pv-glow { position:absolute; right:-24px; bottom:-30px; width:76px; height:76px; border-radius:50%; }
			.pv-btn { display:inline-block; margin-top:10px; color:#fff; font-size:11px; font-weight:600; padding:6px 11px; }
			.pv-list { margin-top:10px; border:1px solid; font-size:10px; overflow:hidden; }
			.pv-list div { padding:5px 9px; display:flex; justify-content:space-between; border-bottom:1px solid ${line}; }
			.pv-pill { font-size:9px; border-radius:9px; padding:1px 7px; }
		</style>
		<div class="pv-box">
			<div class="pv-bar"><span>${__("Vista previa")} <span class="pv-live">● ${__("en vivo, antes de guardar")}</span></span>
				<span class="pv-modes">
					<button data-mode="Claro" class="${dark ? "" : "on"}">${__("Claro")}</button>
					<button data-mode="Oscuro" class="${dark ? "on" : ""}">${__("Oscuro")}</button>
				</span></div>
			<div class="pv-screen" style="background:${bg};color:${ink}">
				<div class="pv-dock" style="background:${panel};border-right:1px solid ${line}">${dock}</div>
				<div class="pv-side" style="background:${panel};border-right:1px solid ${line};color:${muted}">
					<div style="background:${activo};color:${dark ? "#fff" : fuerte};font-weight:600">${__("Inicio")}</div>
					<div>${__("Cotización")}</div><div>${__("Orden de venta")}</div><div>${__("Nota de entrega")}</div>
					<div>${__("Factura")}</div><div>${__("Reportes")}</div>
				</div>
				<div class="pv-main">
					<h4 style="color:${heading}">${__("Ventas")}</h4>
					<div class="pv-cards">${tarjetas}</div>
					<span class="pv-btn" style="background:linear-gradient(180deg,${marca},${fuerte});border-radius:${Math.max(4, radius - 6)}px">+ ${__("Nueva orden")}</span>
					<div class="pv-list" style="background:${card};border-color:${line};border-radius:${Math.max(4, radius - 6)}px">
						<div style="background:${dark ? tema_mix(marca, card, 0.18) : tema_mix(marca, "#ffffff", 0.08)}"><span>OV-26-00012 · Jorge Vargas</span><span class="pv-pill" style="background:#dcfce7;color:#166534">${__("Pagada")}</span></div>
						<div><span>OV-26-00011 · 2BECOMMERCE</span><span class="pv-pill" style="background:#fee2e2;color:#991b1b">${__("Bloqueada")}</span></div>
						<div style="border-bottom:none"><span>OV-26-00010 · Kronos SAS</span><span class="pv-pill" style="background:#dcfce7;color:#166534">${__("Pagada")}</span></div>
					</div>
				</div>
			</div>
		</div>
		<div class="text-muted small" style="margin-top:6px">${__(
			"Los colores de estado (verde = bien, rojo = alerta) no cambian con el tema."
		)}</div>`);

	field.$wrapper.find(".pv-modes button").on("click", function () {
		frm.__preview_mode = $(this).attr("data-mode");
		tema_render_preview(frm);
	});
}

// ---------------------------------------------------------------------------------------------
// Selectores visuales (en lugar de las listas desplegables)
// ---------------------------------------------------------------------------------------------
const TEMA_PICKER_CSS = `
	.tp-lbl { font-size:13px; font-weight:600; color:var(--heading-color, var(--text-color)); margin:0 0 8px; }
	.tp-help { font-size:12px; color:var(--text-muted); margin:6px 0 0; }
	.tp-sw { display:flex; gap:9px; align-items:center; flex-wrap:wrap; }
	.tp-dot { width:28px; height:28px; border-radius:50%; border:2px solid var(--card-bg); cursor:pointer; position:relative;
		box-shadow:0 0 0 1px var(--border-color); padding:0; transition:transform .1s; }
	.tp-dot:hover { transform:scale(1.1); }
	.tp-dot.on { box-shadow:0 0 0 2px var(--card-bg), 0 0 0 4px var(--text-color); }
	.tp-dot.on::after { content:"✓"; color:#fff; font-size:14px; font-weight:700; position:absolute; inset:0;
		display:flex; align-items:center; justify-content:center; text-shadow:0 0 2px #0006; }
	.tp-plus { width:28px; height:28px; border-radius:50%; border:2px dashed var(--gray-400, #b9c0c7); display:flex;
		align-items:center; justify-content:center; color:var(--text-muted); font-size:17px; cursor:pointer; background:none; padding:0; }
	.tp-hex { font-family:var(--font-family-monospace, monospace); font-size:12px; width:86px; border:1px solid var(--border-color);
		background:var(--control-bg); color:var(--text-color); border-radius:6px; padding:4px 8px; margin-left:4px; }
	.tp-tones { display:flex; gap:10px; margin-top:12px; flex-wrap:wrap; }
	.tp-tone { display:flex; flex-direction:column; align-items:center; font-size:10.5px; color:var(--text-muted); gap:4px; }
	.tp-tone i { width:46px; height:22px; border-radius:6px; display:block; border:1px solid #0001; }
	.tp-opts { display:flex; gap:10px; flex-wrap:wrap; }
	.tp-opt { border:1.5px solid var(--border-color); border-radius:10px; padding:9px 8px; min-width:104px; flex:0 0 auto;
		text-align:center; font-size:12px; color:var(--text-color); background:var(--card-bg); cursor:pointer; transition:border-color .15s; }
	.tp-opt:hover { border-color:var(--gray-500); }
	.tp-opt.on { border-color:var(--tp-brand); background:color-mix(in srgb, var(--tp-brand) 9%, var(--card-bg));
		color:color-mix(in srgb, var(--tp-brand) 75%, var(--text-color)); font-weight:600; }
	.tp-pv { height:36px; display:flex; gap:4px; justify-content:center; align-items:center; margin-bottom:6px; }
	.tp-pv .c { width:16px; height:22px; border-radius:4px; display:block; }
	.tp-pv .ic { width:18px; height:18px; border-radius:5px; display:block; }
	.tp-pv .rad { width:38px; height:26px; border:2px solid var(--gray-500, #9ca3af); display:block; background:var(--control-bg); }
	.tp-pv .mode { width:40px; height:26px; border-radius:6px; border:1px solid var(--border-color); display:block; }
	.tp-rot { background:var(--subtle-fg, #fafafa); border:1px dashed var(--border-color); border-radius:10px; padding:12px 14px; }
	.tp-chips { display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
	.tp-chip { width:32px; height:32px; border-radius:8px; position:relative; cursor:grab; border:1px solid #0001; }
	.tp-chip.drag { opacity:.4; }
	.tp-chip b { position:absolute; top:-6px; right:-6px; width:16px; height:16px; border-radius:50%; background:var(--card-bg);
		border:1px solid var(--border-color); font-size:10px; color:var(--text-muted); display:none; align-items:center;
		justify-content:center; cursor:pointer; font-weight:400; }
	.tp-chip:hover b { display:flex; }
	.tp-chip-plus { width:32px; height:32px; border-radius:8px; }
	.tp-count { font-size:12px; color:var(--text-muted); margin-left:6px; }
	.tp-note { font-size:11.5px; background:#fff7ed; border:1px solid #fed7aa; color:#9a3412; border-radius:6px;
		padding:5px 10px; margin-top:10px; display:inline-block; }
	.tp-link { font-size:12px; color:var(--text-muted); text-decoration:underline; cursor:pointer; margin-left:10px; }
	.tp-block { margin-bottom:18px; }
`;

function tema_rotacion(d) {
	const list = String(d.colores_rotacion || "")
		.split(",")
		.map((x) => x.trim().toLowerCase())
		.filter((x) => TEMA_HEX.test(x));
	return list.length ? list : TEMA_ROTACION.slice();
}

// Abre el selector de color del navegador junto al elemento en que se hizo clic (anchor)
// y devuelve el color escogido.
function tema_pick_color(initial, onPick, anchor) {
	const input = document.createElement("input");
	input.type = "color";
	input.value = TEMA_HEX.test(initial || "") ? initial : "#3b82f6";
	const r = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : null;
	input.style.cssText = r
		? `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;opacity:0;pointer-events:none;border:0;padding:0`
		: "position:fixed;left:50%;top:40%;width:1px;height:1px;opacity:0;pointer-events:none";
	document.body.appendChild(input);
	input.addEventListener("change", () => {
		onPick(input.value.toLowerCase());
		input.remove();
	});
	input.addEventListener("blur", () => setTimeout(() => input.remove(), 300));
	input.click();
}

function tema_set(frm, field, value) {
	if (frm.doc[field] === value) return;
	frm.set_value(field, value);
}

function tema_options(field, current, options) {
	return `<div class="tp-opts">${options
		.map(
			([value, label, pv]) =>
				`<div class="tp-opt ${current === value ? "on" : ""}" data-field="${field}" data-value="${frappe.utils.escape_html(value)}">
					<div class="tp-pv">${pv}</div>${label}</div>`
		)
		.join("")}</div>`;
}

function tema_render_pickers(frm) {
	const d = frm.doc;
	const marca = tema_ok(d.color_marca, "#3b82f6");
	const style = `<style>${TEMA_PICKER_CSS}</style>`;
	const wrap = (name) => frm.fields_dict[name] && frm.fields_dict[name].$wrapper;
	const bind = ($w) => {
		$w.css("--tp-brand", marca);
		$w.find(".tp-opt").on("click", function () {
			tema_set(frm, $(this).attr("data-field"), $(this).attr("data-value"));
		});
	};
	const bars = (colors, cls) => colors.map((c) => `<i class="${cls}" style="background:${c}"></i>`).join("");

	// 1. Color de marca
	const $m = wrap("selector_marca");
	if ($m) {
		const tonos = tema_tonos(marca, d.color_tarjeta);
		const custom = !TEMA_SWATCHES.includes(marca.toLowerCase());
		$m.html(`${style}<div class="tp-block">
			<p class="tp-lbl">${__("Color de marca")}</p>
			<div class="tp-sw">
				${TEMA_SWATCHES.map(
					(c) => `<button type="button" class="tp-dot ${c === marca.toLowerCase() ? "on" : ""}" data-c="${c}" style="background:${c}" title="${c}"></button>`
				).join("")}
				${custom ? `<button type="button" class="tp-dot on" data-c="${marca}" style="background:${marca}" title="${marca}"></button>` : ""}
				<button type="button" class="tp-plus" title="${__("Otro color")}">+</button>
				<input class="tp-hex" value="${marca}" maxlength="7" spellcheck="false">
			</div>
			<p class="tp-help">${__("Botones, opción activa del menú, selección y, según el estilo, tarjetas e íconos.")}</p>
			<div class="tp-tones" title="${__("Variantes que se usan en la pantalla")}">
				<span class="tp-tone"><i style="background:${d.color_acento || tonos.color_acento}"></i>${__("Botones")}</span>
				<span class="tp-tone"><i style="background:${d.color_acento_fuerte || tonos.color_acento_fuerte}"></i>${__("Al pasar el mouse")}</span>
				<span class="tp-tone"><i style="background:${d.color_acento_suave || tonos.color_acento_suave}"></i>${__("Opción activa")}</span>
				<span class="tp-tone"><i style="background:${d.color_acento_fondo || tonos.color_acento_fondo}"></i>${__("Selección (oscuro)")}</span>
			</div></div>`);
		$m.find(".tp-dot").on("click", function () {
			tema_set(frm, "color_marca", $(this).attr("data-c"));
		});
		$m.find(".tp-plus").on("click", (e) =>
			tema_pick_color(marca, (c) => tema_set(frm, "color_marca", c), e.currentTarget)
		);
		$m.find(".tp-hex").on("change", function () {
			let v = String($(this).val() || "").trim().toLowerCase();
			if (v && v[0] !== "#") v = "#" + v;
			if (TEMA_HEX.test(v)) tema_set(frm, "color_marca", v);
			else $(this).val(marca);
		});
		bind($m);
	}

	// 2. Color de las tarjetas
	const $t = wrap("selector_tarjetas");
	if ($t) {
		const rot = tema_rotacion(d).slice(0, 4);
		const ventas = (d.colores_modulos || []).find((r) => ["Ventas", "Selling"].includes(r.modulo));
		const mod = tema_ok(ventas && ventas.color_claro, "#3b82f6");
		const single = tema_ok(d.color_tarjetas, marca);
		$t.html(`${style}<div class="tp-block"><p class="tp-lbl">${__("Color de las tarjetas")}</p>${tema_options(
			"estilo_tarjetas",
			d.estilo_tarjetas || "Rotación de colores",
			[
				["Rotación de colores", __("Rotación de colores"), bars(rot, "c")],
				["Un color por módulo", __("Un color por módulo"), bars([mod, mod, mod, mod], "c")],
				["Un solo color", __("Un solo color"), bars([single, single, single, single], "c")],
				["Neutro", __("Neutro"), bars(["#d1d5db", "#d1d5db", "#d1d5db", "#d1d5db"], "c")],
			]
		)}</div>`);
		bind($t);
	}

	// 3. Colores de la rotación
	const $r = wrap("selector_rotacion");
	if ($r) {
		const list = tema_rotacion(d);
		const original = !d.colores_rotacion;
		const n = list.length;
		// Las tarjetas se acomodan en filas de 2, 3, 4 o 6: si la cantidad divide la fila,
		// cada columna queda del mismo color.
		const stripes = [2, 3, 4, 6].includes(n);
		$r.html(`${style}<div class="tp-block tp-rot">
			<p class="tp-lbl">${__("Colores de la rotación")}
				<span style="font-weight:400;color:var(--text-muted)">· ${__("se reparten en este orden y vuelven a empezar")}</span></p>
			<div class="tp-chips">
				${list
					.map(
						(c, i) =>
							`<span class="tp-chip" draggable="true" data-i="${i}" style="background:${c}" title="${c} · ${__("clic para cambiar, arrastra para mover")}">${
								n > 1 ? `<b data-del="${i}" title="${__("Quitar")}">×</b>` : ""
							}</span>`
					)
					.join("")}
				${n < TEMA_MAX_ROTACION ? `<button type="button" class="tp-plus tp-chip-plus" title="${__("Agregar color")}">+</button>` : ""}
				<span class="tp-count">${n === 1 ? __("1 color") : __("{0} colores", [n])}${
					original ? " · " + __("los originales") : ""
				}</span>
				${original ? "" : `<span class="tp-link" data-reset="1">${__("Volver a los originales")}</span>`}
			</div>
			${
				stripes
					? `<span class="tp-note">⚠ ${__(
							"Con {0} colores pueden quedar columnas de un solo color. Con 5, 7 u 8 se reparten mejor.",
							[n]
					  )}</span>`
					: ""
			}
		</div>`);
		const save = (arr) => {
			const same = arr.length === TEMA_ROTACION.length && arr.every((c, i) => c === TEMA_ROTACION[i]);
			tema_set(frm, "colores_rotacion", same ? "" : arr.join(","));
		};
		$r.find(".tp-chip").on("click", function (e) {
			if ($(e.target).attr("data-del") !== undefined) return;
			const i = +$(this).attr("data-i");
			tema_pick_color(
				list[i],
				(c) => {
					const arr = list.slice();
					arr[i] = c;
					save(arr);
				},
				this
			);
		});
		$r.find("[data-del]").on("click", function (e) {
			e.stopPropagation();
			const arr = list.slice();
			arr.splice(+$(this).attr("data-del"), 1);
			save(arr);
		});
		$r.find(".tp-chip-plus").on("click", (e) =>
			tema_pick_color(marca, (c) => save(list.concat([c])), e.currentTarget)
		);
		$r.find("[data-reset]").on("click", () => tema_set(frm, "colores_rotacion", ""));
		// Arrastrar para cambiar el orden
		let from = null;
		$r.find(".tp-chip")
			.on("dragstart", function () {
				from = +$(this).attr("data-i");
				$(this).addClass("drag");
			})
			.on("dragend", function () {
				$(this).removeClass("drag");
			})
			.on("dragover", (e) => e.preventDefault())
			.on("drop", function (e) {
				e.preventDefault();
				const to = +$(this).attr("data-i");
				if (from === null || from === to) return;
				const arr = list.slice();
				const [c] = arr.splice(from, 1);
				arr.splice(to, 0, c);
				from = null;
				save(arr);
			});
	}

	// 4. Íconos de la barra
	const $i = wrap("selector_iconos");
	if ($i) {
		$i.html(`${style}<div class="tp-block"><p class="tp-lbl">${__("Íconos de la barra")}</p>${tema_options(
			"estilo_iconos",
			d.estilo_iconos || "Un color por módulo",
			[
				["Un color por módulo", __("Por módulo"), bars(["#ef4444", "#3b82f6", "#22c55e"], "ic")],
				["Color de marca", __("De marca"), bars([marca, marca, marca], "ic")],
				["Gris", __("Gris"), bars(["#9ca3af", "#9ca3af", "#9ca3af"], "ic")],
			]
		)}</div>`);
		bind($i);
	}

	// 5. Esquinas
	const $e = wrap("selector_esquinas");
	if ($e) {
		$e.html(`${style}<div class="tp-block"><p class="tp-lbl">${__("Esquinas")}</p>${tema_options(
			"esquinas",
			d.esquinas || "Redondeadas",
			[
				["Rectas", __("Rectas"), '<i class="rad" style="border-radius:3px"></i>'],
				["Redondeadas", __("Redondeadas"), '<i class="rad" style="border-radius:8px"></i>'],
				["Muy redondeadas", __("Muy redondeadas"), '<i class="rad" style="border-radius:14px"></i>'],
			]
		)}</div>`);
		bind($e);
	}

	// 6. Modo de los usuarios nuevos
	const $u = wrap("selector_modo");
	if ($u) {
		$u.html(`${style}<div class="tp-block"><p class="tp-lbl">${__("Modo de los usuarios nuevos")}</p>${tema_options(
			"modo_usuarios_nuevos",
			d.modo_usuarios_nuevos || "Claro",
			[
				["Claro", __("Claro"), '<i class="mode" style="background:#fff"></i>'],
				["Oscuro", __("Oscuro"), '<i class="mode" style="background:#111827"></i>'],
				["Automático", __("Automático"), '<i class="mode" style="background:linear-gradient(90deg,#fff 50%,#111827 50%)"></i>'],
			]
		)}</div>
		<p class="tp-help">${__("Con qué modo empiezan los usuarios que se creen desde ahora. Cada usuario lo puede cambiar después.")}</p>`);
		bind($u);
	}
}

// Al cambiar cualquiera de estos campos se vuelven a dibujar los selectores.
["estilo_tarjetas", "color_tarjetas", "colores_rotacion", "estilo_iconos", "esquinas", "modo_usuarios_nuevos", "color_acento", "color_acento_fuerte", "color_acento_suave", "color_acento_fondo"].forEach((field) => {
	frappe.ui.form.on("Configuracion Tema ERPNext", field, (frm) => tema_render_pickers(frm));
});
