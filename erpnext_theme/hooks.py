app_name = "erpnext_theme"
app_title = "Tema ERPNext"
app_publisher = "Andrea Cordero"
app_description = "Tema visual para ERPNext v16, Frappe HR y Framework"
app_email = "amolina@amytech.com.co"
app_license = "mit"

# Pantalla de apps
# ------------------
# Ícono "Tema ERPNext" que abre la configuración del tema. Solo lo ve System Manager.
add_to_apps_screen = [
	{
		"name": "erpnext_theme",
		"logo": "/assets/erpnext_theme/images/tema-erpnext.svg",
		"title": "UI Config",
		"route": "/desk/configuracion-tema-erpnext",
		"has_permission": "erpnext_theme.tema.has_app_permission",
	}
]

# Tema
# ------------------
# Se cargan en todas las pantallas del escritorio (workspaces, listas, formularios, reportes).
# - erpnext_theme.css: el diseño con sus valores predeterminados.
# - erpnext_theme.js: aplica la configuración (paleta, colores de la barra, partes activas, logo).
app_include_css = ["erpnext_theme.bundle.css"]
app_include_js = ["erpnext_theme.bundle.js"]

# La configuración viaja a cada pantalla en frappe.boot.erpnext_theme
boot_session = "erpnext_theme.tema.boot_session"

# Instalación y actualización: llena la configuración con los valores predeterminados
# (solo lo que esté vacío; nunca pisa lo que ya se configuró).
after_install = "erpnext_theme.install.after_install"
after_migrate = "erpnext_theme.install.after_migrate"

# Modo claro/oscuro con el que empiezan los usuarios nuevos (pestaña General de la configuración)
# Solo quien está en "Quién puede cambiar el tema" abre la configuración y los temas.
has_permission = {
	"Configuracion Tema ERPNext": "erpnext_theme.tema.has_settings_permission",
	"Tema Predefinido": "erpnext_theme.tema.has_settings_permission",
}
permission_query_conditions = {
	"Tema Predefinido": "erpnext_theme.tema.tema_query_conditions",
}

doc_events = {
	"User": {
		"before_insert": "erpnext_theme.tema.set_new_user_mode",
	}
}
