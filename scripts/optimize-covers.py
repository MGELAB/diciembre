#!/usr/bin/env python3
"""Descarga las 13 portadas oficiales (Captivate) y las deja en dist/assets/covers/<id>.webp.

640x640, WebP calidad ~80, buscando quedar por debajo de 80 KB. Copia además el logo de JDN a
dist/assets/jdn-logo.png. Usa Pillow para no sumar dependencias npm.

Uso: python3 scripts/optimize-covers.py
"""

import io
import json
import shutil
import sys
import urllib.request
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
DESTINO = RAIZ / "dist" / "assets" / "covers"
LADO = 640
CALIDAD = 80
META_BYTES = 80 * 1024
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"


def descargar(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def a_webp(datos: bytes) -> tuple[bytes, int]:
    img = Image.open(io.BytesIO(datos))
    img = img.convert("RGB")
    # Las portadas son cuadradas; si alguna no lo es, se recorta al centro antes de escalar.
    ancho, alto = img.size
    lado = min(ancho, alto)
    img = img.crop(((ancho - lado) // 2, (alto - lado) // 2, (ancho + lado) // 2, (alto + lado) // 2))
    img = img.resize((LADO, LADO), Image.LANCZOS)
    calidad = CALIDAD
    while True:
        buf = io.BytesIO()
        img.save(buf, "WEBP", quality=calidad, method=6)
        if buf.tell() <= META_BYTES or calidad <= 60:
            return buf.getvalue(), calidad
        calidad -= 5


def main() -> int:
    podcasts = json.loads((RAIZ / "src/data/podcasts.json").read_text(encoding="utf-8"))["podcasts"]
    DESTINO.mkdir(parents=True, exist_ok=True)
    for p in podcasts:
        webp, calidad = a_webp(descargar(p["portada"]["original"]))
        (RAIZ / "dist" / p["portada"]["local"]).write_bytes(webp)
        print(f"{p['id']:24} {len(webp) / 1024:6.1f} KB  q={calidad}")
    shutil.copyfile(RAIZ / "docs/research/jdn-logo.png", RAIZ / "dist/assets/jdn-logo.png")
    print("jdn-logo.png copiado")
    return 0


if __name__ == "__main__":
    sys.exit(main())
