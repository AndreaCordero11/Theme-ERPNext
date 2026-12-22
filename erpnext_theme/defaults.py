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

# Colores de la rotación original (los del CSS, sección 7). El campo "colores_rotacion" guarda
# los que escoja el usuario separados por coma; vacío = estos.
DEFAULT_ROTATION = ["#ef4444", "#f97316", "#ec4899", "#22c55e", "#3b82f6", "#8b5cf6", "#64748b", "#0d9488"]
MAX_ROTATION = 12
DEFAULT_CARD_COLOR = "#3b82f6"


# Íconos de la barra: opción → clase en <html>. "Un color por módulo" usa la tabla de módulos.
ICON_STYLES = {
	"Un color por módulo": "",
	"Color de marca": "erp-dock-brand",
	"Gris": "erp-dock-gray",
}
DEFAULT_ICON_STYLE = "Un color por módulo"

# Esquinas: opción → radio de las tarjetas (px). Los demás radios se calculan a partir de este.
RADIUS = {"Rectas": 6, "Redondeadas": 14, "Muy redondeadas": 20}
DEFAULT_RADIUS = "Redondeadas"

# Modo de los usuarios nuevos: opción → valor del campo "desk_theme" del usuario.
NEW_USER_MODES = {"Claro": "Light", "Oscuro": "Dark", "Automático": "Automatic"}

DEFAULT_BRAND = "#3b82f6"

# Paleta oscura "negra" (para el tema Amytech): campo → valor.
PALETA_NEGRA = {
	"color_fondo": "#0b0b0d",
	"color_menu_lateral": "#101012",
	"color_tarjeta": "#151518",
	"color_superficie": "#1b1b1f",
	"color_borde": "#25252b",
	"color_borde_destacado": "#32323a",
	"color_texto": "#ececef",
	"color_texto_secundario": "#9a9aa5",
	"color_titulos": "#f5f5f7",
	"color_tarjeta_arriba": "#17171b",
	"color_tarjeta_abajo": "#121215",
	"color_campo": "#1b1b1f",
	"color_hover": "#202025",
	"color_fondo_suave": "#18181c",
	"color_menu_hover": "#1a1a1e",
	"color_menu_texto": "#cfcfd6",
	"color_placeholder": "#6f6f7a",
}

# Paleta oscura original (azul marino) sin los acentos: base de los temas que no traen la suya,
# para que al cambiar de tema no se quede la paleta del anterior.
PALETA_AZUL_MARINO = {field: value for field, var, value in PALETTE if var not in ACCENT_VARS}

# Temas que trae la app. Se crean al instalar/actualizar si no existen (nunca se pisan).
# "valores" son campos de la configuración; los tonos de acento se calculan del color de marca.
TEMAS_ESTANDAR = [
	{
		"nombre": "Original (colorido)",
		"descripcion": "El diseño original: cada tarjeta y cada módulo con su color.",
		"valores": {
			"color_marca": "#3b82f6",
			"estilo_tarjetas": "Rotación de colores",
			"estilo_iconos": "Un color por módulo",
			"esquinas": "Redondeadas",
		},
	},
	{
		"nombre": "Amytech · rojo y negro",
		"descripcion": "Rojo de marca en tarjetas, botones e íconos; modo oscuro negro.",
		"valores": dict(
			{
				"color_marca": "#dc2626",
				"estilo_tarjetas": "Un solo color",
				"estilo_iconos": "Color de marca",
				"esquinas": "Redondeadas",
			},
			**PALETA_NEGRA,
		),
	},
	{
		"nombre": "Azul corporativo",
		"descripcion": "Azul en tarjetas y botones; cada módulo conserva su color en la barra.",
		"valores": {
			"color_marca": "#2563eb",
			"estilo_tarjetas": "Un solo color",
			"estilo_iconos": "Un color por módulo",
			"esquinas": "Redondeadas",
		},
	},
	{
		"nombre": "Verde",
		"descripcion": "Verde en tarjetas, botones e íconos.",
		"valores": {
			"color_marca": "#16a34a",
			"estilo_tarjetas": "Un solo color",
			"estilo_iconos": "Color de marca",
			"esquinas": "Redondeadas",
		},
	},
	{
		"nombre": "Neutro",
		"descripcion": "Sobrio: tarjetas sin color e íconos grises. El color queda solo en botones y alertas.",
		"valores": {
			"color_marca": "#4b5563",
			"estilo_tarjetas": "Neutro",
			"estilo_iconos": "Gris",
			"esquinas": "Rectas",
		},
	},
]

# Cada tema queda completo: paleta azul marino + lo propio del tema (que puede traer otra paleta).
for _tema in TEMAS_ESTANDAR:
	_tema["valores"] = dict(PALETA_AZUL_MARINO, **_tema["valores"])

THEME_DOCTYPE = "Tema Predefinido"

# Campos que se guardan en un tema y que se exportan/importan (además de la tabla de módulos).
CAMPOS_TEMA = (
	["color_marca", "calcular_tonos", "estilo_tarjetas", "color_tarjetas", "colores_rotacion", "estilo_iconos", "esquinas"]
	+ [field for field, _var, _default in PALETTE]
	+ [field for field, _cls in TOGGLES]
)
