'use strict';

function reverbParser(text) {
    return text.replace(/тчк/g, ".").replace(/зпт/g, ",").replace(/тире/g, "-").replace(/прб/g, " ");
}

function parser(text) {
    // Преобразование символов ".", ",", "-" в текст, а также изменение регистра и удаление пробелов
    return text.toLowerCase().replace(/\./g, "тчк").replace(/,/g, "зпт").replace(/-/g, "тире").replace(/ /g, "прб").replace(/ё/g, "е");
}


function polybiusEncrypt(text) {
    const polybiusQuadratus = [
        ['а', 'б', 'в', 'г', 'д', 'е'],
        ['ж', 'з', 'и', 'й', 'к', 'л'],
        ['м', 'н', 'о', 'п', 'р', 'с'],
        ['т', 'у', 'ф', 'х', 'ц', 'ч'],
        ['ш', 'щ', 'ъ', 'ы', 'ь', 'э'],
        ['ю', 'я']
    ];

    return text.split('').map(char => {
        if (char.match(/[а-я]/)) {
            for (let i = 0; i < polybiusQuadratus.length; i++) {
                for (let j = 0; j < polybiusQuadratus[i].length; j++) {
                    if (polybiusQuadratus[i][j] === char) {
                        return `${i + 1}${j + 1}`;
                    }
                }
            }
        } else {
            return char;
        }
    }).join('');
}

function polybiusDecrypt(text) {
    const polybiusQuadratus = [
        ['а', 'б', 'в', 'г', 'д', 'е'],
        ['ж', 'з', 'и', 'й', 'к', 'л'],
        ['м', 'н', 'о', 'п', 'р', 'с'],
        ['т', 'у', 'ф', 'х', 'ц', 'ч'],
        ['ш', 'щ', 'ъ', 'ы', 'ь', 'э'],
        ['ю', 'я']
    ];
    

    const pairs = text.match(/\d{2}/g);
    if (!pairs) return text;

    return pairs.map(pair => {
        const row = parseInt(pair[0]) - 1;
        const col = parseInt(pair[1]) - 1;
        return polybiusQuadratus[row][col];
    }).join(' ');

}

document.addEventListener("DOMContentLoaded", function () {
    const textarea = document.querySelector('textarea[name="enter-text"]');
    const encryptButton = document.querySelector('.btn-primary.encrypt');
    const decryptButton = document.querySelector('.btn-primary.decrypt');
    const convertedText = document.querySelector('.converted-text');

    // Обработчик события для кнопки "Зашифровать"
    encryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const text = parser(textarea.value);
        const encryptedText = polybiusEncrypt(text);
        convertedText.textContent = `Зашифрованный текст: ${encryptedText}`;
    });

    // Обработчик события для кнопки "Расшифровать"
    decryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const text = parser(textarea.value);
        const decryptedText = polybiusDecrypt(text);
        convertedText.textContent = `Расшифрованный текст: ${decryptedText}`;
    });
});
