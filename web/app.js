const grid = document.getElementById("grid");
const numberPad = document.getElementById("numberPad");

let selectedCell = null;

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

function setBoard(board) {
  const cells = document.querySelectorAll(".cell");

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      cells[r * 9 + c].value = board[r][c] || "";
    }
  }
}

document.getElementById("solve").onclick = () => {
  const message = document.getElementById("message");
  message.textContent = "Pendiente integración con backend.";
};

document.getElementById("clear").onclick = () => {
  createGrid();
  selectedCell = null;
};

document.getElementById("example").onclick = () => {
  const example = [
    [5,3,0,0,7,0,0,0,0],
    [6,0,0,1,9,5,0,0,0],
    [0,9,8,0,0,0,0,6,0],
    [8,0,0,0,6,0,0,0,3],
    [4,0,0,8,0,3,0,0,1],
    [7,0,0,0,2,0,0,0,6],
    [0,6,0,0,0,0,2,8,0],
    [0,0,0,4,1,9,0,0,5],
    [0,0,0,0,8,0,0,7,9]
  ];

  setBoard(example);
};

createGrid();
createNumberPad();
