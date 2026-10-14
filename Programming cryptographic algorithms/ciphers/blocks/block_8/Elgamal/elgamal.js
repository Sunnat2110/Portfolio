'use strict';

function parser(text) {
    // Преобразование символов ".", ",", "-" в текст, а также изменение регистра и удаление пробелов
    return text.toLowerCase().replace(/\./g, "тчк").replace(/,/g, "зпт").replace(/-/g, "тире").replace(/ /g, "прб").replace(/ё/g, "е");
}

function reverbParser(text) {
    return text.replace(/тчк/g, ".").replace(/зпт/g, ",").replace(/тире/g, "-").replace(/прб/g, " ");
}

let alphabet = "абвгдежзийклмнопрстуфхцчшщъыьэюя"; // Алфавит


function encryptElgamal() {
    let phrase = parser(document.querySelector('textarea[name="enter-text"]').value.toLowerCase());
    let p = parseInt(document.getElementById("key-p").value);
    let g = parseInt(document.getElementById("key-g").value);
    let x = parseInt(document.getElementById("key-x").value);
    let kInput = document.querySelector('input[name="k_method"]:checked').value;

    if (p < 32 || g == 1 || g < 1 || g > p || x == 1 || x < 1 || x > p) {
        alert("Проверьте условия ввода параметров p, x, g!")
    }

    let k;
    let k_values = [];

    if (kInput === "random") {
        for (let i = 0; i < phrase.length; i++) {
            k = generateRandomK(p);
            k_values.push(k);
        }
    } else if (kInput === "manual") {
        k = parseInt(document.getElementById("k_manual").value);
        for (let i = 0; i < phrase.length; i++) {
            k_values.push(k);
        }
    }

    let y = modExp(g, x, p); // Вычисление открытого ключа y
    let outputY = document.querySelector(".key-y");
    outputY.innerHTML = `Рандомизатор y: ${y}`;

    let outputK = document.querySelector(".k_random");
    outputK.innerHTML = `Рандомизаторы (k): ${k_values.join(", ")}`;

    let output = "";
    let aibi_values = [];

    for (let i = 0; i < phrase.length; i++) {
        let M = func(phrase[i]); // Получение числового представления символа
        let a = modExp(g, k_values[i], p); // Вычисление a = g^k mod p
        let b = (modExp(y, k_values[i], p) * M) % p; // Вычисление b = y^k * M mod p
        aibi_values.push(a + ":" + b);
    }

    output += aibi_values.join("; ");

    return output;
}


function decryptElgamal() {
    let inputText = document.querySelector('textarea[name="enter-text"]').value;
    let p = parseInt(document.getElementById("key-p").value);
    let x = parseInt(document.getElementById("key-x").value);

    let aibi_values = inputText.split(';');

    let output = "";

    for (let i = 0; i < aibi_values.length; i++) {
        let [a, b] = aibi_values[i].trim().split(':');
        let M = (parseInt(b) * modInverse(modExp(parseInt(a), x, p), p)) % p; // Расшифрование по формуле
        let decryptedLetter = alphabet[M - 1];
        output += decryptedLetter;
    }

    return reverbParser(output);
}

function generateRandomK(p) {
    // Генерация случайного числа k от 1 до p-1
    let k;
    do {
        k = Math.floor(Math.random() * (p - 2)) + 2;
    } while (gcd(k, p - 1) !== 1); // Проверка взаимной простоты с p-1 (φ(p))

    if (k == 1 || gcd(k, p - 1) !== 1) {
        alert("Проверьте условие ввода рандомизатора!")
    }

    return k;
}

function modExp(base, exponent, modulus) {
    // Возведение в степень по модулю
    if (modulus === 1) return 0;
    let result = 1;
    base = base % modulus;
    while (exponent > 0) {
        if (exponent % 2 === 1) {
            result = (result * base) % modulus;
        }
        exponent = exponent >> 1;
        base = (base * base) % modulus;
    }
    return result;
}

function gcd(a, b) {
    // Нахождение наибольшего общего делителя
    if (b === 0) return a;
    return gcd(b, a % b);
}

function modInverse(a, m) {
    // Нахождение обратного по модулю числа a
    let m0 = m;
    let y = 0,
        x = 1;

    while (a > 1) {
        let q = Math.floor(a / m);
        let t = m;

        m = a % m;
        a = t;
        t = y;

        y = x - q * y;
        x = t;
    }

    if (x < 0) {
        x += m0;
    }

    return x;
}

function func(character) {
    // Считаем индекс буквы в алфавите
    for (let i = 0; i < alphabet.length; i++) {
        if (character === alphabet[i]) return i + 1;
    }
    return 0; // Если символ не найден в алфавите
}

document.addEventListener("DOMContentLoaded", function () {
    const textarea = document.querySelector('textarea[name="enter-text"]');
    const encryptButton = document.querySelector('.btn-primary.action:nth-child(1)');
    const decryptButton = document.querySelector('.btn-primary.action:nth-child(2)');
    const convertedText = document.querySelector('.converted-text');

    //обработчик события для кнопки "Зашифровать"
    encryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const encryptedText = encryptElgamal();
        convertedText.textContent = `Зашифрованный текст: ${encryptedText}`;
    });
    //обработчик события для кнопки "Расшифровать"
    decryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const decryptedText = decryptElgamal();
        convertedText.textContent = `Расшифрованный текст: ${decryptedText}`;
    });
});
