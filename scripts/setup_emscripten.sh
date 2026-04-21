#!/usr/bin/env bash
set -u #Error si se usa una variable no definida

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)" #Raiz del proyecto
EMSDK_DIR="$ROOT_DIR/tools/emsdk" #Carpeta donde se instalara emsdk localmente

#Si emsdk no existe, se clona desde el repositorio oficial
if [ ! -d "$EMSDK_DIR/.git" ]; then
    git clone https://github.com/emscripten-core/emsdk.git "$EMSDK_DIR"
else
    #Si ya existe, se actualiza para tener la version mas reciente disponible
    git -C "$EMSDK_DIR" pull
fi

#Se instala y activa la ultima version disponible de Emscripten
"$EMSDK_DIR/emsdk" install latest
"$EMSDK_DIR/emsdk" activate latest

#Mensaje final con el comando que hay que usar para activar el entorno
echo "Emscripten instalado localmente en tools/emsdk."
echo "Para activar el entorno en esta terminal:"
echo "source tools/emsdk/emsdk_env.sh"
