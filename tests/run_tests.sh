#!/usr/bin/env bash
set -u #Error si se usa una variable no definida

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)" #Se calcula la raiz del proyecto

#Rutas temporales. BIN es el ejecutable compilado, OUT guarda la salida normal del programa
#ERR guarda la salida de error
BIN="/tmp/sudoku_solver_tests"
OUT="/tmp/sudoku_solver_stdout.txt"
ERR="/tmp/sudoku_solver_stderr.txt"

failures=0 # Variable de cuantos tests fallaron

run_ok_test() { #Funcion que ejecuta un test donde se espera que el programa termine correctamente
    #Argumentos que se esperan
    local name="$1"
    local input="$2"
    local expected="$3"

    #Se ejecuta el solver con el input indicado, guardando stdout y stderr por separado
    if "$BIN" < "$input" > "$OUT" 2> "$ERR"; then
        #Si el programa funciona, se compara la salida obtenida con la esperada
        if diff -u "$expected" "$OUT"; then
            echo "PASS: $name"
        else
            #Si la salida no es igual, se marca el test como fallido
            echo "FAIL: $name - salida distinta"
            failures=$((failures + 1))
        fi
    else
        #Si el programa falla en un caso valido, se muestra el error y se cuenta como fallo
        echo "FAIL: $name - el programa termino con error"
        cat "$ERR"
        failures=$((failures + 1))
    fi
}

run_file_input_test() { #Funcion que ejecuta un test usando la ruta de un archivo como argumento
    local name="$1"
    local input="$2"
    local expected="$3"

    if "$BIN" "$input" > "$OUT" 2> "$ERR"; then
        if diff -u "$expected" "$OUT"; then
            echo "PASS: $name"
        else
            echo "FAIL: $name - salida distinta"
            failures=$((failures + 1))
        fi
    else
        echo "FAIL: $name - el programa termino con error"
        cat "$ERR"
        failures=$((failures + 1))
    fi
}

run_missing_file_test() { #Funcion que ejecuta un test donde se espera que falle al abrir el archivo
    local name="$1"
    local input="$2"
    local expected_message="$3"

    if "$BIN" "$input" > "$OUT" 2> "$ERR"; then
        echo "FAIL: $name - se esperaba error"
        failures=$((failures + 1))
        return
    fi

    if grep -Fq "$expected_message" "$OUT"; then
        echo "PASS: $name"
    else
        echo "FAIL: $name - mensaje distinto"
        cat "$OUT"
        failures=$((failures + 1))
    fi
}

#Se compila el solver antes de correr los tests
if ! gcc -std=c11 -Wall -Wextra -O2 "$ROOT_DIR/src/sudoku.c" -o "$BIN"; then
    echo "FAIL: no se pudo compilar src/sudoku.c"
    exit 1
fi

#Test con el sudoku del enunciado, donde se espera una solucion correcta
run_ok_test \
    "resuelve sudoku del enunciado" \
    "$ROOT_DIR/tests/fixtures/example_input.txt" \
    "$ROOT_DIR/tests/fixtures/example_output.txt"

#Test con el mismo sudoku, pero usando el archivo como argumento, tal como soporta la fuente original
run_file_input_test \
    "lee sudoku desde archivo" \
    "$ROOT_DIR/tests/fixtures/example_input.txt" \
    "$ROOT_DIR/tests/fixtures/example_output.txt"

#Test con archivo inexistente, para validar el unico manejo de error explicito de la fuente
run_missing_file_test \
    "reporta archivo inexistente" \
    "$ROOT_DIR/tests/fixtures/no_existe.txt" \
    "Couldn't open sudoku file for reading!"

#Si no hubo fallos, todos los tests pasaron
if [ "$failures" -eq 0 ]; then
    echo "Todos los tests pasaron."
    exit 0
fi

#Si hubo fallos, se muestra cuantos fueron y se termina con error
echo "$failures test(s) fallaron."
exit 1
