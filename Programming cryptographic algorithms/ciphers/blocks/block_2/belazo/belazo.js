'use strict'

function parser(text) {
    // Преобразование символов ".", ",", "-" в текст, а также изменение регистра и удаление пробелов
    return text.toLowerCase().replace(/\./g, "тчк").replace(/,/g, "зпт").replace(/-/g, "тире").replace(/ /g, "прб").replace(/ё/g, "е");
}

function reverbParser(text) {
    return text.replace(/тчк/g, ".").replace(/зпт/g, ",").replace(/тире/g, "-").replace(/прб/g, " ");
}

function belazoEncrypt(text) {
    let key = document.getElementById('key').value.toLowerCase();
    let encryptedText = '';
    let keywordIndex = 0;

    for (let i = 0; i < text.length; i++) {
        let charCode = text.charCodeAt(i);

        if ((charCode >= 1040 && charCode <= 1071) || (charCode >= 1072 && charCode <= 1103)) {
            let isUpperCase = (charCode >= 1040 && charCode <= 1071);
            let offset = isUpperCase ? 1040 : 1072;
            let shift = key.charCodeAt(keywordIndex) - 1072;

            charCode = ((charCode - offset + shift) % 32) + offset;

            keywordIndex = (keywordIndex + 1) % key.length;
        }

        encryptedText += String.fromCharCode(charCode);
    }

    return encryptedText;
}

function belazoDecrypt(text) {
    let key = document.getElementById('key').value.toLowerCase();
    let decryptedText = '';
    let keywordIndex = 0;

    for (let i = 0; i < text.length; i++) {
        let charCode = text.charCodeAt(i);

        if ((charCode >= 1040 && charCode <= 1071) || (charCode >= 1072 && charCode <= 1103)) {
            let isUpperCase = (charCode >= 1040 && charCode <= 1071);
            let offset = isUpperCase ? 1040 : 1072;
            let shift = key.charCodeAt(keywordIndex) - 1072; // Сдвиг по ключевому слову

            charCode = ((charCode - offset - shift + 32) % 32) + offset;
            keywordIndex = (keywordIndex + 1) % key.length;
        }

        decryptedText += String.fromCharCode(charCode);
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
        const encryptedText = belazoEncrypt(text);
        convertedText.textContent = `Зашифрованный текст: ${encryptedText}`;
    });
    //обработчик события для кнопки "Расшифровать"
    decryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const text = reverbParser(textarea.value);
        const decryptedText = belazoDecrypt(text);
        convertedText.textContent = `Расшифрованный текст: ${decryptedText}`;
    });
});