const gameBoard = document.getElementById('game-board');
const messageDisplay = document.getElementById('message');
const difficultySelect = document.getElementById('difficulty')
const newGameButton = document.getElementById('new-game-button')
const flagsRemainingDisplay = document.getElementById('flags-remaining')
const timeElapsedDisplay = document.getElementById('time-elapsed')

let BOARD_SIZE;
let NUM_MINES;
let board = [];
let gameOver = false;
let flagsRemaining;
let timerInterval;
let timeElapsed;


newGameButton.addEventListener('click',startNewGame);

function startNewGame(){
  const difficulty = difficultySelect.value;
  setDifficulty(difficulty);

  gameOver = false;
  messageDisplay.textContent = ""; //Clears any previous messages
  createBoard();
  placeMines();
  calculateAdjacentMines();
  flagsRemaining = NUM_MINES;
  updateFlagCounter();
  resetTimer();
  renderBoard();
}

function setDifficulty(difficulty) {
  switch (difficulty){
    case "easy":
      BOARD_SIZE = 8;
      NUM_MINES = 10;
      break;
    case "medium":
      BOARD_SIZE = 18;
      NUM_MINES = 40;
      break;
    case "hard":
      BOARD_SIZE = 22;
      NUM_MINES = 99;
      break;
    case "impossible":
      BOARD_SIZE = 100;
      NUM_MINES = 999;
      break;
    default:
      BOARD_SIZE = 8;
      NUM_MINES = 10;
      break;
  }
}



// Function to create the board
function createBoard() {
  board = []; // Reset the board
  for (let row = 0; row < BOARD_SIZE; row++) {
    board[row] = [];
    for (let col = 0; col < BOARD_SIZE; col++) {
      board[row][col] = {
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        adjacentMines: 0,
        row: row,
        col: col
      };
    }
  }
}

// Function to render the board in the HTML
function renderBoard() {
  gameBoard.innerHTML = ''; // Clear existing board
  gameBoard.style.gridTemplateColumns = `repeat(${BOARD_SIZE}, 30px)`;

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const cell = document.createElement('div');
      cell.classList.add('cell');
      cell.dataset.row = row;
      cell.dataset.col = col;

      // Add click event listener
      cell.addEventListener('click', handleCellClick);
      cell.addEventListener('contextmenu', handleRightClick); // Prevent default context menu

      gameBoard.appendChild(cell);
    }
  }
}

function placeMines() {
  let minesPlaced = 0;
  while (minesPlaced < NUM_MINES) {
    const row = Math.floor(Math.random() * BOARD_SIZE);
    const col = Math.floor(Math.random() * BOARD_SIZE);

    if (!board[row][col].isMine) {
      board[row][col].isMine = true;
      minesPlaced++;
    }
  }
}

function calculateAdjacentMines() {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (!board[row][col].isMine) {
        let count = 0;
        for (let i = -1; i <= 1; i++) {
          for (let j = -1; j <= 1; j++) {
            if (i === 0 && j === 0) continue; // Skip the cell itself

            const newRow = row + i;
            const newCol = col + j;

            if (newRow >= 0 && newRow < BOARD_SIZE && newCol >= 0 && newCol < BOARD_SIZE && board[newRow][newCol].isMine) {
              count++;
            }
          }
        }
        board[row][col].adjacentMines = count;
      }
    }
  }
}


function handleCellClick(event) {
  const row = parseInt(event.target.dataset.row);
  const col = parseInt(event.target.dataset.col);

  if (gameOver) return;

  revealCell(row, col);
}

function handleRightClick(event) {
    event.preventDefault(); // Prevent the context menu
    const row = parseInt(event.target.dataset.row);
    const col = parseInt(event.target.dataset.col);

    if (gameOver) return;

    toggleFlag(row, col);
}

function toggleFlag(row, col) {
  const cell = board[row][col];

  if (cell.isRevealed) return;


  if (cell.isFlagged){
    cell.isFlagged = !cell.isFlagged
    flagsRemaining++; //Increases the flag count when unflagging

  } else {
    if (flagsRemaining > 0){
      cell.isFlagged = !cell.isFlagged;
      flagsRemaining--;

    } else {
      console.log("No Flags"); //Sneds message telling user they have no flags left
      return;
    }
  }
  updateFlagCounter();
  renderCell(row,col);
}

function revealCell(row, col) {
  if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) return; // Boundary check

  const cell = board[row][col];

  if (cell.isRevealed || cell.isFlagged) return;

  cell.isRevealed = true;
  renderCell(row, col);

  if (cell.isMine) {
    gameOver = true;
    revealAllMines();
    stopTimer();
    messageDisplay.textContent = "Game Over! You hit a mine.";
    return;
  }

  if (cell.adjacentMines === 0) {
    // Recursively reveal adjacent cells
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        if (i === 0 && j === 0) continue;
        revealCell(row + i, col + j);
      }
    }
  }

  checkWin();
}

function revealAllMines() {
    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            if (board[row][col].isMine) {
                board[row][col].isRevealed = true;
                renderCell(row, col);
            }
        }
    }
}


function checkWin() {
  let unrevealedCount = 0;
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (!board[row][col].isRevealed) {
        unrevealedCount++;
      }
    }
  }

  if (unrevealedCount === NUM_MINES) {
    gameOver = true;
    stopTimer();
    messageDisplay.textContent = "You Win! You found all the mines!";
  }
}


function renderCell(row, col) {
    const cell = board[row][col];
    const cellElement = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);

    if (!cellElement) return; // Cell might not exist yet

    cellElement.classList.remove('revealed', 'mine', 'flagged');
    cellElement.textContent = '';

    if (cell.isRevealed) {
        cellElement.classList.add('revealed');
        if (cell.isMine) {
            cellElement.classList.add('mine');
            cellElement.innerHTML = '<img src="image/bomb.png" alt="Mine">';
        } else if (cell.adjacentMines > 0) {
            cellElement.textContent = cell.adjacentMines;
        }
    } else if (cell.isFlagged) {
        cellElement.classList.add('flagged');
        cellElement.innerHTML = '<img src="image/flag.png" alt="Flag">';
    }
}


function updateFlagCounter() {
  flagsRemainingDisplay.textContent = flagsRemaining;
}

function startTimer() {
  timeElapsed = 0;
  timeElapsedDisplay.textContent = timeElapsed;
  timerInterval = setInterval(() => {
    timeElapsed++;
    timeElapsedDisplay.textContent = timeElapsed;
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

function resetTimer() {
  stopTimer();
  timeElapsed = 0;
  timeElapsedDisplay.textContent = timeElapsed;
  startTimer();
}

startNewGame();












