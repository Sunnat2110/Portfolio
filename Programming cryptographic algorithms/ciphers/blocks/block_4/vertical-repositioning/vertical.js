"use strict"

function parser(text) {
    // Преобразование символов ".", ",", "-" в текст, а также изменение регистра и удаление пробелов
    return text.toLowerCase().replace(/\./g, "тчк").replace(/,/g, "зпт").replace(/-/g, "тире").replace(/ /g, "прб").replace(/ё/g, "е").replace(/ъ/g, "ь").replace(/й/g, "и");
}

function reverbParser(text) {
    return text.replace(/тчк/g, ".").replace(/зпт/g, ",").replace(/тире/g, "-").replace(/прб/g, " ");
}

const alphabet = "абвгдежзийклмнопрстуфхцчшщъыьэюя";

function createTable(row, colm, text) {
    let k = 0;
    const table = new Array(row).fill(0).map(() => new Array(colm).fill(0));
    for (let i = 0; i < row; i++) {
        for (let j = 0; j < colm; j++) {
            if (k < text.length) {
                table[i][j] = text[k];
                k++;
            } else {
                table[i][j] = "";
            }
        }
    }
    return table;
}

function verticalEncrypt(text, key) {
    const keyIndex = [];
    const row = Math.ceil(text.length / key.length);
    const colm = key.length;
    let encryptText = "";
    const tableVert = createTable(row, colm, text);
    for (const i of key) {
        keyIndex.push(alphabet.indexOf(i) + 1);
    }
    for (let i = 0; i < keyIndex.length; i++) {
        for (let j = 0; j < keyIndex.length; j++) {
            if (i !== j && keyIndex[i] === keyIndex[j]) {
                keyIndex[i] -= 1;
                break;
            }
        }
    }
    const bufIndex = keyIndex.slice().sort((a, b) => a - b);
    for (let i = 0; i < bufIndex.length; i++) {
        keyIndex[keyIndex.indexOf(bufIndex[i])] = bufIndex.indexOf(bufIndex[i]);
    }
    for (let i = 0; i < keyIndex.length; i++) {
        const index = keyIndex.indexOf(i);
        for (let j = 0; j < row; j++) {
            encryptText += tableVert[j][index];
        }
    }
    return parser(encryptText);
}

function verticalDecrypt(text, key) {
    const row = Math.ceil(text.length / key.length);
    const colm = key.length;
    const table = createTable(row, colm, text);
    const keyIndex = [];
    let decryptText = "";
    for (const i of key) {
        keyIndex.push(alphabet.indexOf(i) + 1);
    }
    for (let i = 0; i < keyIndex.length; i++) {
        for (let j = 0; j < keyIndex.length; j++) {
            if (i !== j && keyIndex[i] === keyIndex[j]) {
                keyIndex[i] -= 1;
                break;
            }
        }
    }
    const bufIndex = keyIndex.slice().sort((a, b) => a - b);
    for (let i = 0; i < bufIndex.length; i++) {
        keyIndex[keyIndex.indexOf(bufIndex[i])] = bufIndex.indexOf(bufIndex[i]);
    }
    let k = 0;
    for (let i = 0; i < keyIndex.length; i++) {
        const index = keyIndex.indexOf(i);
        for (let j = 0; j < row; j++) {
            if (table[j][index] !== "") {
                table[j][index] = "";
                table[j][index] += text[k];
                k++;
            }
        }
    }
    for (let i = 0; i < row; i++) {
        for (let j = 0; j < colm; j++) {
            decryptText += table[i][j];
        }
    }
    return reverbParser(decryptText);
}

document.addEventListener("DOMContentLoaded", function () {
    const textarea = document.querySelector('textarea[name="enter-text"]');
    const encryptButton = document.querySelector('.btn-primary.action:nth-child(1)');
    const decryptButton = document.querySelector('.btn-primary.action:nth-child(2)');
    const convertedText = document.querySelector('.converted-text');
    const keyInput = document.querySelector('#key');

    //обработчик события для кнопки "Зашифровать"
    encryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const text = parser(textarea.value);
        const key = keyInput.value;
        const encryptedText = verticalEncrypt(text, key);
        convertedText.textContent = `Зашифрованный текст: ${encryptedText}`;
    });
    //обработчик события для кнопки "Расшифровать"
    decryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const text = reverbParser(textarea.value);
        const key = keyInput.value;
        const decryptedText = verticalDecrypt(text, key);
        convertedText.textContent = `Расшифрованный текст: ${decryptedText}`;
    });
});