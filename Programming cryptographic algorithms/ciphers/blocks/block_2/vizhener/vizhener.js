'use strict'

function parser(text) {
    // Преобразование символов ".", ",", "-" в текст, а также изменение регистра и удаление пробелов
    return text.toLowerCase().replace(/\./g, "тчк").replace(/,/g, "зпт").replace(/-/g, "тире").replace(/ /g, "прб").replace(/ё/g, "е");
}

function reverbParser(text) {
    return text.replace(/тчк/g, ".").replace(/зпт/g, ",").replace(/тире/g, "-").replace(/прб/g, " ");
}

function vizhenerEncrypt(text) {
    let key = document.getElementById('key').value.toLowerCase().replace(/ /g, '');
    let encryptedText = '';

    for (let i = 0; i < text.length; i++) {
        let charCode = text.charCodeAt(i);

        if (charCode >= 1072 && charCode <= 1103) {
            let shift = key.charCodeAt(0) - 1072;
            charCode = ((charCode - 1072 + shift) % 32 + 32) % 32 + 1072;
            key = key.substring(1) + text.charAt(i);
        }

        if (charCode !== 32) {
            encryptedText += String.fromCharCode(charCode);
        }
    }

    return encryptedText;
}

function vizhenerDecrypt(text) {
    let key = document.getElementById('key').value.toLowerCase().replace(/ /g, '');
    let decryptedText = '';

    for (let i = 0; i < text.length; i++) {
        let charCode = text.charCodeAt(i);

        if (charCode >= 1072 && charCode <= 1103) {
            let shift = key.charCodeAt(0) - 1072;
            charCode = ((charCode - 1072 - shift + 32) % 32 + 32) % 32 + 1072;
            key = key.substring(1) + String.fromCharCode(charCode);
        }

        if (charCode !== 32) {
            decryptedText += String.fromCharCode(charCode);
        }
    }

    return decryptedText = reverbParser(decryptedText);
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
        const encryptedText = vizhenerEncrypt(text);
        convertedText.textContent = `Зашифрованный текст: ${encryptedText}`;
    });
    //обработчик события для кнопки "Расшифровать"
    decryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const text = parser(textarea.value);
        const decryptedText = vizhenerDecrypt(text);
        convertedText.textContent = `Расшифрованный текст: ${decryptedText}`;
    });
});