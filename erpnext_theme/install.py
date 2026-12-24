"""Llena la configuración con los valores predeterminados al instalar o actualizar la app."""

import json

import frappe

from erpnext_theme import defaults


def after_install():
	ensure_themes()
	ensure_defaults()


def after_migrate():
	ensure_themes()
	ensure_defaults()


def ensure_themes():
	"""Crea los temas que trae la app si no existen. Nunca pisa uno que ya exista."""
	if not frappe.db.exists("DocType", defaults.THEME_DOCTYPE):
		return
	# Temas que cambiaron de nombre: se renombran (Frappe actualiza el "Tema aplicado").
	for anterior, nuevo in defaults.TEMAS_RENOMBRADOS.items():
		if frappe.db.exists(defaults.THEME_DOCTYPE, anterior) and not frappe.db.exists(defaults.THEME_DOCTYPE, nuevo):
			frappe.rename_doc(defaults.THEME_DOCTYPE, anterior, nuevo, force=True, ignore_permissions=True)
			frappe.db.set_value(defaults.THEME_DOCTYPE, nuevo, "nombre", nuevo, update_modified=False)
			estandar = next((t for t in defaults.TEMAS_ESTANDAR if t["nombre"] == nuevo), None)
			if estandar:
				frappe.db.set_value(defaults.THEME_DOCTYPE, nuevo, "descripcion", estandar["descripcion"], update_modified=False)
	for tema in defaults.TEMAS_ESTANDAR:
		if frappe.db.exists(defaults.THEME_DOCTYPE, tema["nombre"]):
			continue
		frappe.get_doc(
			{
				"doctype": defaults.THEME_DOCTYPE,
				"nombre": tema["nombre"],
				"descripcion": tema["descripcion"],
				"color_marca": tema["valores"].get("color_marca"),
				"es_estandar": 1,
				"valores": json.dumps(dict(tema["valores"], calcular_tonos=1), ensure_ascii=False, indent=1),
			}
		).insert(ignore_permissions=True)
	frappe.db.commit()


def ensure_defaults():
	"""Completa solo lo que esté vacío: nunca pisa lo que alguien ya configuró."""
	if not frappe.db.exists("DocType", defaults.SETTINGS_DOCTYPE):
		return
	doc = frappe.get_single(defaults.SETTINGS_DOCTYPE)
	changed = False

	if not doc.get("inicializado"):
		for field, _var, value in defaults.PALETTE:
			if not doc.get(field):
				doc.set(field, value)
		for field, _cls in defaults.TOGGLES:
			doc.set(field, 1)
		if not doc.get("colores_modulos"):
			fill_module_colors(doc)
		doc.inicializado = 1
		changed = True

	# Campos agregados después de la primera instalación: se llenan solo si están vacíos.
	nuevos = {
		"estilo_tarjetas": defaults.DEFAULT_CARD_STYLE,
		"color_marca": doc.get("color_acento") or defaults.DEFAULT_BRAND,
		"estilo_iconos": defaults.DEFAULT_ICON_STYLE,
		"esquinas": defaults.DEFAULT_RADIUS,
		"modo_usuarios_nuevos": "Claro",
		"fondo_modo_claro": "Blanco",
		"densidad": "Cómoda",
		"tamano_letra": "Normal",
		"tipografia": "Original",
	}
	for field, value in nuevos.items():
		if not doc.get(field):
			doc.set(field, value)
			changed = True
	# Quien ya tenía la app conserva sus tonos de acento: no se calculan hasta que lo encienda.
	if doc.get("calcular_tonos") is None:
		doc.calcular_tonos = 0
		changed = True

	if changed:
		doc.flags.ignore_permissions = True
		doc.save()
		frappe.db.commit()


def fill_module_colors(doc):
	doc.set("colores_modulos", [])
	for label, alt, light, dark in defaults.MODULE_COLORS:
		doc.append(
			"colores_modulos",
			{"modulo": label, "nombre_alterno": alt, "color_claro": light, "color_oscuro": dark},
		)


@frappe.whitelist()
def reset_defaults(what="todo"):
	"""Restablece la paleta, los colores de módulos o todo a los valores originales."""
	from erpnext_theme.tema import check_editor

	check_editor()
	doc = frappe.get_single(defaults.SETTINGS_DOCTYPE)
	if what in ("todo", "paleta"):
		for field, _var, value in defaults.PALETTE:
			doc.set(field, value)
	if what in ("todo", "modulos"):
		fill_module_colors(doc)
	if what == "todo":
		for field, _cls in defaults.TOGGLES:
			doc.set(field, 1)
		doc.estilo_tarjetas = defaults.DEFAULT_CARD_STYLE
		doc.color_tarjetas = None
		doc.colores_rotacion = None
		doc.fondo_modo_claro = "Blanco"
		doc.densidad = "Cómoda"
		doc.tamano_letra = "Normal"
		doc.tipografia = "Original"
		doc.menu_lateral_oscuro = 0
		doc.saludo_inicio = 0
		doc.reducir_animaciones = 0
		doc.color_marca = defaults.DEFAULT_BRAND
		doc.calcular_tonos = 0
		doc.estilo_iconos = defaults.DEFAULT_ICON_STYLE
		doc.esquinas = defaults.DEFAULT_RADIUS
		doc.tema = None
	doc.inicializado = 1
	doc.save()
	return True
