# Tarea 3 - Sudoku con WebAssembly

## Estructura del proyecto

```text
.
├── src/      #Codigo C/C++ del solucionador de sudoku
├── wasm/     #Archivos relacionados con la compilacion a WASM
└── web/      #Frontend basico que usa el modulo WebAssembly
```

## Como se ejecutara el proyecto

1. Solver en `src/`.
2. Compilar el codigo C con Emscripten.
3. Guardar el WebAssembly generado en `wasm/`.
4. Cargar el modulo desde el frontend ubicado en `web/`.
5. Ingresar un sudoku y mostrar la solucion en pantalla.

## Comandos esperados

Para probar el solver en C localmente:

```bash
gcc -std=c11 -Wall -Wextra -O2 src/sudoku.c -o /tmp/sudoku_solver
/tmp/sudoku_solver < input.txt
```

El txt de entrada debe contener 81 numeros entre `0` y `9`, separados por
espacios o saltos de linea. Los `0` representan casillas vacias.

Más recomendado usar los tests automatizados.

## Tests

Los tests estan en `tests/` y sirven para validar que el solver compile y que
la salida sea la que se esperaba.

- `tests/run_tests.sh`: compila `src/sudoku.c`, ejecuta los tests y muestra si pasan o no
- `tests/fixtures/example_input.txt`: sudoku de ejemplo del enunciado.
- `tests/fixtures/example_output.txt`: solucion esperada para el ejemplo.
- `tests/fixtures/invalid_input.txt`: caso invalido con un numero fuera del
  rango [0, 9].
- `tests/fixtures/conflict_input.txt`: caso invalido con numeros repetidos en
  el sudoku inicial.

Para ejecutarlos:

```bash
bash tests/run_tests.sh
```

## Setup WebAssembly

Se usara Emscripten mediante `emsdk`, instalado localmente dentro del proyecto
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

Ese comando genera `wasm/sudoku.js` y `wasm/sudoku.wasm`.

Para limpiar la instalacion local:

```bash
rm -rf tools/emsdk
rm -f wasm/sudoku.js wasm/sudoku.wasm
```

## Fuente del algoritmo

Se usara como base un solver simple en C con backtracking:

- Fuente: https://gist.github.com/ehntoo/2e82675d00be41a5be2f74b9fc54ca86
- Autor: Mitchell Johnson
- Licencia: MIT

El codigo se adaptara para WebAssembly mediante una funcion que reciba un
sudoku 9x9, usando el valor `0` como casilla vacia.
