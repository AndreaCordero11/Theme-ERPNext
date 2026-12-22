"""Cálculo de tonos a partir de un solo color de marca (lo usa la configuración y los temas)."""

import re

HEX6 = re.compile(r"^#([0-9a-fA-F]{6})$")
HEX3 = re.compile(r"^#([0-9a-fA-F]{3})$")


def to_rgb(value):
	value = (value or "").strip()
	m = HEX6.match(value)
	if m:
		h = m.group(1)
		return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))
	m = HEX3.match(value)
	if m:
		return tuple(int(c * 2, 16) for c in m.group(1))
	return None


def to_hex(rgb):
	return "#" + "".join(f"{max(0, min(255, round(c))):02x}" for c in rgb)


def mix(a, b, weight):
	"""Mezcla el color a con el b; weight = cuánto de a (0 a 1)."""
	ra, rb = to_rgb(a), to_rgb(b)
	if not ra or not rb:
		return a
	return to_hex(tuple(x * weight + y * (1 - weight) for x, y in zip(ra, rb)))


def tonos_de_marca(marca, tarjeta_oscura="#121722"):
	"""Tonos de acento a partir del color de marca.

	- acento: el color de marca tal cual.
	- acento fuerte (botones): 20 % más oscuro.
	- acento suave (opción activa): 55 % más claro.
	- fondo de acento (filas seleccionadas en modo oscuro): la marca al 28 % sobre la tarjeta oscura.
	"""
	if not to_rgb(marca):
		return {}
	return {
		"color_acento": marca.lower(),
		"color_acento_fuerte": mix(marca, "#000000", 0.80),
		"color_acento_suave": mix(marca, "#ffffff", 0.45),
		"color_acento_fondo": mix(marca, tarjeta_oscura, 0.28),
	}
