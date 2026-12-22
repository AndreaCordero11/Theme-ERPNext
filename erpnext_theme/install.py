"""Llena la configuración con los valores predeterminados al instalar o actualizar la app."""

import frappe

from erpnext_theme import defaults


def after_install():
	ensure_defaults()


def after_migrate():
	ensure_defaults()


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
	if not doc.get("estilo_tarjetas"):
		doc.estilo_tarjetas = defaults.DEFAULT_CARD_STYLE
		changed = True
	if not doc.get("color_tarjetas"):
		doc.color_tarjetas = defaults.DEFAULT_CARD_COLOR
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
	frappe.only_for("System Manager")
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
		doc.color_tarjetas = defaults.DEFAULT_CARD_COLOR
	doc.inicializado = 1
	doc.save()
	return True
