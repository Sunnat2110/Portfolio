'use strict';

function parser(text) {
    // Преобразование символов ".", ",", "-" в текст, а также изменение регистра и удаление пробелов
    return text.toLowerCase().replace(/\./g, "тчк").replace(/,/g, "зпт").replace(/-/g, "тире").replace(/ /g, "прб").replace(/ё/g, "е").replace(/ъ/g, "ь").replace(/й/g, "и");
}

function reverbParser(text) {
    return text.replace(/тчк/g, ".").replace(/зпт/g, ",").replace(/тире/g, "-").replace(/прб/g, " ");
}

// Функция для проверки простоты числа
function isPrime(num) {
    if (num < 2) {
        return false;
    }
    for (let i = 2; i <= Math.sqrt(num); i++) {
        if (num % i === 0) {
            return false;
        }
    }
    return true;
}

// Функция для вычисления хэша сообщения
function hash(message, q) {
    let h = 0;
    const p = 11;
    for (const char of message) {
        h = (h + char) ** 2 % p;
    }
    if (h % q === 0) {
        return 1;
    }
    return h;
}


// Функция для конвертации текста в индексы алфавита
function textToAlphabetIndices(text) {
    const alphabet = 'абвгдежзийклмнопрстуфхцчшщъыьэюя';
    const indices = [];
    for (const char of text) {
        if (char.toLowerCase() === " ") {
            continue;
        } else if (char === ".") {
            indices.push(alphabet.indexOf("т") + 1);
            indices.push(alphabet.indexOf("ч") + 1);
            indices.push(alphabet.indexOf("к") + 1);
        } else if (char === ",") {
            indices.push(alphabet.indexOf("з") + 1);
            indices.push(alphabet.indexOf("п") + 1);
            indices.push(alphabet.indexOf("т") + 1);
        } else if (alphabet.includes(char.toLowerCase())) { // Используем includes для проверки наличия символа в алфавите
            const index = alphabet.indexOf(char.toLowerCase()) + 1;
            indices.push(index);
        }
    }
    return indices;
}


document.addEventListener("DOMContentLoaded", function () {
    const textarea = document.querySelector('textarea[name="enter-text"]');
    const signButton = document.querySelector('.sign-button');
    const checkButton = document.querySelector('.check-button');
    const convertedText = document.querySelector('.converted-text');
    const keyPInput = document.getElementById('key-p');
    const keyQInput = document.getElementById('key-q');
    const keyAInput = document.getElementById('key-a');
    const keyXInput = document.getElementById('key-x');
    const keyKInput = document.getElementById('key-k');
    const keyRInput = document.getElementById('key-r'); // Добавляем получение поля ввода для r
    const keySInput = document.getElementById('key-s'); // Добавляем получение поля ввода для s

    // Обработчик события для кнопки "Подписать"
    signButton.addEventListener('click', function (event) {
        event.preventDefault();
        const P = parseInt(keyPInput.value);
        const Q = parseInt(keyQInput.value);
        const A = parseInt(keyAInput.value);
        const X = parseInt(keyXInput.value);
        const K = parseInt(keyKInput.value);
        const message = textToAlphabetIndices(textarea.value);

        // Проверка параметров
        if (!isPrime(P)) {
            convertedText.textContent = "P должен быть простым числом.";
            return;
        }

        const A_q = Math.pow(A, Q) % P;
        if (A < 1 || A > (P - 1) || A_q !== 1) {
            convertedText.textContent = "Ошибка. Ключ A не подходит.";
            return;
        }

        if (X > Q) {
            convertedText.textContent = "Ошибка. Ключ X больше Q.";
            return;
        }

        const D = P - 1;
        if (D % Q !== 0) {
            convertedText.textContent = "Q не сомножитель P-1.";
            return;
        }

        if (K > Q) {
            convertedText.textContent = "Ошибка. Ключ K больше Q.";
            return;
        }

        // Подписание
        const r = (Math.pow(A, K) % P) % Q;
        if (r === 0) {
            convertedText.textContent = "Выберите другое значение K.";
            return;
        } else {
            const h = hash(message, Q);
            const s = (X * r + K * h) % Q;
            if (r === 1 || r === 0 || s === 1 || s === 0) {
                convertedText.textContent = "Невысокая криптостойкость.";
                return;
            }
            convertedText.textContent = `Цифровая подпись: r=${r}, s=${s}`;
        }
    });

    // Обработчик события для кнопки "Проверить"
    checkButton.addEventListener('click', function (event) {
        event.preventDefault();
        const message = textToAlphabetIndices(textarea.value);
        const P = parseInt(keyPInput.value);
        const Q = parseInt(keyQInput.value);
        const Y = Math.pow(parseInt(keyAInput.value), parseInt(keyXInput.value)) % P;
        let r = parseInt(keyRInput.value); // Получаем значение r из поля ввода
        let s = parseInt(keySInput.value); // Получаем значение s из поля ввода

        // Проверка на корректность введенных значений
        if (isNaN(r) || isNaN(s)) {
            convertedText.textContent = "Ошибка: значения r и s должны быть числами.";
            return;
        }

        const v = Math.pow(hash(message, Q), Q - 2) % Q;
        const z1 = (s * v) % Q;
        const z2 = ((Q - r) * v) % Q;
        const u = (((Math.pow(parseInt(keyAInput.value), z1) * Math.pow(Y, z2)) % P) % Q);

        if (u === r) {
            convertedText.textContent = "Подпись верна";
        } else {
            convertedText.textContent = `Подпись неверна: u=${u}`;
        }
    });

});


