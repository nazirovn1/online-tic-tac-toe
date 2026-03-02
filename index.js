const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const PORT = process.env.PORT || 3000;
const MAX_PLAYERS_PER_ROOM = parseInt(process.env.MAX_PLAYERS_PER_ROOM, 10) || 2;

// In-memory store for rooms. In a real app, you'd persist this.
const rooms = {}; // roomId -> room state

function generateRoomCode(length = 6) {
  return crypto.randomBytes(length).toString('hex').slice(0, length).toUpperCase();
}

function checkWin(board) {
  const lines = [
    [0,1,2], [3,4,5], [6,7,8], // rows
    [0,3,6], [1,4,7], [2,5,8], // cols
    [0,4,8], [2,4,6]           // diagonals
  ];
  for (let [a,b,c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return null;
}

function checkDraw(board) {
  return board.every(cell => cell !== null);
}

io.on('connection', socket => {
  let currentRoom = null;
  let playerMark = null;

  socket.on('createRoom', callback => {
    const roomId = generateRoomCode();
    rooms[roomId] = {
      players: [],        // array of socket.id
      board: Array(9).fill(null),
      turnIndex: 0,        // which player in players[] has the turn
      status: 'waiting',   // 'waiting' | 'playing' | 'finished'
      chat: []             // simple array of messages
    };
    socket.join(roomId);
    rooms[roomId].players.push(socket.id);
    playerMark = 'X';
    currentRoom = roomId;
    console.log(`room ${roomId} created by ${socket.id}`);
    callback({ roomId, mark: playerMark });
  });

  socket.on('joinRoom', (roomId, callback) => {
    const room = rooms[roomId];
    if (!room) {
      return callback({ error: 'Room not found' });
    }
    if (room.players.length >= MAX_PLAYERS_PER_ROOM) {
      return callback({ error: 'Room full' });
    }
    socket.join(roomId);
    room.players.push(socket.id);
    playerMark = 'O';
    currentRoom = roomId;
    room.status = 'playing';
    io.to(roomId).emit('startGame', { board: room.board, turn: room.turnIndex });
    callback({ mark: playerMark });
  });

  socket.on('makeMove', (index, callback) => {
    const room = rooms[currentRoom];
    if (!room || room.status !== 'playing') {
      return callback({ error: 'Invalid room or state' });
    }
    const playerIndex = room.players.indexOf(socket.id);
    if (playerIndex !== room.turnIndex) {
      return callback({ error: 'Not your turn' });
    }
    if (typeof index !== 'number' || index < 0 || index > 8 || room.board[index]) {
      return callback({ error: 'Invalid move' });
    }
    room.board[index] = playerMark;
    // check win/draw
    const winner = checkWin(room.board);
    if (winner) {
      room.status = 'finished';
      io.to(currentRoom).emit('gameOver', { winner, board: room.board });
    } else if (checkDraw(room.board)) {
      room.status = 'finished';
      io.to(currentRoom).emit('gameOver', { winner: null, board: room.board });
    } else {
      room.turnIndex = 1 - room.turnIndex;
      io.to(currentRoom).emit('update', { board: room.board, turn: room.turnIndex });
    }
    callback({ success: true });
  });

  socket.on('chatMessage', message => {
    if (!currentRoom) return;
    const room = rooms[currentRoom];
    const msg = { from: socket.id, text: message };
    room.chat.push(msg);
    io.to(currentRoom).emit('chat', msg);
  });

  socket.on('disconnect', () => {
    if (!currentRoom) return;
    const room = rooms[currentRoom];
    if (!room) return;
    // remove player
    room.players = room.players.filter(id => id !== socket.id);
    if (room.players.length === 0) {
      // clean up empty room
      delete rooms[currentRoom];
      console.log(`room ${currentRoom} deleted (empty)`);
    } else {
      room.status = 'waiting';
      io.to(currentRoom).emit('playerLeft');
    }
  });
});

app.use(express.static('public'));

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// expose helper functions for testing
module.exports = {
  checkWin,
  checkDraw,
};
