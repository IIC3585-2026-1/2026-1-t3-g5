#include <stdio.h>

#define SIZE 9 // Tamaño del tablero
#define BOX_SIZE 3 // Tamaño de cada subgrilla de 3x3

// Función que revisa si se puede colocar value en una posición (i, j)
static int is_valid_move(int board[SIZE][SIZE], int row, int col, int value)
{   
    // Se calcula donde empieza la subgrilla 3x3 correspondiente
    int box_row = row - row % BOX_SIZE;
    int box_col = col - col % BOX_SIZE;

    // Se revisa la fila y la columna, y el numero ya aparece en la misma fila o columna no se puede colocar
    for (int i = 0; i < SIZE; i++) {
        if (board[row][i] == value || board[i][col] == value) {
            return 0;
        }
    }

    // Se sobrevive a lo anterior, se revisa la subgrilla de 3x3. Si el número ya aparece dentro del
    // Bloque 3x3 también es invalido
    for (int r = 0; r < BOX_SIZE; r++) {
        for (int c = 0; c < BOX_SIZE; c++) {
            if (board[box_row + r][box_col + c] == value) {
                return 0;
            }
        }
    }

    // Sobrevivimos a todo lo anterior, movimiento válido
    return 1;
}

// Función que busca la primera casilla vacía del tablero
static int find_empty_cell(int board[SIZE][SIZE], int *row, int *col)
{   
    // Cuando se encuentra un 0, se guarda la posición en las variabes row y column y se detiene la revisión
    for (int r = 0; r < SIZE; r++) {
        for (int c = 0; c < SIZE; c++) {
            if (board[r][c] == 0) {
                *row = r;
                *col = c;
                return 1;
            }
        }
    }

    return 0;
}

// Función principal del algoritmo
int solve_sudoku(int board[SIZE][SIZE])
{
    int row = 0;
    int col = 0;

    // Primero se busca una casilla vacía, si no hay casillas vacías, el Sudoku está resuelto.
    if (!find_empty_cell(board, &row, &col)) {
        return 1;
    }

    // No caímos en lo anterior, hay que intentar solucionar el sudoku, probamos valores del 1 al 9
    for (int value = 1; value <= SIZE; value++) {
        // Si colocar ese numero es válido en la casilla lo colocamos.
        // Luego llamamos recursivamente a la función principal para solucionar el sudoku, usando backtracking
        if (is_valid_move(board, row, col, value)) {
            board[row][col] = value;

            if (solve_sudoku(board)) {
                return 1;
            }

            // Si no funciona la resolución se hace backtracking de este intento y se vuelve a colocar en 0
            board[row][col] = 0;
        }
    }

    return 0;
}

// Función que revisa si el Sudoku de entrada viene incorrecto, por ejemplo 5 5 0 0... lo cual la es inválido desde la base
static int has_initial_conflict(int board[SIZE][SIZE])
{
    // Se revisan todas las filas y todas las columnas
    for (int row = 0; row < SIZE; row++) {
        for (int col = 0; col < SIZE; col++) {
            // Se recupera el valor de esa posición
            int value = board[row][col];

            // Si el valor es 0, se ignora
            if (value == 0) {
                continue;
            }

            // Para validar el numero, temporalmente se borra el valor
            board[row][col] = 0;

            // Si el valor no es válido, significa que había otro numero igual en la fila. Si hay conflicto se retorna 1 y se restaura el valor original
            if (!is_valid_move(board, row, col, value)) {
                board[row][col] = value;
                return 1;
            }

            // No hay conflicto, solamente se restaura el valor original.
            board[row][col] = value;
        }
    }

    return 0;
}

// Función que lee el sudoku desde la entrada anterior
static int read_board(int board[SIZE][SIZE])
{   
    // Se revisan todas las posiciones (i, j)
    for (int row = 0; row < SIZE; row++) {
        for (int col = 0; col < SIZE; col++) {
            // Se esperan 81 números, si falta algún numero se retorna 0
            if (scanf("%d", &board[row][col]) != 1) {
                return 0;
            }

            // Además, si el valor no está en el rango [0, 9] también se retorna 0
            if (board[row][col] < 0 || board[row][col] > 9) {
                return 0;
            }
        }
    }

    return 1;
}

// Función que simplemente hace print de un separador para el sudoku
static void print_separator(void)
{
    printf("+-------+-------+-------+\n");
}

// Función que imprime un board del sudoku
static void print_board(int board[SIZE][SIZE])
{
    // Primero se llama a la función que imprime el board
    print_separator();

    // Se recorren las filas y se printea |
    for (int row = 0; row < SIZE; row++) {
        printf("|");
        // Se recorren las columnas y se imprime el valor de ese (i, j)
        for (int col = 0; col < SIZE; col++) {
            printf(" %d", board[row][col]);

            // Si ya estamos en el límite de las columnas, se imprime |
            if ((col + 1) % BOX_SIZE == 0) {
                printf(" |");
            }
        }
        printf("\n");

        if ((row + 1) % BOX_SIZE == 0) {
            print_separator();
        }
    }
}

// Función main que coordina todo el programa.
int main(void)
{   
    // Board
    int board[SIZE][SIZE];

    // Verificaciones de integridad del sudoku

    if (!read_board(board)) {
        fprintf(stderr, "Error: se esperaban 81 numeros entre 0 y 9.\n");
        return 1;
    }

    if (has_initial_conflict(board)) {
        fprintf(stderr, "Error: el sudoku inicial tiene numeros repetidos.\n");
        return 1;
    }

    if (!solve_sudoku(board)) {
        fprintf(stderr, "Error: el sudoku no tiene solucion.\n");
        return 1;
    }

    // Se printea el board
    print_board(board);
    return 0;
}
