// Tema ERPNext: pone el logo de la empresa arriba de la barra de íconos.
// Toma el logo de Navbar Settings → Logo de la aplicación. Si no hay logo configurado,
// no hace nada y se queda el logo de ERPNext. El estilo está en erpnext_theme.css (sección 3).
(function () {
	function applyBrandLogo() {
		const settings = window.frappe && frappe.boot && frappe.boot.navbar_settings;
		const logo = settings && settings.app_logo;
		if (!logo) return;
		const root = document.documentElement;
		root.style.setProperty("--erp-brand-logo", `url("${String(logo).replace(/["\\\n]/g, "")}")`);
		root.classList.add("erp-has-brand-logo");
	}

	if (window.frappe && frappe.boot) {
		applyBrandLogo();
	} else {
		document.addEventListener("DOMContentLoaded", applyBrandLogo);
	}
})();
