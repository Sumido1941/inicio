const boardEl = document.getElementById('board');
const cells = Array.from(document.querySelectorAll('.cell'));
const statusEl = document.getElementById('status');
const playerEl = document.getElementById('player');
const restartBtn = document.getElementById('restart');
const modeSelect = document.getElementById('mode');

let board = Array(9).fill(null);
let current = 'X';
let running = true;

const aiPlayer = 'O';
const humanPlayer = 'X';

const wins = [
  [0,1,2], [3,4,5], [6,7,8],
  [0,3,6], [1,4,7], [2,5,8],
  [0,4,8], [2,4,6]
];

function updateStatus() {
  if (!running) return;
  playerEl.textContent = current;
  statusEl.textContent = `Vez de ${current}`;
}

function checkWin() {
  for (const combo of wins) {
    const [a,b,c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return combo; // winning combo
    }
  }
  return null;
}

function handleCellClick(e) {
  const index = Number(e.target.dataset.index);
  if (!running || board[index]) return;

  // If AI mode and it's AI's turn, ignore clicks
  if (isAiMode() && current === aiPlayer) return;

  makeMove(index, current);

  const winningCombo = checkWin();
  if (winningCombo) {
    endGame(`${current} venceu!`, winningCombo);
    return;
  }

  if (board.every(v => v !== null)) {
    endGame('Empate!');
    return;
  }

  current = swap(current);
  updateStatus();

  if (isAiMode() && running && current === aiPlayer) {
    // small delay to simulate thinking
    setTimeout(() => aiMove(), 300);
  }
}

function makeMove(index, player) {
  board[index] = player;
  const cell = cells[index];
  cell.textContent = player;
  cell.disabled = true;
}

function endGame(message, winningCombo) {
  running = false;
  statusEl.textContent = message;
  if (winningCombo) highlightWin(winningCombo);
}

function highlightWin(combo) {
  combo.forEach(i => {
    const cell = cells[i];
    cell.style.background = '#ffeb3b';
  });
}

function resetGame() {
  board = Array(9).fill(null);
  current = 'X';
  running = true;
  cells.forEach(c => {
    c.textContent = '';
    c.disabled = false;
    c.style.background = '';
  });
  updateStatus();

  // If AI mode and AI starts (not implemented choice), you could start here.
  if (isAiMode() && current === aiPlayer) {
    setTimeout(() => aiMove(), 300);
  }
}

function swap(player) {
  return player === 'X' ? 'O' : 'X';
}

function isAiMode() {
  return modeSelect && modeSelect.value === 'pvc';
}

// AI logic (Minimax)
function aiMove() {
  const best = getBestMove(board.slice());
  if (best !== undefined && running) {
    makeMove(best, aiPlayer);

    const winningCombo = checkWin();
    if (winningCombo) {
      endGame(`${aiPlayer} venceu!`, winningCombo);
      return;
    }

    if (board.every(v => v !== null)) {
      endGame('Empate!');
      return;
    }

    current = swap(current);
    updateStatus();
  }
}

function getBestMove(newBoard) {
  // returns index of best move for aiPlayer
  const avail = availableMoves(newBoard);
  if (avail.length === 0) return undefined;

  // If first move, pick center if available
  if (avail.length === 9 && newBoard.every(v => v === null)) {
    return 4; // center
  }

  const best = minimax(newBoard, aiPlayer);
  return best.index;
}

function availableMoves(bd) {
  const moves = [];
  bd.forEach((v, i) => { if (!v) moves.push(i); });
  return moves;
}

function minimax(bd, player) {
  const winningCombo = checkWinBoard(bd);
  if (winningCombo && winningCombo.winner) {
    if (winningCombo.winner === aiPlayer) return {score: 10};
    if (winningCombo.winner === humanPlayer) return {score: -10};
  }

  if (availableMoves(bd).length === 0) return {score: 0};

  const moves = [];

  for (const i of availableMoves(bd)) {
    const move = {};
    move.index = i;
    bd[i] = player;

    const result = minimax(bd, swap(player));
    move.score = result.score;

    bd[i] = null;
    moves.push(move);
  }

  let bestMove;
  if (player === aiPlayer) {
    // maximize
    let bestScore = -Infinity;
    for (const m of moves) {
      if (m.score > bestScore) {
        bestScore = m.score;
        bestMove = m;
      }
    }
  } else {
    // minimize
    let bestScore = Infinity;
    for (const m of moves) {
      if (m.score < bestScore) {
        bestScore = m.score;
        bestMove = m;
      }
    }
  }

  return bestMove;
}

function checkWinBoard(bd) {
  for (const combo of wins) {
    const [a,b,c] = combo;
    if (bd[a] && bd[a] === bd[b] && bd[a] === bd[c]) {
      return { winner: bd[a], combo };
    }
  }
  return null;
}

// Event wiring
cells.forEach(cell => cell.addEventListener('click', handleCellClick));
restartBtn.addEventListener('click', resetGame);
if (modeSelect) modeSelect.addEventListener('change', resetGame);

// initialize
updateStatus();
