function hexToBytes(text) {
  let includAlphabet = "0123456789abcdef";
  let result = new Uint8Array(text.length / 2);

  for (let i = 0; i < text.length / 2; i++) {
      let letter1 = text[i * 2];
      let letter2 = text[i * 2 + 1];
      if (includAlphabet.includes(letter1) && includAlphabet.includes(letter2)) {
          let num1 = includAlphabet.indexOf(letter1);
          let num2 = includAlphabet.indexOf(letter2);
          result[i] = (num1 << 4) | num2;
      }
  }

  return result;
}

function generateBinaryKey() {
  let key = '';
  for (let i = 0; i < 16; i++) {
      key += Math.random() < 0.5 ? '0' : '1';
  }
  return key;
}

let binaryKey = generateBinaryKey();
console.log(binaryKey);

function bytesToHex(bytes) {
  let result = "";
  let validAlphabet = "0123456789abcdef";

  for (let i = 0; i < bytes.length; i++) {
      let num1 = (bytes[i] & 0xf0) >> 4;
      let num2 = bytes[i] & 0x0f;
      let letter1 = validAlphabet[num1];
      let letter2 = validAlphabet[num2];
      result += letter1.toString() + letter2.toString();
  }

  return result;
}

const A51 = {
  R1MASK: 0x07FFFF,
  R2MASK: 0x3FFFFF,
  R3MASK: 0x7FFFFF,

  R1MID: 0x000100,
  R2MID: 0x000400,
  R3MID: 0x000400,

  R1TAPS: 0x072000,
  R2TAPS: 0x300000,
  R3TAPS: 0x700080,

  R1OUT: 0x040000,
  R2OUT: 0x200000,
  R3OUT: 0x400000,

  R1: 0,
  R2: 0,
  R3: 0
}

function A51parity(x) {
  x ^= x >> 16;
  x ^= x >> 8;
  x ^= x >> 4;
  x ^= x >> 2;
  x ^= x >> 1;
  return x & 1;
}

function A51clockone(reg, mask, taps) {
  let t = reg & taps;
  reg = (reg << 1) & mask;
  reg |= A51parity(t);
  return reg;
}

function A51majority() {
  let sum = A51parity(A51.R1 & A51.R1MID) + A51parity(A51.R2 & A51.R2MID) + A51parity(A51.R3 & A51.R3MID);
  return sum >= 2 ? 1 : 0;
}

function A51clock() {
  let maj = A51majority();
  if (((A51.R1 & A51.R1MID) != 0) == maj)
      A51.R1 = A51clockone(A51.R1, A51.R1MASK, A51.R1TAPS);
  if (((A51.R2 & A51.R2MID) != 0) == maj)
      A51.R2 = A51clockone(A51.R2, A51.R2MASK, A51.R2TAPS);
  if (((A51.R3 & A51.R3MID) != 0) == maj)
      A51.R3 = A51clockone(A51.R3, A51.R3MASK, A51.R3TAPS);
}

function A51clockallthree() {
  A51.R1 = A51clockone(A51.R1, A51.R1MASK, A51.R1TAPS);
  A51.R2 = A51clockone(A51.R2, A51.R2MASK, A51.R2TAPS);
  A51.R3 = A51clockone(A51.R3, A51.R3MASK, A51.R3TAPS);

}

function A51getBit() {
  return A51parity(A51.R1 & A51.R1OUT) ^ A51parity(A51.R2 & A51.R2OUT) ^ A51parity(A51.R3 & A51.R3OUT);
}

function A51keySetup(key, frame) {
  A51.R1 = A51.R2 = A51.R3 = 0;
  for (let i = 0; i < 64; i++) {
      A51clockallthree();
      let keyBit = (key[(i / 8) | 0] >> (i & 7)) & 1;
      A51.R1 ^= keyBit; A51.R2 ^= keyBit; A51.R3 ^= keyBit;
  }

  for (let i = 0; i < 22; i++) {
      A51clockallthree();
      let frameBit = (frame >> i) & 1;
      A51.R1 ^= frameBit; A51.R2 ^= frameBit; A51.R3 ^= frameBit;
  }

  for (let i = 0; i < 100; i++) {
      A51clock();
  }
}

function A51run(AtoBkeystream, BtoAkeystream) {
  for (let i = 0; i <= Math.floor(113 / 8); i++)
      AtoBkeystream[i] = BtoAkeystream[i] = 0;

  for (let i = 0; i < 114; i++) {
      A51clock();
      AtoBkeystream[Math.floor(i / 8)] |= A51getBit() << (7 - (i & 7));
  }

  for (let i = 0; i < 114; i++) {
      A51clock();
      BtoAkeystream[Math.floor(i / 8)] |= A51getBit() << (7 - (i & 7));
  }
}

function A51get_bits(number, ander, size) {
  let arr = []
  while (size > 0) {
      r = number & ander
      arr.push(r != 0 ? 1 : 0);
      ander >>= 1;
      size--;
  }
  return arr;
}

function A51split_gamma(gammas) {
  let spliters = [8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 2];
  let res = []
  let val = 0;
  let len = 0;
  for (let gamma of gammas) {
      for (let [item, size] of gamma.map((it, i) => [it, spliters[i]])) {
          for (let bit of A51get_bits(item, 0xf0, size)) {
              if (len == 8) {
                  res.push(val);
                  val = 0;
                  len = 0;
              }
              val = (val << 1) | bit;
              len++;
          }
      }
  }
  return res;
}


function A51get_gamma(key, text_length_bits) {
  let frame = 0x21;
  let result = [];
  let count = (text_length_bits / 114) | 0 + text_length_bits % 114 != 0 ? 1 : 0;
  let AtoB = new Array(15), BtoA = new Array(15);
  for (let i = 0; i < count; i++) {
      A51keySetup(key, frame);
      A51run(AtoB, BtoA);
      result.push([...AtoB]);
  }
  return result;
}

function A51encryption(phrase, key) {
  let gammas = A51get_gamma(key, phrase.length * 8);
  let gamma = A51split_gamma(gammas)
  let result = [];
  for (let i = 0; i < phrase.length; i++) {
      result.push(phrase[i] ^ gamma[i])
  }
  return result;
}

function fillA51Encryption() {
  let text = document.querySelector('textarea[name="enter-text"]').value;
  let key = document.querySelector("#key").value;
  let newText = new TextEncoder().encode(text);

  if (key.length != 16) {
    newText = "Неправильная длина ключа";
  } else {
    newText = bytesToHex(A51encryption(newText, hexToBytes(key)));
  }

  document.querySelector('.converted-text').textContent = newText;
}

function fillA51Decryption() {
  let text = document.querySelector('textarea[name="enter-text"]').value;
  let key = document.querySelector("#key").value;
  let newText = hexToBytes(text);

  if (key.length != 16) {
    newText = "Неправильная длина ключа";
  } else {
    newText = A51encryption(newText, hexToBytes(key));
    newText = hexToBytes(bytesToHex(newText));
    newText = new TextDecoder().decode(newText);
  }

  document.querySelector('.converted-text').textContent = newText;
}

document.addEventListener("DOMContentLoaded", function () {
  const encryptButton = document.querySelector('.encrypt-button');
  const decryptButton = document.querySelector('.decrypt-button');

  // Обработчик события для кнопки "Зашифровать"
  encryptButton.addEventListener('click', function (event) {
    event.preventDefault();
    fillA51Encryption();
  });

  decryptButton.addEventListener('click', function (event) {
    event.preventDefault();
    fillA51Decryption();
  });
});