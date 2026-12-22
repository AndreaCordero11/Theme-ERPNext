### Tema ERPNext

Tema visual para ERPNext v16, Frappe HR y Framework:

- Modo oscuro azul marino (cada usuario elige claro u oscuro).
- Barra de íconos con un degradado de color por módulo y el logo de la empresa arriba.
- Tarjetas de los workspaces con tinte, resplandor y efecto al pasar el mouse.
- El mismo estilo en todas las listas y formularios.
- Contenido a todo el ancho de la pantalla.

La app no tiene DocTypes ni guarda datos: solo carga un CSS y un JS pequeño en todas las
pantallas del escritorio (`app_include_css` y `app_include_js` en `hooks.py`).

#### Archivos

| Archivo | Qué hace |
| --- | --- |
| `erpnext_theme/public/css/erpnext_theme.css` | Todo el diseño, organizado en 11 secciones (el índice está al inicio del archivo). |
| `erpnext_theme/public/js/erpnext_theme.js` | Pone el logo de la empresa arriba de la barra de íconos. |
| `erpnext_theme/hooks.py` | Le indica a ERPNext que cargue los dos archivos anteriores. |

#### Logo de la empresa

Se toma de **Navbar Settings → Logo de la aplicación** de cada sitio. Si el sitio no tiene
logo configurado, se queda el logo de ERPNext. Usa una imagen con fondo transparente.

#### Cambios frecuentes en el CSS

| Para cambiar… | Dónde |
| --- | --- |
| Colores del modo oscuro | Sección 1, variables `--erp-*` |
| Color de un ícono de la barra | Sección 4, la línea con su `aria-label`: `--g1` tono claro, `--g2` tono oscuro |
| Color de la cifra de una tarjeta de números | Sección 6, reglas `:has(.ellipsis[title^="…"])` con `--n1` / `--n2` |
| Paleta de las tarjetas | Sección 7, las 8 reglas `--cc` |
| Colores de listas y formularios | Sección 10, variables `--erp-lf-*` |

El `aria-label` debe coincidir exactamente con el nombre del módulo que muestra la barra
(mayúsculas y acentos incluidos). Un módulo sin línea propia se ve en gris.

#### Instalación en Frappe Cloud

1. Bench Group → **Apps** → **Add App** → desde GitHub, este repositorio, rama `main`.
2. Hacer **Deploy** del Bench Group.
3. En el sitio → **Apps** → **Install App** → **Tema ERPNext**.

#### Actualizar

1. Subir los cambios a la rama `main`.
2. En el Bench Group, dar clic en el aviso de actualización, dejar marcada esta app y hacer
   **Deploy** seleccionando el sitio.

#### License

mit
