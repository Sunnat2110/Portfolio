'use strict';

// Функция для преобразования текста в число
function textToNumber(text) {
    let encoded = '';
    for (let i = 0; i < text.length; i++) {
        // Получаем числовое представление символа и добавляем его с ведущими нулями до достижения фиксированной длины
        const charCode = text.charCodeAt(i);
        encoded += charCode.toString().padStart(3, '0'); // Меняем длину на 3 символа
    }
    // Возвращаем строку числовых представлений символов
    return encoded;
}

// Функция для преобразования числа в текст
function numberToText(encodedText) {
    let decoded = '';
    let i = 0;
    // Проходимся по строке до её конца
    while (i < encodedText.length) {
        // Получаем очередное число (длиной 3 символа)
        const charCode = parseInt(encodedText.substr(i, 3));
        // Преобразуем его в символ и добавляем в декодированную строку
        decoded += String.fromCharCode(charCode);
        // Переходим к следующему числу
        i += 3;
    }
    // Возвращаем декодированный текст
    return decoded;
}

// Функция для преобразования текста
function parser(text) {
    // Преобразование символов ".", ",", "-" в текст, а также изменение регистра и удаление пробелов
    return text.toLowerCase().replace(/\./g, "тчк").replace(/,/g, "зпт").replace(/-/g, "тире").replace(/ /g, "прб").replace(/ё/g, "е");
}

// Функция для обратного преобразования текста
function reverbParser(text) {
    return text.replace(/тчк/g, ".").replace(/зпт/g, ",").replace(/тире/g, "-").replace(/прб/g, " ");
}

// Функция для шифрования
function encryptRSA(message, publicKey) {
    const { n, e } = publicKey;
    const encryptedBlocks = [];
    for (let i = 0; i < message.length; i++) {
        const charCode = message.charCodeAt(i);
        const encryptedBlock = BigInt(charCode) ** BigInt(e) % BigInt(n);
        encryptedBlocks.push(encryptedBlock.toString());
    }
    return encryptedBlocks.join(' ');
}

// Функция для расшифрования
function decryptRSA(encryptedMessage, privateKey) {
    const { n, d } = privateKey;
    const encryptedBlocks = encryptedMessage.split(' ');
    let decryptedMessage = '';
    for (let i = 0; i < encryptedBlocks.length; i++) {
        const encryptedBlock = BigInt(encryptedBlocks[i]);
        const decryptedCharCode = Number(encryptedBlock ** BigInt(d) % BigInt(n));
        decryptedMessage += String.fromCharCode(decryptedCharCode);
    }
    return decryptedMessage;
}

document.addEventListener("DOMContentLoaded", function () {
    const textarea = document.querySelector('textarea[name="enter-text"]');
    const encryptButton = document.querySelector('.encrypt-button');
    const decryptButton = document.querySelector('.decrypt-button');
    const convertedText = document.querySelector('.converted-text');
    let n, e, d;

    // Функция для обработки нажатия кнопки "Зашифровать"
    encryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const message = textToNumber(parser(textarea.value.trim())); // Преобразуем текст в число перед шифрованием
        n = parseInt(document.getElementById('key-N').value);
        e = parseInt(document.getElementById('key-E').value);
        if (isNaN(n) || isNaN(e)) {
            alert('Пожалуйста, введите корректные числовые значения для ключей N и E.');
            return;
        }
        const publicKey = { n, e };
        const encryptedMessage = encryptRSA(message, publicKey);
        convertedText.textContent = `Зашифрованный текст: ${encryptedMessage}`;
    });

    // Функция для обработки нажатия кнопки "Расшифровать"
    decryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const encryptedMessage = textarea.value.trim();
        n = parseInt(document.getElementById('key-N').value);
        d = parseInt(document.getElementById('key-D').value);
        if (isNaN(n) || isNaN(d)) {
            alert('Пожалуйста, введите корректные числовые значения для ключей N и D.');
            return;
        }
        const privateKey = { n, d };
        const decryptedMessage = reverbParser(numberToText(decryptRSA(encryptedMessage, privateKey))); // Декодируем текст после расшифровки
        convertedText.textContent = `Расшифрованный текст: ${decryptedMessage}`;
    });
});
