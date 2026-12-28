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
| `erpnext_theme/public/css/erpnext_theme.bundle.css` | El diseño con sus valores predeterminados, en 11 secciones (índice al inicio). |
| `erpnext_theme/public/js/erpnext_theme.bundle.js` | Aplica la configuración: paleta, colores de la barra, partes apagadas y logo. |
| `erpnext_theme/tema.py` | Arma la configuración que recibe cada pantalla (`frappe.boot.erpnext_theme`). |
| `erpnext_theme/defaults.py` | Valores predeterminados: paleta, interruptores y colores de módulos. |
| `erpnext_theme/install.py` | Llena la configuración al instalar o actualizar, y el botón Restablecer. |
| `erpnext_theme/tema_erpnext/doctype/` | La pantalla de configuración y su tabla de colores de módulos. |
| `erpnext_theme/hooks.py` | Registra todo lo anterior en ERPNext y el ícono de la pantalla de apps. |

#### Configuración (versión 3)

La pantalla **Configuración Tema ERPNext** (ícono "Tema ERPNext" en la pantalla de apps) tiene 4 pestañas:

| Pestaña | Qué tiene |
| --- | --- |
| General | **Escoge un tema** (tarjetas con los temas predefinidos), **color de marca**, **vista previa en vivo** (claro y oscuro), color de las tarjetas, íconos de la barra, esquinas y modo de los usuarios nuevos. |
| Barra de íconos | El color de cada módulo de la barra (se usa con "Un color por módulo"). |
| Marca | Logo de la empresa e ícono de la pestaña (favicon). Al guardar se copian a Navbar Settings y Website Settings. |
| Avanzado | Partes del tema (interruptores), tonos de acento, paleta del modo oscuro y su detalle. |

- **Temas predefinidos** (DocType *Tema Predefinido*): la app trae *Original (colorido)*, *Rojo y negro*,
  *Azul corporativo*, *Verde* y *Neutro*. Escoger uno llena el formulario; se aplica al **Guardar**.
  **Tema → Guardar como tema nuevo** crea uno con la configuración guardada (para otro cliente).
- **Color de marca**: con *Calcular los tonos automáticamente* encendido, los tonos de botones, opción activa y
  selección se calculan desde ese color (`erpnext_theme/colores.py`).
- **Exportar / Importar** (botón **Tema**): pasa todo el tema a otro sitio con esta app en un archivo JSON.

Color de las tarjetas:

| Estilo | Cómo se ve |
| --- | --- |
| Rotación de colores | Cada tarjeta con un color distinto según su posición (el diseño original). |
| Un color por módulo | Todas las tarjetas de un workspace con el color de su módulo. |
| Un solo color | Todas las tarjetas con el color escogido (vacío = color de marca). |
| Neutro | Sin color en las tarjetas; las cifras en el color del texto. |

Para cambiar algo que no está en la configuración (por ejemplo, los 8 colores de la rotación) se edita el CSS:
secciones 6 y 7 de `erpnext_theme.bundle.css`.

#### Instalación en Frappe Cloud

1. Bench Group → **Apps** → **Add App** → desde GitHub, este repositorio, rama `main`.
2. Hacer **Deploy** del Bench Group.
3. En el sitio → **Apps** → **Install App** → **Tema ERPNext**.

#### Actualizar

1. Subir los cambios a la rama `main`.
2. En el Bench Group, dar clic en el aviso de actualización, dejar marcada esta app y hacer
   **Deploy** seleccionando el sitio.

Al actualizar, la configuración que ya existe no se toca; solo se llena lo que esté vacío.
Los archivos CSS y JS se cargan como *bundle*: su nombre cambia en cada versión, así que los
navegadores toman la versión nueva sin tener que borrar la caché.

#### License

mit

## Novedades de la versión 3.1

- **Selectores visuales** en la pestaña General: el color de marca se escoge con bolitas de color
  (y "+" para uno personalizado); el color de las tarjetas, los íconos de la barra, las esquinas y el
  modo de los usuarios nuevos se escogen con botones con dibujito en lugar de listas desplegables.
- **Colores de la rotación**: con "Rotación de colores" se escogen cuántos colores rotan (1 a 12),
  cuáles y en qué orden (arrastrando). Vacío = los 8 originales. Se guarda en los temas y se va en
  Exportar/Importar.
- `window.erpnextTheme.cardColor(i, propio)`: color que le toca a la tarjeta número *i* según el
  tema, para bloques HTML personalizados que quieran seguir el estilo.

## Versión 3.1.1

- **Cifras legibles**: con un color de tarjetas muy claro (en modo claro) o muy oscuro (en modo
  oscuro), la cifra se oscurece o aclara sola hasta que se lea. El tinte de la tarjeta no cambia.
  `window.erpnextTheme.cardInk(i, propio)` da esa versión legible para bloques HTML.
- El selector de color se abre junto al botón en que se hizo clic.

## Versión 3.2

- La pantalla queda en **2 pestañas: General y Modo oscuro**.
- **Colores de los módulos** (antes pestaña "Barra de íconos"): los íconos se ven como en la barra;
  clic en uno para escoger su color (el degradado se calcula solo), botón "Detectar módulos de la
  barra" y paletas rápidas (Original, Pastel, Tonos de la marca, Grises).
- **Logo** (antes pestaña "Marca"): se muestra el logo de Navbar Settings y el favicon de Website
  Settings, con enlaces para cambiarlos y el interruptor "Mostrar en la barra".
- **Modo oscuro** (antes "Avanzado"): 5 paletas (Azul marino, Negro, Grafito, Verde noche, Café),
  "Personalizar colores" agrupado, "Partes del tema" como interruptores. El color de acento solo
  aparece si se apaga "Calcular los tonos automáticamente".
- **Más opciones**: fondo del modo claro (blanco, gris suave, crema), menú lateral oscuro en el
  modo claro, densidad compacta, letra grande, tipografía (Inter, del sistema o redondeada — Nunito,
  licencia OFL, incluida en `public/fonts`), saludo en el inicio y reducir animaciones.

## Versión 3.2.1

- **Quién puede cambiar el tema**: lista de usuarios en la configuración (sección 7). Solo ellos ven el
  ícono, abren la pantalla y los temas, y guardan. Lista vacía = cualquier Administrador del sistema.
  Nadie se puede quitar a sí mismo de la lista.
- El ícono de la pantalla de apps se llama **UI Config**.
- El tema "Amytech · rojo y negro" se llama **Rojo y negro** (se renombra solo al actualizar).
- "Color de marca" → **Color principal**; textos que mencionaban la pestaña "Avanzado".
- Corregido: las muestras de tonos no se actualizaban al cambiar el color principal.
- Corregido: "Colores de los módulos" atenuaba módulos que sí están en la barra (ahora revisa la
  barra de todas las apps del usuario).
- El tema avisa a los bloques HTML (evento `erpnext-theme-cards`) cuando cambia el color de las
  tarjetas, para que se vuelvan a pintar.

## Versión 3.2.2

- Corregido: después de instalar la 3.2.1 nadie podía abrir la configuración ("Sin permiso"). En
  Frappe v16 el hook `has_permission` debe devolver `True` para permitir; devolvía `None`.
