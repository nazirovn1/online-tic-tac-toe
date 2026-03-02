const socket = io();
let myMark = null;
let currentRoom = null;
let myTurn = false;

const lobbyEl = document.getElementById('lobby');
const gameEl = document.getElementById('game');
const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const errorEl = document.getElementById('error');
const chatLogEl = document.getElementById('chat-log');
const chatInputEl = document.getElementById('chat-input');
const rematchBtn = document.getElementById('btn-rematch');

function showError(msg) {
  errorEl.textContent = msg;
  errorEl.classList.remove('hidden');
  setTimeout(() => errorEl.classList.add('hidden'), 3000);
}

function renderBoard(board) {
  boardEl.innerHTML = '';
  board.forEach((cell, i) => {
    const div = document.createElement('div');
    div.classList.add('cell');
    div.textContent = cell || '';
    div.addEventListener('click', () => {
      if (myTurn && !cell) {
        socket.emit('makeMove', i, response => {
          if (response.error) showError(response.error);
        });
      }
    });
    boardEl.appendChild(div);
  });
}

function updateStatus(text) {
  statusEl.textContent = text;
}

function appendChat(msg) {
  const div = document.createElement('div');
  div.textContent = msg;
  chatLogEl.appendChild(div);
  chatLogEl.scrollTop = chatLogEl.scrollHeight;
}

// lobby
document.getElementById('btn-create').addEventListener('click', () => {
  socket.emit('createRoom', res => {
    if (res.error) return showError(res.error);
    myMark = res.mark;
    currentRoom = res.roomId;
    lobbyEl.classList.add('hidden');
    gameEl.classList.remove('hidden');
    updateStatus(`Waiting for opponent... (room ${currentRoom})`);
  });
});

document.getElementById('btn-join').addEventListener('click', () => {
  const roomId = document.getElementById('input-room').value.trim();
  if (!roomId) return;
  socket.emit('joinRoom', roomId, res => {
    if (res.error) return showError(res.error);
    myMark = res.mark;
    currentRoom = roomId;
    lobbyEl.classList.add('hidden');
    gameEl.classList.remove('hidden');
    updateStatus('Game starting...');
  });
});

// socket listeners
socket.on('startGame', ({ board, turn }) => {
  renderBoard(board);
  myTurn = (turn === (myMark === 'X' ? 0 : 1));
  updateStatus(myTurn ? "Your turn" : "Opponent's turn");
});

socket.on('update', ({ board, turn }) => {
  renderBoard(board);
  myTurn = (turn === (myMark === 'X' ? 0 : 1));
  updateStatus(myTurn ? "Your turn" : "Opponent's turn");
});

socket.on('gameOver', ({ winner, board }) => {
  renderBoard(board);
  if (winner) {
    if (winner === myMark) updateStatus('You win!');
    else updateStatus('You lose.');
  } else {
    updateStatus('Draw.');
  }
  rematchBtn.classList.remove('hidden');
});

socket.on('playerLeft', () => {
  updateStatus('Opponent left.');
});

socket.on('chat', msg => {
  appendChat(`${msg.from.slice(0,4)}: ${msg.text}`);
});

chatInputEl.addEventListener('keypress', e => {
  if (e.key === 'Enter' && chatInputEl.value.trim()) {
    socket.emit('chatMessage', chatInputEl.value);
    chatInputEl.value = '';
  }
});

rematchBtn.addEventListener('click', () => {
  // simple refresh for now
  window.location.reload();
});
