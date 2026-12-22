# Copyright (c) 2026, Andrea Cordero
# License: MIT. See license.txt

import json

import frappe
from frappe import _
from frappe.model.document import Document


class TemaPredefinido(Document):
	def validate(self):
		if self.valores:
			try:
				data = json.loads(self.valores)
			except ValueError:
				frappe.throw(_("Los valores del tema no son un JSON válido."))
			if not isinstance(data, dict):
				frappe.throw(_("Los valores del tema deben ser un objeto JSON."))
			if not self.color_marca and data.get("color_marca"):
				self.color_marca = data.get("color_marca")
