#!/usr/bin/env python3
"""Convierte los markdown del tutorial de piano en fragmentos HTML para la web.

- tutorials/piano/tutorial-piano.md     -> web/src/tutorial/tutorial.es.html
- tutorials/piano/tutorial-piano.en.md  -> web/src/tutorial/tutorial.en.html

Las imágenes quedan como src="__TUTORIAL_IMG__<archivo>" y la página
(TutorialPage) sustituye el prefijo por la URL base del sitio + el idioma.
"""
import pathlib
import re
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "web" / "src" / "tutorial"
OUT.mkdir(parents=True, exist_ok=True)


def convert(md: pathlib.Path) -> str:
    raw = subprocess.run(
        ["pandoc", str(md), "-f", "markdown", "-t", "html5", "--wrap=none"],
        check=True, capture_output=True, text=True,
    ).stdout
    return re.sub(r'(<img\b[^>]*\bsrc=")', r'\1__TUTORIAL_IMG__', raw)


for lang, md in (("es", "tutorial-piano.md"), ("en", "tutorial-piano.en.md")):
    source = ROOT / "tutorials" / "piano" / md
    if not source.exists():
        print(f"falta {source}")
        continue
    html = convert(source)
    target = OUT / f"tutorial.{lang}.html"
    target.write_text(html, encoding="utf-8")
    imgs = len(re.findall(r"__TUTORIAL_IMG__", html))
    print(f"{target.relative_to(ROOT)}: {len(html)} bytes, {imgs} imágenes")
