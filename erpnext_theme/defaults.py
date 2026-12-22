"""Valores predeterminados del Tema ERPNext.

Son exactamente los colores del tema original. Se usan al instalar la app, al restablecer la
configuración y como respaldo si la configuración todavía no existe.
"""

SETTINGS_DOCTYPE = "Configuracion Tema ERPNext"

# Campo de la configuración → variable CSS → valor predeterminado (modo oscuro)
PALETTE = [
	# Principales
	("color_fondo", "--erp-bg", "#0a0d13"),
	("color_menu_lateral", "--erp-panel", "#0e121a"),
	("color_tarjeta", "--erp-card", "#121722"),
	("color_superficie", "--erp-card-2", "#161c29"),
	("color_borde", "--erp-line", "#1d2432"),
	("color_borde_destacado", "--erp-line-2", "#273043"),
	("color_texto", "--erp-ink", "#e6e9ef"),
	("color_texto_secundario", "--erp-muted", "#8b93a7"),
	("color_titulos", "--erp-heading", "#f3f5f9"),
	# Detalle
	("color_tarjeta_arriba", "--erp-card-top", "#131926"),
	("color_tarjeta_abajo", "--erp-card-bottom", "#0f141e"),
	("color_campo", "--erp-control", "#161c29"),
	("color_hover", "--erp-hover", "#1a2130"),
	("color_fondo_suave", "--erp-subtle", "#141a26"),
	("color_menu_hover", "--erp-sidebar-hover", "#151b27"),
	("color_menu_texto", "--erp-sidebar-text", "#c5cbd8"),
	("color_placeholder", "--erp-placeholder", "#6b7385"),
	# Acento (también se usa en el modo claro)
	("color_acento", "--erp-accent", "#3b82f6"),
	("color_acento_fuerte", "--erp-accent-strong", "#2563eb"),
	("color_acento_suave", "--erp-accent-soft", "#93c5fd"),
	("color_acento_fondo", "--erp-accent-bg", "#1b2a45"),
]

# Variables de acento: se aplican en los dos temas; el resto solo en el modo oscuro.
ACCENT_VARS = {"--erp-accent", "--erp-accent-strong", "--erp-accent-soft", "--erp-accent-bg"}

# Interruptor → clase que se pone en <html> cuando está APAGADO
TOGGLES = [
	("activar_paleta_oscura", "erp-no-palette"),
	("activar_barra_iconos", "erp-no-dock"),
	("activar_logo", "erp-no-logo"),
	("activar_efectos_tarjetas", "erp-no-cards"),
	("activar_listas_formularios", "erp-no-lists"),
	("activar_ancho_completo", "erp-no-fullwidth"),
]

# Colores de la barra de íconos: (nombre del módulo, nombre en inglés, color claro, color oscuro)
MODULE_COLORS = [
	# Utilidades
	("Buscar", "Search", "#6b7280", "#374151"),
	("Notificaciones", "Notifications", "#f87171", "#dc2626"),
	# ERPNext
	("Configuración", "Settings", "#64748b", "#1e293b"),
	("Cuentas", "Accounting", "#818cf8", "#4338ca"),
	("Ventas", "Selling", "#60a5fa", "#1d4ed8"),
	("Compras", "Buying", "#fb923c", "#c2410c"),
	("Almacén", "Stock", "#4ade80", "#15803d"),
	("Manufactura", "Manufacturing", "#94a3b8", "#475569"),
	("Proyectos", "Projects", "#c084fc", "#7e22ce"),
	("Bienes", "Assets", "#fbbf24", "#b45309"),
	("Calidad", "Quality", "#f472b6", "#be185d"),
	("Soporte", "Support", "#22d3ee", "#0e7490"),
	("Recursos humanos", "HR", "#f9a8d4", "#db2777"),
	("Flow", "", "#2dd4bf", "#0f766e"),
	# Frappe HR
	("HR Setup", "", "#f9a8d4", "#db2777"),
	("Turno y Asistencia", "Shift & Attendance", "#38bdf8", "#0369a1"),
	("Vacaciones", "Leaves", "#34d399", "#047857"),
	("Gastos", "Expenses", "#fbbf24", "#b45309"),
	("Nómina de sueldos", "Payroll", "#a3e635", "#4d7c0f"),
	("Rendimiento", "Performance", "#fb7185", "#be123c"),
	("Antigüedad", "Tenure", "#c084fc", "#7e22ce"),
	("Reclutamiento", "Recruitment", "#60a5fa", "#1d4ed8"),
	("Impuestos y Beneficios", "Tax & Benefits", "#2dd4bf", "#0f766e"),
	# Framework
	("Construir", "Build", "#fb923c", "#c2410c"),
	("Studio", "", "#e879f9", "#a21caf"),
	("Usuarios", "Users", "#60a5fa", "#1d4ed8"),
	("Correo electrónico", "Email", "#f87171", "#b91c1c"),
	("Sitio Web", "Website", "#22d3ee", "#0e7490"),
	("Datos", "Data", "#818cf8", "#4338ca"),
	("Flujo de Trabajo", "Workflow", "#34d399", "#047857"),
	("Impresión", "Printing", "#94a3b8", "#475569"),
	("Integraciones", "Integrations", "#a78bfa", "#6d28d9"),
	("Contactos", "Contacts", "#fbbf24", "#b45309"),
	("Automatización", "Automation", "#a3e635", "#4d7c0f"),
	("Geo", "", "#4ade80", "#15803d"),
	("Sistema", "System", "#64748b", "#1e293b"),
]


# Color de las tarjetas de los workspaces: opción del campo "Estilo" → clase que se pone en <html>.
# "Rotación de colores" no pone clase: es el comportamiento original del CSS (sección 7).
CARD_STYLES = {
	"Rotación de colores": "",
	"Un color por módulo": "erp-cards-module",
	"Un solo color": "erp-cards-single",
	"Neutro": "erp-cards-neutral",
}
DEFAULT_CARD_STYLE = "Rotación de colores"
DEFAULT_CARD_COLOR = "#3b82f6"
