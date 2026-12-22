// Copyright (c) 2026, Andrea Cordero
// License: MIT. See license.txt

frappe.ui.form.on("Configuracion Tema ERPNext", {
	refresh(frm) {
		frm.set_intro(
			__("Los cambios se aplican al guardar. Los demás usuarios los ven al recargar la página."),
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
		frm.add_custom_button(__("Colores de módulos"), () => reset("modulos", __("los colores de módulos")), __("Restablecer"));
		frm.add_custom_button(__("Todo"), () => reset("todo", __("toda la configuración")), __("Restablecer"));
	},

	after_save() {
		// Aplica la configuración nueva en esta pestaña sin recargar.
		window.erpnextTheme && window.erpnextTheme.refresh();
	},
});
