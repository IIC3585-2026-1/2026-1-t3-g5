// Referencias a elementos HTML que se usarán
const grid = document.getElementById("grid");
const numberPad = document.getElementById("numberPad");
const message = document.getElementById("message");
const solveButton = document.getElementById("solve");

// Variable que guarda cual celda está seleccionada para que el teclado pueda saber donde escribir
let selectedCell = null;

// Lista de sudokus de ejemplo. El botón de ejemplo elige uno al azar para mostrar distintos casos.
const examples = [
  [
    [5,3,0,0,7,0,0,0,0],
    [6,0,0,1,9,5,0,0,0],
    [0,9,8,0,0,0,0,6,0],
    [8,0,0,0,6,0,0,0,3],
    [4,0,0,8,0,3,0,0,1],
    [7,0,0,0,2,0,0,0,6],
    [0,6,0,0,0,0,2,8,0],
    [0,0,0,4,1,9,0,0,5],
    [0,0,0,0,8,0,0,7,9]
  ],
  [
    [3,0,1,7,0,4,0,0,0],
    [6,4,0,0,9,0,0,0,7],
    [0,0,0,0,0,0,0,0,0],
    [0,0,0,0,4,5,9,0,0],
    [0,0,5,1,8,7,4,0,0],
    [0,0,4,9,6,0,0,0,0],
    [0,0,0,0,0,0,0,0,0],
    [2,0,0,0,7,0,0,1,9],
    [0,0,0,6,0,9,5,8,2]
  ],
  [
    [0,0,0,2,6,0,7,0,1],
    [6,8,0,0,7,0,0,9,0],
    [1,9,0,0,0,4,5,0,0],
    [8,2,0,1,0,0,0,4,0],
    [0,0,4,6,0,2,9,0,0],
    [0,5,0,0,0,3,0,2,8],
    [0,0,9,3,0,0,0,7,4],
    [0,4,0,0,5,0,0,3,6],
    [7,0,3,0,1,8,0,0,0]
  ]
];

// Actualiza la interfaz según si WebAssembly está listo o no
function updateWasmStatus() {
  if (window.sudokuRuntimeReady) { // Si WASM cargó, habilita el botón de resolver
    message.textContent = "WebAssembly listo.";
    solveButton.disabled = false;
  } else { // Mientras carga, desactiva el resolver.
    message.textContent = "Cargando WebAssembly...";
    solveButton.disabled = true;
  }
}

// Función que crea las 81 celdas del sudoku. Cada celda es un input que acepta solo un dígito y marca bordes más gruesos
// en las separaciones 3x3.
function createGrid() {
  grid.innerHTML = "";

  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const input = document.createElement("input");

      input.type = "text";
      input.maxLength = 1;
      input.classList.add("cell");

      if (col === 2 || col === 5) input.classList.add("border-right");
      if (row === 2 || row === 5) input.classList.add("border-bottom");

      input.addEventListener("focus", () => {
        document
          .querySelectorAll(".cell")
          .forEach(c => c.classList.remove("active"));

        input.classList.add("active");
        selectedCell = input;
      });

      input.addEventListener("input", () => {
        let val = input.value.replace(/[^1-9]/g, "");
        input.value = val;
      });

      grid.appendChild(input);
    }
  }
}

// Función que crea botones del 1 al 9. Si hay una celda seleccionada, el botón pone o borra ese número.
function createNumberPad() {
  numberPad.innerHTML = "";

  for (let i = 1; i <= 9; i++) {
    const btn = document.createElement("button");
    btn.textContent = i;
    btn.className = "number-btn";

    btn.onclick = () => {
      if (!selectedCell) return;

      if (selectedCell.value == i) {
        selectedCell.value = "";
      } else {
        selectedCell.value = i;
      }
    };

    numberPad.appendChild(btn);
  }
}

// Función que lee la grilla HTML y devuelve una matriz 9x9. La celdas vacías se transforman en 0, formato esperado para el solver en C
function getBoard() {
  const cells = document.querySelectorAll(".cell");
  const board = [];

  for (let r = 0; r < 9; r++) {
    const row = [];
    for (let c = 0; c < 9; c++) {
      const value = cells[r * 9 + c].value;
      row.push(value ? Number(value) : 0);
    }
    board.push(row);
  }

  return board;
}

// Función que hace lo contrario a la anterior, recibe una matriz 9x9 y la pinta en la grilla
function setBoard(board) {
  const cells = document.querySelectorAll(".cell");

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      cells[r * 9 + c].value = board[r][c] || "";
    }
  }
}

// Función que convierte la matriz a texto, formato en el cual es leído con fscanf en C
function boardToInput(board) {
  return board.map(row => row.join(" ")).join("\n") + "\n";
}

// Lee la salida impresa por el programa C y extrae solamente el tablero resuelto
function parseSolvedBoard(output) {
  // Busca donde empieza la solución. El solver imprime cosas inútiles antes, que son ignoradas hasta Sudoku Solved!
  const lines = output.split("\n");
  const start = lines.indexOf("Sudoku Solved!");

  if (start === -1) return null;
  
  const solved = [];

  for (const line of lines.slice(start + 1)) {
    const numbers = line.match(/\d/g); // Se toman los dígitos de cada línea.

    // Si una línea llegase  a tener 9 numeros, la considera una fila del Sudoku resuelto
    if (numbers && numbers.length === 9) {
      solved.push(numbers.map(Number));
    }

    if (solved.length === 9) break;
  }

  // Devuelve el tablero solo si encontró las 9 filas completas
  return solved.length === 9 ? solved : null;
}

// Se define el evento que sucede cuando se clickea resolver
solveButton.onclick = () => {
  // Evita ejecutar el solver si el WebAssembly todavía está cargando.
  if (!window.sudokuRuntimeReady) {
    message.textContent = "WebAssembly todavia esta cargando.";
    return;
  }

  const inputPath = "/sudoku_input.txt";
  const board = getBoard();

  // Limpia la salida anterior
  window.sudokuOutputLines = [];

  // CRITICA: Crea un archivo dentro del filesystem virtual de Emscripten
  Module.FS.writeFile(inputPath, boardToInput(board));

  // CRITICA: Se ejecuta la función main() del programa C
  Module.callMain([inputPath]);

  // Junta la salida capturada y extrae el tablero resuelto
  const solvedBoard = parseSolvedBoard(window.sudokuOutputLines.join("\n"));

  // Si se resolvío, se avisa y se setea el board correcto, si no, se avisa
  if (solvedBoard) {
    setBoard(solvedBoard);
    message.textContent = "Sudoku resuelto con WebAssembly.";
  } else {
    message.textContent = "No se pudo resolver el Sudoku.";
  }
};

document.getElementById("clear").onclick = () => {
  createGrid();
  selectedCell = null;
};

// Ejemplo al azar para mostrar al clickear Cargar ejemplo
document.getElementById("example").onclick = () => {
  const randomIndex = Math.floor(Math.random() * examples.length);
  const example = examples[randomIndex];

  // Se setea ese board
  setBoard(example);
  message.textContent = `Ejemplo ${randomIndex + 1} cargado.`;
};

// Inicialización de la interfaz
createGrid();
createNumberPad();
updateWasmStatus();
window.addEventListener("sudoku-wasm-ready", updateWasmStatus);
