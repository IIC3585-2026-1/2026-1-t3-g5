# Tarea 3 - Sudoku con WebAssembly

## Estructura del proyecto

```text
.
├── src/      #Codigo C del solver original
├── wasm/     #Archivos relacionados con la compilacion a WASM
└── web/      #Frontend basico que usa el modulo WebAssembly
```

## Como se ejecutara el proyecto

1. Solver en `src/`.
2. Mantener `src/sudoku.c` como copia literal de la fuente original.
3. Compilar `src/sudoku.c` directamente con Emscripten.
4. Guardar el WebAssembly generado en `wasm/`.
5. Cargar el modulo desde el frontend ubicado en `web/`.
6. Entregar el tablero al programa original mediante un archivo virtual.
7. Mostrar la salida del modulo WASM en pantalla.

## Tests del solver original

Los tests estan en `tests/` y sirven para validar el comportamiento real de la
fuente incluida en `src/sudoku.c`.

- `tests/run_tests.sh`: compila `src/sudoku.c`, ejecuta los tests y muestra si pasan o no.
- `tests/fixtures/example_input.txt`: sudoku de ejemplo del enunciado.
- `tests/fixtures/example_output.txt`: salida exacta esperada para la fuente original.

Para ejecutarlos:

```bash
bash tests/run_tests.sh
```

## Setup WebAssembly

Se usa Emscripten mediante `emsdk`, instalado localmente dentro del proyecto
en `tools/emsdk/`.

Para instalar `emsdk`:

```bash
bash scripts/setup_emscripten.sh
```

Para activar Emscripten solo en la terminal actual:

```bash
source tools/emsdk/emsdk_env.sh
```

Para verificar la instalacion:

```bash
emcc --version
```

Para compilar el solver C a WebAssembly:

```bash
bash scripts/build_wasm.sh
```

Ese comando compila `src/sudoku.c` directamente y genera `wasm/sudoku.js`
y `wasm/sudoku.wasm`.

Para probar el frontend en navegador, levantar un servidor local desde
la raiz del proyecto:

```bash
python3 -m http.server 8000
```

Luego abrir:

```text
http://localhost:8000/web/
```

Para limpiar la instalacion local:

```bash
rm -rf tools/emsdk
rm -f wasm/sudoku.js wasm/sudoku.wasm
```

## Fuente del algoritmo

Se usa como base un solver simple en C con backtracking:

- Fuente: https://gist.github.com/ehntoo/2e82675d00be41a5be2f74b9fc54ca86
- Autor: Mitchell Johnson

`src/sudoku.c` se mantiene como copia literal de esa fuente.

## Uso de IA

Durante el desarrollo se uso IA como apoyo para organizacion,
investigacion y validacion. En particular:

- Se uso para descomponer el trabajo en tarjetas de Jira y ordenar las tareas
  necesarias para completar la entrega.
- Se uso ChatGPT con investigacion en profundidad para buscar soluciones
  existentes de Sudoku implementables en C, priorizando repositorios y fuentes
  confiables.
- Se uso como apoyo para crear tests que verificaran el comportamiento del
  solver original en C, incluyendo ejecucion por `stdin`, lectura desde archivo
  y manejo de archivo inexistente.
- Se evaluaron alternativas para integrar `emsdk` al proyecto: exigir una
  instalacion global en cada maquina de cada miembro del equipo o instalarlo localmente dentro del repositorio.
- A partir de esa evaluacion se opto por una instalacion local en `tools/emsdk`,
  para encapsular la dependencia en el proyecto y evitar modificar de forma
  global los entornos de cada miembro.
- Se uso como apoyo para crear los scripts `.sh` de instalacion local de
  Emscripten y de compilacion del solver C a WebAssembly.
- Se uso como apoyo en el desarrollo del frontend, incluyendo diseño simple de la interfaz y conexion entre la grilla visual y el modulo WebAssembly.
