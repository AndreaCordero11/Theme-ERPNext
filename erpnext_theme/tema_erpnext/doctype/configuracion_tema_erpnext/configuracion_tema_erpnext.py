# Copyright (c) 2026, Andrea Cordero
# License: MIT. See license.txt

import frappe
from frappe import _
from frappe.model.document import Document

from erpnext_theme.colores import tonos_de_marca
from erpnext_theme.tema import HEX, clean_label, clean_rotation


class ConfiguracionTemaERPNext(Document):
	def validate(self):
		# Colores en formato #RRGGBB (o #RGB). Un valor inválido se rechaza al guardar.
		for df in self.meta.fields:
			if df.fieldtype == "Color" and self.get(df.fieldname) and not HEX.match(self.get(df.fieldname)):
				frappe.throw(_("{0}: el color debe tener el formato #RRGGBB.").format(_(df.label)))

		seen = set()
		for row in self.get("colores_modulos") or []:
			row.modulo = clean_label(row.modulo)
			row.nombre_alterno = clean_label(row.nombre_alterno)
			for field in ("color_claro", "color_oscuro"):
				if row.get(field) and not HEX.match(row.get(field)):
					frappe.throw(_("Fila {0}: el color debe tener el formato #RRGGBB.").format(row.idx))
			key = row.modulo.lower()
			if key in seen:
				frappe.throw(_("El módulo {0} está repetido.").format(frappe.bold(row.modulo)))
			seen.add(key)

		# Colores de la rotación: solo #RRGGBB, máximo 12; vacío = los originales.
		self.colores_rotacion = ",".join(clean_rotation(self.get("colores_rotacion"))) or None

		# Tonos de acento calculados desde el color de marca
		if self.get("calcular_tonos") and self.get("color_marca"):
			for field, value in tonos_de_marca(self.color_marca, self.color_tarjeta or "#121722").items():
				self.set(field, value)

	def on_update(self):
		self.sync_brand_files()
		# La configuración viaja en los datos de arranque de cada usuario, que ERPNext guarda en
		# caché: se limpian para que todos reciban la versión nueva al recargar.
		frappe.clear_cache()

	def sync_brand_files(self):
		"""Copia el logo a Navbar Settings y el favicon a Website Settings (los que usa ERPNext)."""
		if self.has_value_changed("logo") and self.logo:
			frappe.db.set_single_value("Navbar Settings", "app_logo", self.logo)
		if self.has_value_changed("favicon") and self.favicon:
			frappe.db.set_single_value("Website Settings", "favicon", self.favicon)
