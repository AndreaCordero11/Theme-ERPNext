### Tema ERPNext

Tema visual para ERPNext v16, Frappe HR y Framework:

- Modo oscuro azul marino (cada usuario elige claro u oscuro).
- Barra de íconos con un degradado de color por módulo y el logo de la empresa arriba.
- Tarjetas de los workspaces con tinte, resplandor y efecto al pasar el mouse.
- El mismo estilo en todas las listas y formularios.
- Contenido a todo el ancho de la pantalla.

#### Configurar desde ERPNext

En la pantalla de apps aparece el ícono **Tema ERPNext** (solo para System Manager). Abre
**Configuracion Tema ERPNext**, donde se puede:

- **Partes del tema:** encender o apagar el modo oscuro azul marino, los íconos de color, el
  logo, los efectos de las tarjetas, el estilo de listas y formularios y el ancho completo.
- **Paleta del modo oscuro** y **color de acento:** cambiar cada color con su selector.
- **Colores de la barra de íconos:** una fila por módulo con su color claro y oscuro. El nombre
  debe coincidir exactamente con el que muestra la barra (mayúsculas y acentos). Un módulo sin
  fila se ve en gris.
- **Restablecer:** regresar la paleta, los colores de módulos o todo a los valores originales.

Los cambios se ven al guardar; los demás usuarios los ven al recargar la página.

#### Logo de la empresa

Se toma de **Navbar Settings → Logo de la aplicación** de cada sitio. Si el sitio no tiene
logo configurado, o el interruptor del logo está apagado, se queda el logo de ERPNext. Usa una
imagen con fondo transparente.

#### Archivos

| Archivo | Qué hace |
| --- | --- |
| `erpnext_theme/public/css/erpnext_theme.css` | El diseño con sus valores predeterminados, en 11 secciones (índice al inicio). |
| `erpnext_theme/public/js/erpnext_theme.js` | Aplica la configuración: paleta, colores de la barra, partes apagadas y logo. |
| `erpnext_theme/tema.py` | Arma la configuración que recibe cada pantalla (`frappe.boot.erpnext_theme`). |
| `erpnext_theme/defaults.py` | Valores predeterminados: paleta, interruptores y colores de módulos. |
| `erpnext_theme/install.py` | Llena la configuración al instalar o actualizar, y el botón Restablecer. |
| `erpnext_theme/tema_erpnext/doctype/` | La pantalla de configuración y su tabla de colores de módulos. |
| `erpnext_theme/hooks.py` | Registra todo lo anterior en ERPNext y el ícono de la pantalla de apps. |

#### Color de las tarjetas

En la configuración, sección **Color de las tarjetas**, el campo **Estilo** define cómo se pintan las
tarjetas de los workspaces:

| Estilo | Cómo se ve |
| --- | --- |
| Rotación de colores | Cada tarjeta con un color distinto según su posición (el diseño original). |
| Un color por módulo | Todas las tarjetas de un workspace con el color de su módulo (tabla de la barra de íconos). |
| Un solo color | Todas las tarjetas del sistema con el color que se escoja. |
| Neutro | Sin color en las tarjetas; las cifras en el color del texto. |

Para cambiar algo que no está en la configuración (por ejemplo, los 8 colores de la rotación o el
color de la cifra de una tarjeta de números por título), se edita el CSS: secciones 6 y 7.

#### Instalación en Frappe Cloud

1. Bench Group → **Apps** → **Add App** → desde GitHub, este repositorio, rama `main`.
2. Hacer **Deploy** del Bench Group.
3. En el sitio → **Apps** → **Install App** → **Tema ERPNext**.

#### Actualizar

1. Subir los cambios a la rama `main`.
2. En el Bench Group, dar clic en el aviso de actualización, dejar marcada esta app y hacer
   **Deploy** seleccionando el sitio.

Al actualizar, la configuración que ya existe no se toca; solo se llena lo que esté vacío.

#### License

mit
