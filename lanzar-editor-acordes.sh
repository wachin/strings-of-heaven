#!/usr/bin/env bash
# Lanzador del editor de acordes (PyQt6) de Strings of Heaven.
#
# Doble clic: abre el editor (tools/song-editor/main.py).
# Terminal:   ./lanzar-editor-acordes.sh
#
# El cuerpo es compatible con sh/bash. Si en el PATH hay otro python3 (uv,
# conda, pyenv…) sin PyQt6, busca uno que sí lo tenga (p. ej. /usr/bin/python3
# con el paquete del sistema python3-pyqt6).
set -u

# Carpeta del repositorio = carpeta donde está este script.
SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
cd "$SCRIPT_DIR" || exit 1

EDITOR="tools/song-editor/main.py"

# Errores visibles también sin terminal (Nautilus, Dolphin, etc.).
show_error() {
  msg="$(printf '%b' "$1")"
  printf '%s\n' "$msg" >&2
  if command -v zenity >/dev/null 2>&1; then
    zenity --error --title="Editor de acordes" --no-markup --text="$msg" 2>/dev/null
  elif command -v kdialog >/dev/null 2>&1; then
    kdialog --title "Editor de acordes" --error "$msg" 2>/dev/null
  elif command -v xmessage >/dev/null 2>&1; then
    xmessage -center "Editor de acordes: $msg" 2>/dev/null
  fi
}

# Primer intérprete que puede importar PyQt6.
find_python() {
  for cand in ${PYTHON:-} python3 /usr/bin/python3 python3.14 python3.13 python3.12 python3.11 python3.10 python; do
    [ -n "$cand" ] || continue
    command -v "$cand" >/dev/null 2>&1 || continue
    if "$cand" -c 'import PyQt6' >/dev/null 2>&1; then
      command -v "$cand"
      return 0
    fi
  done
  return 1
}

PYTHON_BIN="$(find_python)" || {
  show_error 'No se encontró un Python con PyQt6.\n\nSi usas los paquetes del sistema (recomendado):\n\n  sudo apt install python3-pyqt6\n\nO con pip:\n\n  pip install -r tools/song-editor/requirements.txt'
  exit 1
}

# El editor usa Node + esbuild (los instala npm install).
if ! command -v node >/dev/null 2>&1; then
  show_error 'No se encontró Node.js.\n\nInstálalo (por ejemplo: sudo apt install nodejs npm) y después ejecuta en la carpeta del repositorio:\n\n  npm install'
  exit 1
fi

if [ ! -x "node_modules/.bin/esbuild" ] && [ ! -x "web/node_modules/.bin/esbuild" ]; then
  show_error 'Faltan las dependencias npm del proyecto (esbuild).\n\nAbre una terminal en la carpeta del repositorio y ejecuta:\n\n  npm install\n\nDespués vuelve a abrir este lanzador.'
  exit 1
fi

exec "$PYTHON_BIN" "$EDITOR" "$@"
