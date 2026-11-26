const boardElement = document.querySelector("#board");
const statusElement = document.querySelector("#status");
const restartButton = document.querySelector("#restart");
const gameElement = document.querySelector(".game");
const modeButtons = [...document.querySelectorAll(".mode-button")];

let mode = "classic";
let size = 3;
let winLength = 3;
let board = [];
let cells = [];
let currentPlayer = "X";
let gameOver = false;

function createBoard() {
  boardElement.innerHTML = "";
  board = Array(size * size).fill("");
  cells = [];

  for (let index = 0; index < board.length; index += 1) {
    const cell = document.createElement("button");
    cell.className = "cell";
    cell.type = "button";
    cell.dataset.index = String(index);
    cell.setAttribute("role", "gridcell");
    cell.setAttribute("aria-label", `Клетка ${index + 1}`);
    boardElement.appendChild(cell);
    cells.push(cell);
  }
}

function getWinner() {
  const directions = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];

  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      const player = board[row * size + column];
      if (!player) continue;

      for (const [rowStep, columnStep] of directions) {
        const line = [];

        for (let offset = 0; offset < winLength; offset += 1) {
          const nextRow = row + rowStep * offset;
          const nextColumn = column + columnStep * offset;

          if (
            nextRow < 0 ||
            nextRow >= size ||
            nextColumn < 0 ||
            nextColumn >= size
          ) {
            break;
          }

          line.push(nextRow * size + nextColumn);
        }

        if (
          line.length === winLength &&
          line.every((index) => board[index] === player)
        ) {
          return { player, line };
        }
      }
    }
  }
  return null;
}

function makeMove(index) {
  if (gameOver || board[index]) return;

  board[index] = currentPlayer;
  const cell = cells[index];
  cell.textContent = currentPlayer;
  cell.classList.add(currentPlayer.toLowerCase());

  const winner = getWinner();
  if (winner) {
    gameOver = true;
    statusElement.textContent =
      winner.player === "X" ? "Крестики победили!" : "Нолики победили!";
    winner.line.forEach((cellIndex) => cells[cellIndex].classList.add("win"));
    return;
  }

  if (board.every(Boolean)) {
    gameOver = true;
    statusElement.textContent = "Ничья!";
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusElement.textContent =
    currentPlayer === "X" ? "Ходит крестик" : "Ходит нолик";
}

function restartGame() {
  currentPlayer = "X";
  gameOver = false;
  statusElement.textContent = "Ходит крестик";
  createBoard();
}

function setMode(nextMode) {
  mode = nextMode;
  const infernal = mode === "infernal";
  size = infernal ? 5 : 3;
  winLength = infernal ? 4 : 3;

  gameElement.classList.toggle("infernal-mode", infernal);
  boardElement.classList.toggle("infernal", infernal);
  boardElement.setAttribute(
    "aria-label",
    infernal ? "Игровое поле 5 на 5" : "Классическое игровое поле",
  );

  modeButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });

  restartGame();
}

boardElement.addEventListener("click", (event) => {
  const cell = event.target.closest(".cell");
  if (!cell) return;
  makeMove(Number(cell.dataset.index));
});

restartButton.addEventListener("click", restartGame);

modeButtons.forEach((button) => {
  button.addEventListener("click", () => setMode(button.dataset.mode));
});

setMode("classic");
