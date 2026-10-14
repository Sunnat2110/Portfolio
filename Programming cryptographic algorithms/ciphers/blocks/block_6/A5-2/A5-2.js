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

const A52 = {
    R1MASK: 0x07FFFF,
    R2MASK: 0x3FFFFF,
    R3MASK: 0x7FFFFF,
    R4MASK: 0x01FFFF,

    R4TAP1: 0x000400,
    R4TAP2: 0x000008,
    R4TAP3: 0x000080,

    R1TAPS: 0x072000,
    R2TAPS: 0x300000,
    R3TAPS: 0x700080,
    R4TAPS: 0x010800,
    R1: 0,
    R2: 0,
    R3: 0,
    R4: 0
}

function A52parity(x) {
    x ^= x >> 16;
    x ^= x >> 8;
    x ^= x >> 4;
    x ^= x >> 2;
    x ^= x >> 1;
    return x & 1;
}

function A52clockone(reg, mask, taps, loadedBit) {
    let t = reg & taps;
    reg = (reg << 1) & mask;
    reg |= A52parity(t);
    reg |= loadedBit;
    return reg;
}

function A52majority(w1, w2, w3) {
    let sum = (w1 != 0) + (w2 != 0) + (w3 != 0);
    return sum >= 2 ? 1 : 0;
}
function A52clock(allP, loaded) {
    let maj = A52majority(A52.R4 & A52.R4TAP1, A52.R4 & A52.R4TAP2, A52.R4 & A52.R4TAP3);
    if (allP || (((A52.R4 & A52.R4TAP1) != 0) == maj))
        A52.R1 = A52clockone(A52.R1, A52.R1MASK, A52.R1TAPS, loaded << 15);
    if (allP || (((A52.R4 & A52.R4TAP2) != 0) == maj))
        A52.R2 = A52clockone(A52.R2, A52.R2MASK, A52.R2TAPS, loaded << 16);
    if (allP || (((A52.R4 & A52.R4TAP3) != 0) == maj))
        A52.R3 = A52clockone(A52.R3, A52.R3MASK, A52.R3TAPS, loaded << 18);
    A52.R4 = A52clockone(A52.R4, A52.R4MASK, A52.R4TAPS, loaded << 10);
}

function A52getBit() {
    let topBits = (((A52.R1 >> 18) ^ (A52.R2 >> 21) ^ (A52.R3 >> 22)) & 0x01);
    let nowBit = this.delayBit || 0;
    this.delayBit = (
        topBits
        ^ A52majority(A52.R1 & 0x8000, (~A52.R1) & 0x4000, A52.R1 & 0x1000)
        ^ A52majority((~A52.R2) & 0x10000, A52.R2 & 0x2000, A52.R2 & 0x200)
        ^ A52majority(A52.R3 & 0x40000, A52.R3 & 0x10000, (~A52.R3) & 0x2000)
    );
    return nowBit;
}

function A52keySetup(key, frame) {
    A52.R1 = A52.R2 = A52.R3 = 0;
    A52.R4 = 0;
    for (let i = 0; i < 64; i++) {
        A52clock(1, 0);
        let keyBit = (key[(i / 8) | 0] >> (i & 7)) & 1;
        A52.R1 ^= keyBit; A52.R2 ^= keyBit; A52.R3 ^= keyBit;
        A52.R4 ^= keyBit;
    }

    for (let i = 0; i < 22; i++) {
        A52clock(1, i === 21);
        let frameBit = (frame >> i) & 1;
        A52.R1 ^= frameBit; A52.R2 ^= frameBit; A52.R3 ^= frameBit; A52.R4 ^= frameBit;
    }

    for (let i = 0; i < 100; i++) {
        A52clock(0, 0);
    }

    A52getBit();
}

function A52run(AtoBkeystream, BtoAkeystream) {
    for (let i = 0; i <= Math.floor(113 / 8); i++)
        AtoBkeystream[i] = BtoAkeystream[i] = 0;

    for (let i = 0; i < 114; i++) {
        A52clock(0, 0);
        AtoBkeystream[Math.floor(i / 8)] |= A52getBit() << (7 - (i & 7));
    }

    for (let i = 0; i < 114; i++) {
        A52clock(0, 0);
        BtoAkeystream[Math.floor(i / 8)] |= A52getBit() << (7 - (i & 7));
    }
}

function A52get_bits(number, ander, size) {
    let arr = []
    while (size > 0) {
        r = number & ander
        arr.push(r != 0 ? 1 : 0);
        ander >>= 1;
        size--;
    }
    return arr;
}
function A52split_gamma(gammas) {
    let spliters = [8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 2];
    let res = []
    let val = 0;
    let len = 0;
    for (let gamma of gammas) {
        for (let [item, size] of gamma.map((it, i) => [it, spliters[i]])) {
            for (let bit of A52get_bits(item, 0xf0, size)) {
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

function A52get_gamma(key, text_length_bits) {
    let frame = 0x21;
    let result = [];
    let count = (text_length_bits / 114) | 0 + text_length_bits % 114 != 0 ? 1 : 0;
    let AtoB = new Array(15), BtoA = new Array(15);
    for (let i = 0; i < count; i++) {
        A52keySetup(key, frame);
        A52run(AtoB, BtoA);
        result.push([...AtoB]);
    }
    return result;
}

function A52encryption(phrase, key) {
    let gammas = A52get_gamma(key, phrase.length * 8);
    let gamma = A52split_gamma(gammas)
    let result = [];
    for (let i = 0; i < phrase.length; i++) {
        result.push(phrase[i] ^ gamma[i])
    }
    return result;
}

function fillA52Encryption() {
    let text = document.querySelector('textarea[name="enter-text"]').value;
    let key = document.querySelector("#key").value;
    newText = new TextEncoder().encode(text);

    if (key.length != 16) {
        newText = "Неправильная длина ключа";
    } else {
        newText = bytesToHex(A52encryption(newText, hexToBytes(key)));
    }

    document.querySelector('.converted-text').textContent = newText;
}

function fillA52Decryption() {
    let text = document.querySelector('textarea[name="enter-text"]').value;
    let key = document.querySelector("#key").value;
    let newText = hexToBytes(text);

    if (key.length != 16) {
        newText = "Неправильная длина ключа";
    } else {
        newText = A52encryption(newText, hexToBytes(key));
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
        fillA52Encryption();
    });

    decryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        fillA52Decryption();
    });
});