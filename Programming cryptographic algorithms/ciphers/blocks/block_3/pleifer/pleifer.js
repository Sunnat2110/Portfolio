'use strict';

function parser(text) {
    // Преобразование символов ".", ",", "-" в текст, а также изменение регистра и удаление пробелов
    return text.toLowerCase().replace(/\./g, "тчк").replace(/,/g, "зпт").replace(/-/g, "тире").replace(/ /g, "прб").replace(/ё/g, "е").replace(/ъ/g, "ь").replace(/й/g, "и");
}

function reverbParser(text) {
    return text.replace(/тчк/g, ".").replace(/зпт/g, ",").replace(/тире/g, "-").replace(/прб/g, " ");
}

function createTable(keyword) {
    // Проверка на наличие повторяющихся букв в ключевом слове
    let uniqueChars = {};
    for (let char of keyword) {
        if (uniqueChars[char]) {
            // Если символ уже встречался, выводим сообщение и прекращаем выполнение функции
            alert("Ключевое слово не должно содержать повторяющихся букв.");
            return;
        }
        uniqueChars[char] = true;
    }

    // Инициализация алфавита
    let alphabet = "абвгдежзиклмнопрстуфхцчшщыьэюя";

    // Создаем массив с буквами ключевого слова
    let keywordArray = keyword.split("");

    // Формируем таблицу Плейфера
    let playfairTable = keywordArray.concat(alphabet.split("").filter(letter => !keywordArray.includes(letter) && letter !== 'й'));

    return playfairTable;
}


function displayTable(playfairTable) {
    let table = document.querySelector(".pleifer-static-table");

    for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 6; j++) {
            let cell = table.rows[i + 1].cells[j];
            cell.innerText = playfairTable[i * 6 + j];
        }
    }
}

function playfairEncrypt(inputText, playfairTable) {
    let sanitizedText = inputText.replace(/[^а-я]/g, ''); // Убираем все символы, не являющиеся буквами русского алфавита

    // Добавляем "ф" между удвоенными буквами
    sanitizedText = sanitizedText.replace(/(.)\1/g, '$1ф$1');

    // Если количество букв нечетное и последняя буква не "ф", добавляем "ф" в конце
    if (sanitizedText.length % 2 !== 0) {
        if (sanitizedText.charAt(sanitizedText.length - 1) !== 'ф') {
            sanitizedText += 'ф';
        }
    }

    let pairs = sanitizedText.match(/(.)(.)/g); // Разбиваем текст на пары букв

    let encryptedText = "";
    for (let i = 0; i < pairs.length; i++) {
        let pair = pairs[i];

        let index1 = playfairTable.indexOf(pair[0]);
        let index2 = playfairTable.indexOf(pair[1]);

        let row1 = Math.floor(index1 / 6);
        let col1 = index1 % 6;
        let row2 = Math.floor(index2 / 6);
        let col2 = index2 % 6;

        if (row1 === row2) {
            // Если буквы находятся на одной строке, смещаем их на одну клетку вправо
            col1 = (col1 + 1) % 6;
            col2 = (col2 + 1) % 6;
        } else if (col1 === col2) {
            // Если буквы находятся в одном столбце, смещаем их на одну клетку вниз
            row1 = (row1 + 1) % 5;
            row2 = (row2 + 1) % 5;
        } else {
            // Если буквы образуют прямоугольник, меняем их на противоположные по диагонали
            col1 = index2 % 6;
            col2 = index1 % 6;
        }

        encryptedText += playfairTable[row1 * 6 + col1] + playfairTable[row2 * 6 + col2];
    }

    return encryptedText;
}
function playfairDecrypt(inputText, playfairTable) {
    // Разбиваем текст на пары букв
    let pairs = inputText.match(/(..)/g); // Регулярное выражение для разбиения текста на пары букв
    
    // Проходим по каждой паре букв
    let decryptedText = "";
    for (let i = 0; i < pairs.length; i++) {
        let pair = pairs[i];

        // Находим координаты букв в таблице
        let index1 = playfairTable.indexOf(pair[0]);
        let index2 = playfairTable.indexOf(pair[1]);

        let row1 = Math.floor(index1 / 6);
        let col1 = index1 % 6;
        let row2 = Math.floor(index2 / 6);
        let col2 = index2 % 6;

        // Дешифруем буквы
        if (row1 === row2) {
            // Если буквы находятся на одной строке, смещаем их на одну клетку влево
            col1 = (col1 - 1 + 6) % 6;
            col2 = (col2 - 1 + 6) % 6;
        } else if (col1 === col2) {
            // Если буквы находятся в одном столбце, смещаем их на одну клетку вверх
            row1 = (row1 - 1 + 5) % 5;
            row2 = (row2 - 1 + 5) % 5;
        } else {
            // Если буквы образуют прямоугольник, меняем их на противоположные по диагонали
            col1 = index2 % 6;
            col2 = index1 % 6;
        }

        // Получаем расшифрованные буквы и добавляем к результату
        decryptedText += playfairTable[row1 * 6 + col1] + playfairTable[row2 * 6 + col2];
    }

    // Удаляем все "ф", которые следуют за символами, кроме других "ф"
    decryptedText = decryptedText.replace(/([^ф])ф+/g, '$1');

    return reverbParser(decryptedText);
}

document.addEventListener("DOMContentLoaded", function () {
    const textarea = document.querySelector('textarea[name="enter-text"]');
    const encryptButton = document.querySelector('.btn-primary.action:nth-child(1)');
    const decryptButton = document.querySelector('.btn-primary.action:nth-child(2)');
    const convertedText = document.querySelector('.converted-text');
    const keyInput = document.querySelector('.key');

    // Обработчик события для кнопки "Зашифровать"
    encryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const text = parser(textarea.value);
        const keyword = parser(keyInput.value);
        
        if (text.length === 0 || keyword.length === 0) {
            convertedText.textContent = "Введите хотя бы одну букву в качестве ключа или текста для зашифровки!";
            return;
        }
        
        const playfairTable = createTable(keyword);
        const encryptedText = playfairEncrypt(text, playfairTable);
        convertedText.textContent = `Зашифрованный текст: ${encryptedText}`;
        displayTable(playfairTable);
    });

    // Обработчик события для кнопки "Расшифровать"
    decryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const text = parser(textarea.value);
        const keyword = parser(keyInput.value);
        
        if (text.length === 0 || keyword.length === 0) {
            convertedText.textContent = "Введите хотя бы одну букву в качестве ключа или текста для расшифровки!";
            return;
        }
        
        const playfairTable = createTable(keyword);
        const decryptedText = playfairDecrypt(text, playfairTable);
        convertedText.textContent = `Расшифрованный текст: ${decryptedText}`;
        displayTable(playfairTable);
    });
});

