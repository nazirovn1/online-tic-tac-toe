const assert = require('assert');
const { checkWin, checkDraw } = require('../index.js');

// simple tests for board evaluation

// horizontal
let board = ['X','X','X', null,null,null, null,null,null];
assert.strictEqual(checkWin(board), 'X');

// vertical
board = ['O',null,null, 'O',null,null, 'O',null,null];
assert.strictEqual(checkWin(board), 'O');

// diagonal
board = ['X',null,null, null,'X',null, null,null,'X'];
assert.strictEqual(checkWin(board), 'X');

// draw
board = ['X','O','X','X','O','O','O','X','O'];
assert.strictEqual(checkWin(board), null);
assert.strictEqual(checkDraw(board), true);

console.log('All tests passed');
