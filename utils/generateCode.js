// utils/generateCode.js
const { customAlphabet } = require('nanoid');

// Alphanumeric short code (8 chars by default)
const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const CODE_LENGTH = 8;
const nanoid = customAlphabet(alphabet, CODE_LENGTH);

function generateCode() {
  return nanoid();
}

module.exports = { generateCode };
