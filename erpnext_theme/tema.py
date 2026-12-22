"""Arma la configuración del tema que reciben todas las pantallas (frappe.boot.erpnext_theme)."""

import re

import frappe

from erpnext_theme import defaults

HEX = re.compile(r"^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$")


def clean_color(value, fallback):
	value = (value or "").strip()
	return value if HEX.match(value) else fallback


def clean_label(value):
	# Solo texto plano de una línea; el JS lo escapa al armar el selector CSS.
	return re.sub(r"[\r\n\t]", " ", (value or "").strip())[:140]


def build_config(doc=None):
	"""Configuración a partir del documento (o de los valores predeterminados si no hay)."""

	def get(field, default=None):
		if doc is None:
			return default
		value = doc.get(field)
		return default if value is None else value

	palette = {
		var: clean_color(get(field), default) for field, var, default in defaults.PALETTE
	}
	toggles_off = [cls for field, cls in defaults.TOGGLES if not int(get(field, 1) or 0)]

	if doc is not None and doc.get("colores_modulos") is not None:
		rows = [
			(r.get("modulo"), r.get("nombre_alterno"), r.get("color_claro"), r.get("color_oscuro"))
			for r in doc.get("colores_modulos")
		]
	else:
		rows = defaults.MODULE_COLORS

	modules = []
	for label, alt, light, dark in rows:
		labels = [clean_label(x) for x in (label, alt) if clean_label(x)]
		if not labels:
			continue
		modules.append(
			{
				"labels": labels,
				"g1": clean_color(light, "#64748b"),
				"g2": clean_color(dark, "#334155"),
			}
		)

	style = get("estilo_tarjetas", defaults.DEFAULT_CARD_STYLE) or defaults.DEFAULT_CARD_STYLE
	cards = {
		"style": defaults.CARD_STYLES.get(style, ""),
		"color": clean_color(get("color_tarjetas"), defaults.DEFAULT_CARD_COLOR),
	}

	return {
		"cards": cards,
		"palette": {k: v for k, v in palette.items() if k not in defaults.ACCENT_VARS},
		"accent": {k: v for k, v in palette.items() if k in defaults.ACCENT_VARS},
		"off": toggles_off,
		"modules": modules,
	}


def get_settings_doc():
	if not frappe.db.exists("DocType", defaults.SETTINGS_DOCTYPE):
		return None
	return frappe.get_cached_doc(defaults.SETTINGS_DOCTYPE)


def boot_session(bootinfo):
	"""Hook boot_session: entrega la configuración a cada pantalla del escritorio."""
	try:
		bootinfo.erpnext_theme = build_config(get_settings_doc())
	except Exception:
		frappe.log_error(title="Tema ERPNext: no se pudo leer la configuración")
		bootinfo.erpnext_theme = build_config(None)


@frappe.whitelist()
def get_theme_config():
	"""Para volver a aplicar la configuración sin recargar (lo usa la pantalla de configuración)."""
	return build_config(get_settings_doc())


def has_app_permission():
	"""Solo System Manager ve el ícono en la pantalla de apps."""
	return "System Manager" in frappe.get_roles()
