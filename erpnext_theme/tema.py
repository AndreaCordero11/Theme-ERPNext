"""Arma la configuración del tema que reciben todas las pantallas (frappe.boot.erpnext_theme)."""

import json
import re

import frappe

from erpnext_theme import defaults

HEX = re.compile(r"^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$")


def clean_color(value, fallback):
	value = (value or "").strip()
	return value if HEX.match(value) else fallback


def clean_rotation(value):
	"""Lista de colores de la rotación: acepta texto separado por comas o una lista; solo #RRGGBB."""
	if isinstance(value, str):
		value = value.split(",")
	if not isinstance(value, (list, tuple)):
		return []
	out = []
	for v in value:
		v = (v or "").strip().lower() if isinstance(v, str) else ""
		if re.match(r"^#[0-9a-f]{6}$", v):
			out.append(v)
	return out[: defaults.MAX_ROTATION]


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

	brand = clean_color(get("color_marca"), defaults.DEFAULT_BRAND)
	style = get("estilo_tarjetas", defaults.DEFAULT_CARD_STYLE) or defaults.DEFAULT_CARD_STYLE
	cards = {
		"style": defaults.CARD_STYLES.get(style, ""),
		# "Un solo color" sin color propio usa el color de marca.
		"color": clean_color(get("color_tarjetas"), brand),
	}
	# Rotación: solo se manda si el usuario escogió sus colores (si no, la hace el CSS original).
	rotation = clean_rotation(get("colores_rotacion"))
	if rotation and rotation != defaults.DEFAULT_ROTATION:
		cards["rotation"] = rotation
	icons = get("estilo_iconos", defaults.DEFAULT_ICON_STYLE) or defaults.DEFAULT_ICON_STYLE
	radius = defaults.RADIUS.get(get("esquinas", defaults.DEFAULT_RADIUS), defaults.RADIUS[defaults.DEFAULT_RADIUS])

	# Más opciones (versión 3.2): clases en <html>
	extra = [
		defaults.FONDOS_CLAROS.get(get("fondo_modo_claro"), ""),
		defaults.DENSIDADES.get(get("densidad"), ""),
		defaults.TAMANOS_LETRA.get(get("tamano_letra"), ""),
		defaults.TIPOGRAFIAS.get(get("tipografia"), ""),
	] + [cls for field, cls in defaults.OPCIONES_CHECK if int(get(field, 0) or 0)]

	return {
		"brand": brand,
		"extra": [cls for cls in extra if cls],
		"greeting": bool(int(get("saludo_inicio", 0) or 0)),
		"cards": cards,
		"dock_style": defaults.ICON_STYLES.get(icons, ""),
		"radius": radius,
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


# ---------------------------------------------------------------------------------------------
# Quién puede cambiar el tema
# ---------------------------------------------------------------------------------------------

def editores_del_tema():
	"""Usuarios de la lista "Quién puede cambiar el tema" (vacía = nadie en especial)."""
	if not frappe.db.exists("DocType", defaults.EDITOR_DOCTYPE):
		return []
	return frappe.get_all(
		defaults.EDITOR_DOCTYPE,
		filters={"parenttype": defaults.SETTINGS_DOCTYPE, "parentfield": "usuarios_tema"},
		pluck="usuario",
		ignore_permissions=True,
	)


def puede_editar(user=None):
	"""Puede cambiar el tema: Administrator, los de la lista o, si la lista está vacía,
	cualquier System Manager (para que nadie se quede sin acceso)."""
	user = user or frappe.session.user
	if user == "Administrator":
		return True
	editores = editores_del_tema()
	if editores:
		return user in editores
	return "System Manager" in frappe.get_roles(user)


def check_editor():
	if not puede_editar():
		frappe.throw(
			frappe._("Solo las personas de la lista «Quién puede cambiar el tema» pueden hacer esto."),
			frappe.PermissionError,
		)


def has_app_permission():
	"""El ícono "Tema ERPNext" en la pantalla de apps: solo para quien puede cambiar el tema."""
	return puede_editar()


def has_settings_permission(doc=None, ptype=None, user=None, *args, **kwargs):
	"""Hook has_permission de la configuración y de los temas: niega a quien no está en la lista.
	Ojo: en Frappe v16 este hook debe devolver True para permitir (None cuenta como "no");
	con True deciden los permisos normales de Frappe (rol System Manager)."""
	return bool(puede_editar(user))


def tema_query_conditions(user=None, *args, **kwargs):
	"""Lista de "Tema Predefinido": vacía para quien no puede cambiar el tema."""
	return "" if puede_editar(user) else "1=0"


# ---------------------------------------------------------------------------------------------
# Temas: aplicar, guardar como nuevo, exportar e importar
# ---------------------------------------------------------------------------------------------

def _snapshot(doc):
	"""Valores del tema actual (campos de CAMPOS_TEMA + tabla de módulos)."""
	data = {field: doc.get(field) for field in defaults.CAMPOS_TEMA if doc.get(field) not in (None, "")}
	data["colores_modulos"] = [
		{
			"modulo": r.modulo,
			"nombre_alterno": r.nombre_alterno,
			"color_claro": r.color_claro,
			"color_oscuro": r.color_oscuro,
		}
		for r in doc.get("colores_modulos") or []
	]
	return data


def _clean_values(data):
	"""Solo campos conocidos; los colores deben ser #RRGGBB y las opciones, válidas."""
	if not isinstance(data, dict):
		frappe.throw(frappe._("El tema no tiene el formato correcto."))
	meta = frappe.get_meta(defaults.SETTINGS_DOCTYPE)
	out = {}
	for field in defaults.CAMPOS_TEMA:
		if field not in data:
			continue
		df = meta.get_field(field)
		value = data.get(field)
		if not df:
			continue
		if df.fieldtype == "Color":
			value = clean_color(value, None)
			if not value:
				continue
		elif df.fieldtype == "Select":
			if value not in (df.options or "").split("\n"):
				continue
		elif field == "colores_rotacion":
			value = ",".join(clean_rotation(value))
		elif df.fieldtype == "Check":
			value = 1 if value in (1, "1", True) else 0
		out[field] = value
	if isinstance(data.get("colores_modulos"), list):
		rows = []
		for r in data["colores_modulos"]:
			if not isinstance(r, dict) or not clean_label(r.get("modulo")):
				continue
			rows.append(
				{
					"modulo": clean_label(r.get("modulo")),
					"nombre_alterno": clean_label(r.get("nombre_alterno")),
					"color_claro": clean_color(r.get("color_claro"), "#64748b"),
					"color_oscuro": clean_color(r.get("color_oscuro"), "#334155"),
				}
			)
		out["colores_modulos"] = rows
	return out


@frappe.whitelist()
def get_theme_values(name):
	"""Valores de un tema predefinido (la pantalla los pone en el formulario; se aplican al guardar)."""
	check_editor()
	doc = frappe.get_doc(defaults.THEME_DOCTYPE, name)
	try:
		data = json.loads(doc.valores or "{}")
	except ValueError:
		frappe.throw(frappe._("El tema {0} tiene valores inválidos.").format(name))
	return _clean_values(data)


@frappe.whitelist()
def save_as_theme(nombre, descripcion=None):
	"""Crea un tema predefinido con la configuración guardada actual."""
	check_editor()
	nombre = clean_label(nombre)
	if not nombre:
		frappe.throw(frappe._("Escribe un nombre para el tema."))
	if frappe.db.exists(defaults.THEME_DOCTYPE, nombre):
		frappe.throw(frappe._("Ya existe un tema llamado {0}.").format(frappe.bold(nombre)))
	settings = frappe.get_single(defaults.SETTINGS_DOCTYPE)
	theme = frappe.get_doc(
		{
			"doctype": defaults.THEME_DOCTYPE,
			"nombre": nombre,
			"descripcion": descripcion,
			"color_marca": settings.color_marca,
			"valores": json.dumps(_snapshot(settings), ensure_ascii=False, indent=1),
		}
	)
	theme.insert()
	return theme.name


@frappe.whitelist()
def export_theme():
	"""Todo el tema actual en un JSON para llevarlo a otro sitio."""
	check_editor()
	settings = frappe.get_single(defaults.SETTINGS_DOCTYPE)
	return {
		"app": "erpnext_theme",
		"tipo": "tema",
		"version": 1,
		"valores": _snapshot(settings),
	}


@frappe.whitelist()
def import_theme(data):
	"""Aplica y guarda un tema exportado con export_theme."""
	check_editor()
	if isinstance(data, str):
		try:
			data = json.loads(data)
		except ValueError:
			frappe.throw(frappe._("El archivo no es un JSON válido."))
	if not isinstance(data, dict) or data.get("app") != "erpnext_theme":
		frappe.throw(frappe._("El archivo no es un tema de esta app."))
	values = _clean_values(data.get("valores"))
	settings = frappe.get_single(defaults.SETTINGS_DOCTYPE)
	rows = values.pop("colores_modulos", None)
	settings.update(values)
	if rows is not None:
		settings.set("colores_modulos", rows)
	settings.tema = None
	settings.save()
	return True


def set_new_user_mode(doc, method=None):
	"""User → before_insert: modo claro/oscuro con el que empiezan los usuarios nuevos."""
	if doc.get("desk_theme") not in (None, "", "Light"):
		return  # alguien lo escogió a mano
	try:
		mode = frappe.db.get_single_value(defaults.SETTINGS_DOCTYPE, "modo_usuarios_nuevos")
	except Exception:
		return
	value = defaults.NEW_USER_MODES.get(mode)
	if value:
		doc.desk_theme = value


@frappe.whitelist()
def get_theme_catalog():
	"""Paletas del modo oscuro y paletas rápidas de módulos (para la pantalla de configuración)."""
	check_editor()
	return {
		"paletas_oscuras": defaults.PALETAS_OSCURAS,
		"modulos_originales": defaults.MODULE_COLORS,
		"pares": {
			"Vivos": defaults.PARES_VIVOS,
			"Pastel": defaults.PARES_PASTEL,
			"Grises": defaults.PARES_GRISES,
		},
	}
