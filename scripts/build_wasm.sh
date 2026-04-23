#!/usr/bin/env bash
set -u #Error si se usa una variable no definida

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)" #Raiz del proyecto
OUT_DIR="$ROOT_DIR/wasm" #Carpeta donde se guardaran los archivos generados

#Si emcc no esta disponible, se intenta activar Emscripten desde la instalacion local
if ! command -v emcc > /dev/null 2>&1; then
    if [ -f "$ROOT_DIR/tools/emsdk/emsdk_env.sh" ]; then
        EMSDK_QUIET=1 source "$ROOT_DIR/tools/emsdk/emsdk_env.sh"
    fi
fi

#Si despues de intentar activar Emscripten sigue sin estar emcc, se muestra error
if ! command -v emcc > /dev/null 2>&1; then
    echo "Error: emcc no esta disponible."
    echo "Instala Emscripten con:"
    echo "bash scripts/setup_emscripten.sh"
    exit 1
fi

#Se crea la carpeta wasm si no existe
mkdir -p "$OUT_DIR"

#Se compila el solver original directamente a JavaScript + WebAssembly
emcc "$ROOT_DIR/src/sudoku.c" \
    -O2 \
    -s EXPORTED_RUNTIME_METHODS='["callMain","FS"]' \
    -s NO_EXIT_RUNTIME=1 \
    -o "$OUT_DIR/sudoku.js"

#Mensaje final con los archivos generados
echo "Compilacion WASM lista:"
echo "$OUT_DIR/sudoku.js"
echo "$OUT_DIR/sudoku.wasm"
