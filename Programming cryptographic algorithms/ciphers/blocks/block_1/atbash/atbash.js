"use strict"

const ALPHABET = "абвгдежзийклмнопрстуфхцчшщъыьэюя";
const REVERSED_ALPHABET = "яюэьыъщшчцхфутсрпонмлкйизжедгвба";

function reverbParser(text) {
    return text.replace(/тчк/g, ".").replace(/зпт/g, ",").replace(/тире/g, "-").replace(/прб/g, " ");
}

function parser(text) {
    // Преобразование символов ".", ",", "-" в текст, а также изменение регистра и удаление пробелов
    return text.toLowerCase().replace(/\./g, "тчк").replace(/,/g, "зпт").replace(/-/g, "тире").replace(/ /g, "прб").replace(/ё/g, "е");
}

function atbashCipher(text) {
    let result = '';

    for (let i = 0; i < text.length; i++) {
        const char = text[i].toLowerCase();
        const index = ALPHABET.indexOf(char);

        if (index !== -1) {
            // Если символ найден в алфавите, заменяем его на соответствующий символ из перевернутого алфавита
            if (text[i] === text[i].toUpperCase()) {
                result += REVERSED_ALPHABET[index].toUpperCase();
            } else {
                result += REVERSED_ALPHABET[index];
            }
        } else {
            // Если символ не является буквой, просто добавляем его к результату
            result += text[i];
        }
    }

    return reverbParser(result);
}

document.addEventListener("DOMContentLoaded", function () {
    const textarea = document.querySelector('textarea[name="enter-text"]');
    const encryptButton = document.querySelector('.btn-primary.encrypt');
    const decryptButton = document.querySelector('.btn-primary.decrypt');
    const convertedText = document.querySelector('.converted-text');

    //обработчик события для кнопки "Зашифровать"
    encryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const text = parser(textarea.value);
        const result = atbashCipher(text);
        convertedText.textContent = `Результат: ${result}`;
    });
    //обработчик события для кнопки "Расшифровать"
    decryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const text = parser(textarea.value);
        const result = atbashCipher(text);
        convertedText.textContent = `Результат: ${result}`;
    });
});