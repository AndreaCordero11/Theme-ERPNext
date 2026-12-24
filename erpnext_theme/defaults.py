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

# Paleta oscura "negra" (para el tema Rojo y negro): campo → valor.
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
		"nombre": "Rojo y negro",
		"descripcion": "Rojo en tarjetas, botones e íconos; modo oscuro negro.",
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


# ---------------------------------------------------------------------------------------------
# Paletas del modo oscuro (pestaña "Modo oscuro"): nombre → campos de la paleta (sin acentos)
# ---------------------------------------------------------------------------------------------
def _paleta(bg, panel, card, card2, line, line2, ink, muted, heading):
	"""Arma una paleta oscura completa; los tonos de detalle se calculan de los principales."""
	from erpnext_theme.colores import mix

	return {
		"color_fondo": bg,
		"color_menu_lateral": panel,
		"color_tarjeta": card,
		"color_superficie": card2,
		"color_borde": line,
		"color_borde_destacado": line2,
		"color_texto": ink,
		"color_texto_secundario": muted,
		"color_titulos": heading,
		"color_tarjeta_arriba": mix(card2, card, 0.35),
		"color_tarjeta_abajo": mix(bg, card, 0.5),
		"color_campo": card2,
		"color_hover": mix(line, card2, 0.5),
		"color_fondo_suave": mix(card, card2, 0.5),
		"color_menu_hover": mix(card2, panel, 0.6),
		"color_menu_texto": mix(ink, muted, 0.6),
		"color_placeholder": mix(muted, card, 0.7),
	}


PALETAS_OSCURAS = {
	"Azul marino": dict(PALETA_AZUL_MARINO),
	"Negro": dict(PALETA_NEGRA),
	"Grafito": _paleta("#161618", "#1c1c1f", "#222226", "#2a2a2f", "#313137", "#3d3d45", "#ececee", "#a1a1aa", "#f6f6f7"),
	"Verde noche": _paleta("#07110d", "#0b1712", "#0f1f18", "#14281f", "#1b3328", "#244233", "#e3efe9", "#8fa89b", "#f1f8f4"),
	"Café": _paleta("#110d0a", "#17120e", "#1e1813", "#261f18", "#30271f", "#3d3228", "#efe8e1", "#a8998a", "#f8f3ee"),
}

# Paletas rápidas de los colores de módulos: nombre → lista de pares (claro, oscuro) que se
# reparten en orden entre los módulos.
PARES_VIVOS = [
	("#60a5fa", "#1d4ed8"), ("#fb923c", "#c2410c"), ("#4ade80", "#15803d"), ("#818cf8", "#4338ca"),
	("#f472b6", "#be185d"), ("#22d3ee", "#0e7490"), ("#fbbf24", "#b45309"), ("#c084fc", "#7e22ce"),
	("#f87171", "#b91c1c"), ("#2dd4bf", "#0f766e"), ("#a3e635", "#4d7c0f"), ("#94a3b8", "#475569"),
]
PARES_PASTEL = [
	("#bfdbfe", "#60a5fa"), ("#fed7aa", "#fb923c"), ("#bbf7d0", "#4ade80"), ("#c7d2fe", "#818cf8"),
	("#fbcfe8", "#f472b6"), ("#a5f3fc", "#22d3ee"), ("#fde68a", "#fbbf24"), ("#e9d5ff", "#c084fc"),
	("#fecaca", "#f87171"), ("#99f6e4", "#2dd4bf"), ("#d9f99d", "#a3e635"), ("#e2e8f0", "#94a3b8"),
]
PARES_GRISES = [("#9ca3af", "#4b5563"), ("#6b7280", "#374151"), ("#94a3b8", "#475569"), ("#71717a", "#3f3f46")]

# Más opciones (versión 3.2): campo → opciones → clase que se pone en <html>
FONDOS_CLAROS = {"Blanco": "", "Gris suave": "erp-light-gray", "Crema": "erp-light-cream"}
DENSIDADES = {"Cómoda": "", "Compacta": "erp-compact"}
TAMANOS_LETRA = {"Normal": "", "Grande": "erp-font-lg"}
TIPOGRAFIAS = {"Original": "", "Inter": "erp-font-inter", "Del sistema": "erp-font-system", "Redondeada": "erp-font-rounded"}
OPCIONES_CHECK = [("menu_lateral_oscuro", "erp-dark-sidebar"), ("reducir_animaciones", "erp-no-motion")]

THEME_DOCTYPE = "Tema Predefinido"

# Temas de la app que cambiaron de nombre: nombre anterior → nombre nuevo (se renombran al actualizar)
TEMAS_RENOMBRADOS = {"Amytech · rojo y negro": "Rojo y negro"}
EDITOR_DOCTYPE = "Usuario Tema ERPNext"

# Campos que se guardan en un tema y que se exportan/importan (además de la tabla de módulos).
CAMPOS_TEMA = (
	["color_marca", "calcular_tonos", "estilo_tarjetas", "color_tarjetas", "colores_rotacion", "estilo_iconos", "esquinas"]
	+ ["fondo_modo_claro", "menu_lateral_oscuro", "densidad", "tamano_letra", "tipografia", "saludo_inicio", "reducir_animaciones"]
	+ [field for field, _var, _default in PALETTE]
	+ [field for field, _cls in TOGGLES]
)
