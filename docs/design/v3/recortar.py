"""Recorta la ilustración de Stitch de su fondo plano y la deja como WebP transparente.

Uso: python3 docs/design/v3/recortar.py <entrada.png> <salida.webp> [lado=800] [calidad=80] [ganancia=105]
Requiere Pillow y numpy. No redibuja nada: solo quita el fondo, centra y desvanece los bordes
de abajo, donde Stitch corta el manto en seco.
"""
import os
import sys

import numpy as np
from PIL import Image

entrada, salida = sys.argv[1], sys.argv[2]
lado = int(sys.argv[3]) if len(sys.argv) > 3 else 800
calidad = int(sys.argv[4]) if len(sys.argv) > 4 else 80

im = np.asarray(Image.open(entrada).convert("RGB")).astype(np.float32)
alto, ancho, _ = im.shape
# Fondo: mediana de las cuatro esquinas (Stitch entrega un verde azulado casi liso).
e = 40
esquinas = np.concatenate([im[:e, :e], im[:e, -e:], im[-e:, :e], im[-e:, -e:]]).reshape(-1, 3)
fondo = np.median(esquinas, axis=0)
# Opacidad: cuánto se aparta cada píxel del fondo hacia el dorado.
d = np.clip(im - fondo, 0, None)
fuerza = d[..., 0] * 0.6 + d[..., 1] * 0.4
ganancia = float(sys.argv[5]) if len(sys.argv) > 5 else 105.0
a = np.clip((fuerza - 10) / ganancia, 0, 1) ** 0.85
# Color sin el fondo mezclado.
aa = np.maximum(a, 0.04)[..., None]
color = np.clip((im - fondo * (1 - aa)) / aa, 0, 255)

# Lienzo cuadrado centrado en el dibujo (sin contar la orilla de la imagen, que trae ruido).
orilla = 8
dentro = a[orilla:-orilla, orilla:-orilla] > 0.12
ys, xs = np.where(dentro)
x0, x1, y0, y1 = xs.min() + orilla, xs.max() + orilla, ys.min() + orilla, ys.max() + orilla
cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
m = int(max(x1 - x0, y1 - y0) / 2 + 26)
caja = (int(cx - m), int(cy - m), int(cx + m), int(cy + m))
a[:orilla], a[-orilla:], a[:, :orilla], a[:, -orilla:] = 0, 0, 0, 0
rgba = Image.fromarray(np.dstack([color, a * 255]).astype(np.uint8), "RGBA")
lienzo = Image.new("RGBA", (2 * m, 2 * m), (0, 0, 0, 0))
lienzo.paste(rgba, (-caja[0], -caja[1]))

# Desvanecido abajo: Stitch corta el manto en seco; así se disuelve en el cielo de la página.
px = np.asarray(lienzo).astype(np.float32)
n = 2 * m
t = np.clip((y1 - caja[1] - np.arange(n, dtype=np.float32)) / (0.17 * n), 0, 1)
px[..., 3] *= (t * t * (3 - 2 * t))[:, None]
lienzo = Image.fromarray(px.astype(np.uint8), "RGBA").resize((lado, lado), Image.LANCZOS)
lienzo.save(salida, "WEBP", quality=calidad, method=6, alpha_quality=85)
print(salida, "fondo", fondo.round().tolist(), "dibujo", (x0, y0, x1, y1), "bytes", os.path.getsize(salida))
