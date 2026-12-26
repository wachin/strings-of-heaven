# -*- coding: utf-8 -*-
"""Genera las tarjetas de acordes y la lamina de sostenidos/bemoles (ES / EN).

Uso:
  python3 generar-imagenes.py --lang es --png-dir web/public/tutorial-piano \
      --svg-dir tutorials/piano/svg
Los PNG son los que usa la web (tutorial); los SVG son las fuentes vectoriales.
"""
import argparse
import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyBboxPatch, Circle, Ellipse

parser = argparse.ArgumentParser()
parser.add_argument("--lang", choices=("es", "en"), default="es")
parser.add_argument("--png-dir", required=True)
parser.add_argument("--svg-dir", required=True)
args = parser.parse_args()
LANG = args.lang
OUT_PNG = args.png_dir
OUT_SVG = args.svg_dir
os.makedirs(OUT_PNG, exist_ok=True)
os.makedirs(OUT_SVG, exist_ok=True)

TEXT = {
    "es": {
        "white": ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"],
        "sharp": ["Do#", "Re#", None, "Fa#", "Sol#", "La#", None],
        "flat": ["Reb", "Mib", None, "Solb", "Lab", "Sib", None],
        "sib": ["Do#", "Re#", None, "Fa#", "Sol#", "Sib", None],
        "do_mayor": "Do Mayor", "re_mayor": "Re Mayor", "mi_mayor": "Mi Mayor",
        "fa_mayor": "Fa Mayor", "sol_mayor": "Sol Mayor", "la_mayor": "La Mayor",
        "si_mayor": "Si Mayor", "do_menor": "Do Menor", "re_menor": "Re Menor",
        "mi_menor": "Mi Menor", "fa_menor": "Fa Menor", "sol_menor": "Sol Menor",
        "la_menor": "La Menor", "si_menor": "Si Menor", "sib_mayor": "Sib Mayor",
        "sostenidos": "Sostenidos (#)", "bemoles": "Bemoles (\u266d)",
        "root_title": "Acordes con sostenido",
        "root_sub": "Cada uno empieza en una tecla negra",
        "root_note": "Tambi\u00e9n se llaman Reb, Mib, Solb, Lab y Sib",
        "truco_title": "Toca una y salta una",
        "truco_sub": "As\u00ed se arma Do mayor (y tambi\u00e9n Fa y Sol)",
        "toca": "TOCA", "salta": "salta",
        "truco_footer": "Las teclas negras no se cuentan: solo se miran las blancas.",
        "mano": "Mano derecha",
        "dedos": "1 = pulgar\n2 = \u00edndice\n3 = medio\n4 = anular\n5 = me\u00f1ique",
        "c_sostenido": "Do# Mayor", "d_sostenido": "Re# Mayor",
        "f_sostenido": "Fa# Mayor", "g_sostenido": "Sol# Mayor",
        "a_sostenido": "La# Mayor",
        "sub_db": "Tambi\u00e9n se llama Reb mayor: Reb - Fa - Lab",
        "sub_eb": "Tambi\u00e9n se llama Mib mayor: Mib - Sol - Sib",
        "sub_gb": "Tambi\u00e9n se llama Solb mayor: Solb - Sib - Reb",
        "sub_ab": "Tambi\u00e9n se llama Lab mayor: Lab - Do - Mib",
        "sub_bb": "Tambi\u00e9n se llama Sib mayor: Sib - Re - Fa",
    },
    "en": {
        "white": ["C", "D", "E", "F", "G", "A", "B"],
        "sharp": ["C#", "D#", None, "F#", "G#", "A#", None],
        "flat": ["Db", "Eb", None, "Gb", "Ab", "Bb", None],
        "sib": ["C#", "D#", None, "F#", "G#", "Bb", None],
        "do_mayor": "C Major", "re_mayor": "D Major", "mi_mayor": "E Major",
        "fa_mayor": "F Major", "sol_mayor": "G Major", "la_mayor": "A Major",
        "si_mayor": "B Major", "do_menor": "C Minor", "re_menor": "D Minor",
        "mi_menor": "E Minor", "fa_menor": "F Minor", "sol_menor": "G Minor",
        "la_menor": "A Minor", "si_menor": "B Minor", "sib_mayor": "Bb Major",
        "sostenidos": "Sharps (#)", "bemoles": "Flats (\u266d)",
        "root_title": "Chords with sharps",
        "root_sub": "Each one starts on a black key",
        "root_note": "They are also called Db, Eb, Gb, Ab and Bb",
        "truco_title": "Play one and skip one",
        "truco_sub": "That's how you build C major (and also F and G)",
        "toca": "PLAY", "salta": "skip",
        "truco_footer": "Black keys don't count: only look at the white keys.",
        "mano": "Right hand",
        "dedos": "1 = thumb\n2 = index\n3 = middle\n4 = ring\n5 = little",
        "c_sostenido": "C# Major", "d_sostenido": "D# Major",
        "f_sostenido": "F# Major", "g_sostenido": "G# Major",
        "a_sostenido": "A# Major",
        "sub_db": "Also called Db major: Db - F - Ab",
        "sub_eb": "Also called Eb major: Eb - G - Bb",
        "sub_gb": "Also called Gb major: Gb - Bb - Db",
        "sub_ab": "Also called Ab major: Ab - C - Eb",
        "sub_bb": "Also called Bb major: Bb - D - F",
    },
}[LANG]

BLUE = "#6FA8DC"
INK = "#1A1A1A"
GREY = "#3A3A3A"

WHITE = TEXT["white"]
SHARP = TEXT["sharp"]
FLAT = TEXT["flat"]
SIB = TEXT["sib"]

W, H = 7.85, 5.25
KH = 3.50                     # alto de la tecla blanca
X0, Y0 = 0.65, 0.95
BASE_KW = 0.936               # ancho de tecla cuando hay 7 teclas
KW_BASE = BASE_KW
BKW, BKH = 0.58, 0.59         # proporcion de la tecla negra


def save(fig, name):
    """Escribe el PNG (web) y el SVG (fuente) del dibujo."""
    for ext in ("png", "svg"):
        out = OUT_PNG if ext == "png" else OUT_SVG
        target = f"{out}/{name}.{ext}"
        os.makedirs(os.path.dirname(target), exist_ok=True)
        fig.savefig(target, dpi=200, bbox_inches="tight",
                    facecolor="white", format=ext)


def one_card(ax, title, nkeys, notes, black_labels=SHARP, title_size=19, subtitle=None):
    KW = (W - 2 * X0) / nkeys
    y0 = Y0 + (0.40 if subtitle else 0.0)
    HH = H + (0.50 if subtitle else 0.0)
    s = KW / BASE_KW            # escala de fuentes y puntos segun el ancho de tecla
    r = max(0.17, 0.30 * s)
    f_black = max(6.5, 10 * s)
    f_name = max(8.5, 12.5 * s)
    ax.set_xlim(0, W)
    ax.set_ylim(0, HH)
    ax.axis("off")
    ax.set_aspect("equal")
    ax.add_patch(FancyBboxPatch((0.05, 0.05), W - 0.10, HH - 0.10,
                                boxstyle="round,pad=0.02,rounding_size=0.22",
                                facecolor="white", edgecolor="#C9C9C9", lw=2.2, zorder=1))
    ax.text(0.32, HH - 0.30, title, fontsize=title_size, fontweight="bold",
            va="top", ha="left", color=INK, zorder=6)

    # teclas blancas
    for i in range(nkeys):
        ax.add_patch(Rectangle((X0 + i * KW, y0), KW, KH, facecolor="white",
                               edgecolor=INK, lw=1.5, zorder=2))
    # teclas negras
    for i in range(nkeys - 1):
        lab = black_labels[i % 7]
        if lab is None:
            continue
        cx = X0 + (i + 1) * KW
        bw, bh = KW * BKW, KH * BKH
        ax.add_patch(Rectangle((cx - bw / 2, y0 + KH - bh), bw, bh,
                               facecolor="black", edgecolor="black", lw=1.0, zorder=3))
        ax.text(cx, y0 + KH - bh * 0.50, lab, color="white", ha="center", va="center",
                fontsize=f_black, fontweight="bold", zorder=4)
    # nombres debajo
    for i in range(nkeys):
        ax.text(X0 + (i + 0.5) * KW, y0 - 0.42, WHITE[i % 7], ha="center", va="center",
                fontsize=f_name, fontweight="bold", color=GREY, zorder=4)
    # notas del acorde
    for kind, i in notes:
        if kind == "w":
            x, y = X0 + (i + 0.5) * KW, y0 + 0.22 * KH
        else:
            x, y = X0 + (i + 1) * KW, y0 + KH - KH * BKH + 0.30
        ax.add_patch(Circle((x, y), r, facecolor=BLUE, edgecolor="black", lw=1.7, zorder=5))
    if subtitle:
        ax.text(W / 2, 0.45, subtitle, ha="center", va="center", fontsize=10.5,
                fontweight="bold", color=GREY, zorder=4)


def render(cards, name, per_row=3):
    n = len(cards)
    fig = plt.figure(figsize=(W * 0.62 * n, H * 0.62))
    for k, c in enumerate(cards):
        ax = fig.add_axes([k / n, 0.0, 1 / n, 1.0])
        one_card(ax, *c)
    save(fig, name)
    plt.close(fig)
    print("ok", name)


# --- acordes mayores ---
render([(TEXT["do_mayor"], 7, [("w", 0), ("w", 2), ("w", 4)]),
        (TEXT["re_mayor"], 7, [("w", 1), ("b", 3), ("w", 5)]),
        (TEXT["mi_mayor"], 7, [("w", 2), ("b", 4), ("w", 6)])],
       "Acordes-de-piano-mayores-Do-Re-Mi")

render([(TEXT["fa_mayor"], 9, [("w", 3), ("w", 5), ("w", 7)]),
        (TEXT["sol_mayor"], 9, [("w", 4), ("w", 6), ("w", 8)])],
       "Acordes-de-piano-mayore-Fa-Sol")

render([(TEXT["la_mayor"], 12, [("w", 5), ("b", 7), ("w", 9)]),
        (TEXT["si_mayor"], 12, [("w", 6), ("b", 8), ("b", 10)])],
       "Acordes-de-piano-mayores-La-Si")

# --- acordes menores ---
render([(TEXT["do_menor"], 7, [("w", 0), ("b", 1), ("w", 4)]),
        (TEXT["re_menor"], 7, [("w", 1), ("w", 3), ("w", 5)]),
        (TEXT["mi_menor"], 7, [("w", 2), ("w", 4), ("w", 6)])],
       "Acordes-menores-Do-Re-Mi")

render([(TEXT["fa_menor"], 9, [("w", 3), ("b", 4), ("w", 7)]),
        (TEXT["sol_menor"], 9, [("w", 4), ("b", 5), ("w", 8)])],
       "Acordes-menores-Fa-Sol")

render([(TEXT["la_menor"], 12, [("w", 5), ("w", 7), ("w", 9)]),
        (TEXT["si_menor"], 12, [("w", 6), ("w", 8), ("b", 10)])],
       "Acordes-menores-La-Si")

# --- Sib mayor ---
render([(TEXT["sib_mayor"], 7, [("b", 5), ("w", 1), ("w", 3)], SIB)], "Acorde-Sib-Mayor")

# --- acordes mayores con sostenido (Sostenidos/) ---
render([(TEXT["c_sostenido"], 7, [("b", 0), ("w", 3), ("b", 4)], SHARP, 19, TEXT["sub_db"]),
        (TEXT["d_sostenido"], 7, [("b", 1), ("w", 4), ("b", 5)], SHARP, 19, TEXT["sub_eb"])],
       "Sostenidos/Acordes-Sostenidos-Mayores-Do-Re")

render([(TEXT["f_sostenido"], 9, [("b", 3), ("b", 5), ("b", 7)], SHARP, 19, TEXT["sub_gb"]),
        (TEXT["g_sostenido"], 9, [("b", 4), ("w", 7), ("b", 8)], SHARP, 19, TEXT["sub_ab"])],
       "Sostenidos/Acordes-Sostenidos-Mayores-Fa-Sol")

render([(TEXT["a_sostenido"], 12, [("b", 5), ("w", 8), ("w", 10)], SHARP, 19, TEXT["sub_bb"])],
       "Sostenidos/Acorde-Sostenido-Mayor-La")

# --- sostenidos y bemoles ---
render([(TEXT["sostenidos"], 7, []),
        (TEXT["bemoles"], 7, [], FLAT)],
       "Sostenidos-y-bemoles")

# --- mapa de teclado: donde nace cada acorde con sostenido ---
def root_map():
    WM, HM = 7.85, 7.20
    fig, ax = plt.subplots(figsize=(WM * 0.62, HM * 0.62))
    ax.set_xlim(0, WM); ax.set_ylim(0, HM); ax.axis("off"); ax.set_aspect("equal")
    ax.add_patch(FancyBboxPatch((0.05, 0.05), WM - 0.10, HM - 0.10,
                                boxstyle="round,pad=0.02,rounding_size=0.22",
                                facecolor="white", edgecolor="#C9C9C9", lw=2.2, zorder=1))
    ax.text(0.32, HM - 0.30, TEXT["root_title"], fontsize=19, fontweight="bold",
            va="top", ha="left", color=INK, zorder=6)
    ax.text(0.32, HM - 0.92, TEXT["root_sub"], fontsize=11.5,
            va="top", ha="left", color=GREY, zorder=6)

    y0, KH2 = 1.70, 3.00
    top = y0 + KH2
    n = 7
    for i in range(n):
        ax.add_patch(Rectangle((X0 + i * KW_BASE, y0), KW_BASE, KH2, facecolor="white",
                               edgecolor=INK, lw=1.5, zorder=2))
    for i in range(n - 1):
        lab = SHARP[i % 7]
        if lab is None:
            continue
        cx = X0 + (i + 1) * KW_BASE
        bw, bh = KW_BASE * BKW, KH2 * BKH
        ax.add_patch(Rectangle((cx - bw / 2, top - bh), bw, bh,
                               facecolor="black", edgecolor="black", lw=1.0, zorder=3))
        ax.plot([cx, cx], [top + 0.05, top + 0.55], color="#9A9A9A", lw=1.3, zorder=3)
        ax.add_patch(FancyBboxPatch((cx - 0.41, top + 0.55), 0.82, 0.46,
                                    boxstyle="round,pad=0.0,rounding_size=0.23",
                                    facecolor=BLUE, edgecolor="black", lw=1.4, zorder=4))
        ax.text(cx, top + 0.78, lab, ha="center", va="center", fontsize=9.5,
                fontweight="bold", color="white", zorder=5)
    for i in range(n):
        ax.text(X0 + (i + 0.5) * KW_BASE, y0 - 0.44, WHITE[i], ha="center", va="center",
                fontsize=12.5, fontweight="bold", color=GREY, zorder=4)
    ax.text(WM / 2, 0.55, TEXT["root_note"],
            ha="center", va="center", fontsize=9.5, fontweight="bold", color=GREY)

    save(fig, "Teclado-acordes-sostenidos")
    plt.close(fig)
    print("ok Teclado-acordes-sostenidos")


root_map()


# --- truco: toca una tecla blanca y salta la siguiente ---
def truco_salta():
    WM, HM = 7.60, 6.55
    fig, ax = plt.subplots(figsize=(WM * 0.62, HM * 0.62))
    ax.set_xlim(0, WM); ax.set_ylim(0, HM); ax.axis("off"); ax.set_aspect("equal")
    ax.add_patch(FancyBboxPatch((0.05, 0.05), WM - 0.10, HM - 0.10,
                                boxstyle="round,pad=0.02,rounding_size=0.22",
                                facecolor="white", edgecolor="#C9C9C9", lw=2.2, zorder=1))
    ax.text(0.30, HM - 0.30, TEXT["truco_title"], fontsize=18, fontweight="bold",
            va="top", ha="left", color=INK, zorder=6)
    ax.text(0.30, HM - 0.88, TEXT["truco_sub"], fontsize=11,
            va="top", ha="left", color=GREY, zorder=6)

    KW2, KH2 = 1.06, 2.55
    X0_2 = (WM - 5 * KW2) / 2
    y0 = 1.30
    top = y0 + KH2

    for i in range(5):
        ax.add_patch(Rectangle((X0_2 + i * KW2, y0), KW2, KH2, facecolor="white",
                               edgecolor=INK, lw=1.6, zorder=2))
    for i in (0, 1, 3):
        cx = X0_2 + (i + 1) * KW2
        bw, bh = KW2 * 0.58, KH2 * 0.60
        ax.add_patch(Rectangle((cx - bw / 2, top - bh), bw, bh,
                               facecolor="black", edgecolor="black", lw=1.0, zorder=3))

    toca = [True, False, True, False, True]
    verde, gris = "#59A14F", "#D9D9D9"
    for i in range(5):
        cx = X0_2 + (i + 0.5) * KW2
        if toca[i]:
            ax.add_patch(FancyBboxPatch((cx - 0.48, top + 0.62), 0.96, 0.44,
                                        boxstyle="round,pad=0.0,rounding_size=0.22",
                                        facecolor=verde, edgecolor="black", lw=1.2, zorder=5))
            ax.text(cx, top + 0.84, TEXT["toca"], ha="center", va="center", fontsize=10,
                    fontweight="bold", color="white", zorder=6)
            ax.add_patch(Circle((cx, y0 + 0.55), 0.20, facecolor=verde,
                                edgecolor="black", lw=1.3, zorder=6))
        else:
            ax.add_patch(FancyBboxPatch((cx - 0.48, top + 0.62), 0.96, 0.44,
                                        boxstyle="round,pad=0.0,rounding_size=0.22",
                                        facecolor=gris, edgecolor="#9A9A9A", lw=1.2, zorder=5))
            ax.text(cx, top + 0.84, TEXT["salta"], ha="center", va="center", fontsize=10,
                    fontweight="bold", color="#4A4A4A", zorder=6)
        ax.text(cx, top + 1.34, str(i + 1), ha="center", va="center", fontsize=11,
                fontweight="bold", color="#8A8A8A", zorder=6)
        ax.text(cx, y0 - 0.42, WHITE[i], ha="center", va="center", fontsize=12.5,
                fontweight="bold", color=GREY, zorder=4)

    ax.text(WM / 2, 0.45,
            TEXT["truco_footer"],
            ha="center", va="center", fontsize=8.6, fontweight="bold", color=GREY)

    save(fig, "Truco-toca-y-salta")
    plt.close(fig)
    print("ok Truco-toca-y-salta")


truco_salta()


# --- mano derecha con los numeros de los dedos ---
def mano_derecha():
    fig, ax = plt.subplots(figsize=(7.9, 5.2))
    ax.set_xlim(-3.1, 4.0); ax.set_ylim(-2.3, 2.8)
    ax.axis("off"); ax.set_aspect("equal")

    skin, edge = "#F4CBA4", "#B98A63"
    ax.add_patch(Ellipse((0, -0.15), 2.6, 2.0, facecolor=skin, edgecolor=edge, lw=2.2, zorder=2))
    for fx, flen, fw, num in [(-0.85, 1.45, 0.42, "2"), (-0.30, 1.62, 0.44, "3"),
                              (0.26, 1.50, 0.43, "4"), (0.80, 1.15, 0.38, "5")]:
        ax.add_patch(FancyBboxPatch((fx - fw / 2, 0.45), fw, flen,
                                    boxstyle="round,pad=0.0,rounding_size=0.2",
                                    facecolor=skin, edgecolor=edge, lw=2.2, zorder=3))
        ax.add_patch(Circle((fx, 0.45 + flen + 0.30), 0.26, facecolor=BLUE,
                            edgecolor="black", lw=1.5, zorder=5))
        ax.text(fx, 0.45 + flen + 0.30, num, ha="center", va="center", fontsize=14,
                fontweight="bold", color="white", zorder=6)

    ax.add_patch(FancyBboxPatch((-2.35, -0.35), 1.35, 0.62,
                                boxstyle="round,pad=0.0,rounding_size=0.28",
                                facecolor=skin, edgecolor=edge, lw=2.2, zorder=3))
    ax.add_patch(Circle((-2.35, 0.05), 0.26, facecolor=BLUE, edgecolor="black", lw=1.5, zorder=5))
    ax.text(-2.35, 0.05, "1", ha="center", va="center", fontsize=14,
            fontweight="bold", color="white", zorder=6)

    ax.text(-1.30, -1.95, TEXT["mano"], ha="center", fontsize=15,
            fontweight="bold", color=INK)
    ax.text(1.60, -1.15, TEXT["dedos"],
            ha="left", va="center", fontsize=11.5, color=GREY, linespacing=1.75)

    save(fig, "Dedos-mano-derecha")
    plt.close(fig)
    print("ok Dedos-mano-derecha")


mano_derecha()
