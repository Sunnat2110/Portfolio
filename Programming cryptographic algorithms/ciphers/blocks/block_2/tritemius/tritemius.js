'use strict'

function parser(text) {
    // Преобразование символов ".", ",", "-" в текст, а также изменение регистра и удаление пробелов
    return text.toLowerCase().replace(/\./g, "тчк").replace(/,/g, "зпт").replace(/-/g, "тире").replace(/ /g, "прб").replace(/ё/g, "е");
}

function reverbParser(text) {
    return text.replace(/тчк/g, ".").replace(/зпт/g, ",").replace(/тире/g, "-").replace(/прб/g, " ");
}

function trithemiusEncrypt(text) {
    let encryptedText = '';
    let alphabetLength = 32;

    for (let i = 0; i < text.length; i++) {
        let charCode = text.charCodeAt(i);

        if ((charCode >= 1040 && charCode <= 1071) || (charCode >= 1072 && charCode <= 1103)) {
            let isUpperCase = (charCode >= 1040 && charCode <= 1071);
            let offset = isUpperCase ? 1040 : 1072;
            let j = text.substring(0, i + 1).split(' ').join('').length;

            charCode = (charCode - offset + j - 1) % alphabetLength + offset;
        }

        if (charCode !== 32) {
            encryptedText += String.fromCharCode(charCode);
        }
    }
    return parser(encryptedText);
}

function trithemiusDecrypt(text) {
    let decryptedText = '';
    let alphabetLength = 32;

    for (let i = 0; i < text.length; i++) {
        let charCode = text.charCodeAt(i);

        if ((charCode >= 1040 && charCode <= 1071) || (charCode >= 1072 && charCode <= 1103)) {
            let isUpperCase = (charCode >= 1040 && charCode <= 1071);
            let offset = isUpperCase ? 1040 : 1072;
            let j = text.substring(0, i + 1).split(' ').join('').length;

            charCode = (charCode - offset - j + 1 + alphabetLength) % alphabetLength + offset;
        }

        if (charCode !== 32) {
            decryptedText += String.fromCharCode(charCode).toLowerCase();
        }
    }

    return reverbParser(decryptedText);
}

document.addEventListener("DOMContentLoaded", function () {
    const textarea = document.querySelector('textarea[name="enter-text"]');
    const encryptButton = document.querySelector('.btn-primary.action:nth-child(1)');
    const decryptButton = document.querySelector('.btn-primary.action:nth-child(2)');
    const convertedText = document.querySelector('.converted-text');

    //обработчик события для кнопки "Зашифровать"
    encryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const text = parser(textarea.value);
        const encryptedText = trithemiusEncrypt(text);
        convertedText.textContent = `Зашифрованный текст: ${encryptedText}`;
    });
    //обработчик события для кнопки "Расшифровать"
    decryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const text = reverbParser(textarea.value);
        const decryptedText = trithemiusDecrypt(text);
        convertedText.textContent = `Расшифрованный текст: ${decryptedText}`;
    });
});