'use strict'

function parser(text) {
    // Преобразование символов ".", ",", "-" в текст, а также изменение регистра и удаление пробелов
    return text.toLowerCase().replace(/\./g, "тчк").replace(/,/g, "зпт").replace(/-/g, "тире").replace(/ /g, "прб").replace(/ё/g, "е");
}

function reverbParser(text) {
    return text.replace(/тчк/g, ".").replace(/зпт/g, ",").replace(/тире/g, "-").replace(/прб/g, " ");
}

function numberToLetter(number) {
    const alphabet = "абвгдежзийклмнопрстуфхцчшщъыьэюя";
    return alphabet.charAt(number - 1);
}

// Функция для шифрования текста с использованием матрицы
function matrixEncrypt() {
    let result = '';
    const encryptIndex11 = parseFloat(document.querySelector('.input-encrypt-a11').value);
    const encryptIndex12 = parseFloat(document.querySelector('.input-encrypt-a12').value);
    const encryptIndex13 = parseFloat(document.querySelector('.input-encrypt-a13').value);
    const encryptIndex21 = parseFloat(document.querySelector('.input-encrypt-a21').value);
    const encryptIndex22 = parseFloat(document.querySelector('.input-encrypt-a22').value);
    const encryptIndex23 = parseFloat(document.querySelector('.input-encrypt-a23').value);
    const encryptIndex31 = parseFloat(document.querySelector('.input-encrypt-a31').value);
    const encryptIndex32 = parseFloat(document.querySelector('.input-encrypt-a32').value);
    const encryptIndex33 = parseFloat(document.querySelector('.input-encrypt-a33').value);

    const determinant = encryptIndex11 * (encryptIndex22 * encryptIndex33 - encryptIndex23 * encryptIndex32) - encryptIndex12 * (encryptIndex21 * encryptIndex33 - encryptIndex23 * encryptIndex31) + encryptIndex13 * (encryptIndex21 * encryptIndex32 - encryptIndex22 * encryptIndex31);

    // Проверяем, что матрица обратима
    if (determinant == 0) {
        alert('Матрица не обратима, так как определитель равен нулю');
        result="";
        return result;
    }

    let inputText = document.querySelector('.enter-text-encrypt').value;
    inputText = parser(inputText).toUpperCase();
    let matrix = [];
    for (let i = 1; i <= 3; i++) {
        for (let j = 1; j <= 3; j++) {
            matrix.push(parseFloat(document.getElementById("a" + i + j).value));
        }
    }

    let outputResult = document.querySelector(".converted-text-encrypt");

    let numbers = [];
    for (let i = 0; i < inputText.length; i++) {
        numbers.push(inputText.charCodeAt(i) - 1040 + 1);
    }

    if (numbers.length % 3 !== 0) {
        let remainder = 3 - (numbers.length % 3);
        for (let i = 0; i < remainder; i++) {
            numbers.push(0);
        }
    }

    
    for (let i = 0; i < numbers.length; i += 3) {
        let group = numbers.slice(i, i + 3);

        let encryptedGroup = '';
        for (let j = 0; j < 3; j++) {
            let sum = 0;
            for (let k = 0; k < 3; k++) {
                sum += group[k] * matrix[j * 3 + k];
            }
            encryptedGroup += sum + ' ';
        }
        result += encryptedGroup.trim() + ' ';
    }

    if(result!=""){
        outputResult.textContent = result.trim();
    return result.trim(); // Возвращает зашифрованный текст

    }

}

// Функция для вычисления обратной матрицы и умножения её на введенные матрицы 3x1
function matrixDecrypt() {
    const decryptIndex11 = parseFloat(document.querySelector('.input-decrypt-a11').value);
    const decryptIndex12 = parseFloat(document.querySelector('.input-decrypt-a12').value);
    const decryptIndex13 = parseFloat(document.querySelector('.input-decrypt-a13').value);
    const decryptIndex21 = parseFloat(document.querySelector('.input-decrypt-a21').value);
    const decryptIndex22 = parseFloat(document.querySelector('.input-decrypt-a22').value);
    const decryptIndex23 = parseFloat(document.querySelector('.input-decrypt-a23').value);
    const decryptIndex31 = parseFloat(document.querySelector('.input-decrypt-a31').value);
    const decryptIndex32 = parseFloat(document.querySelector('.input-decrypt-a32').value);
    const decryptIndex33 = parseFloat(document.querySelector('.input-decrypt-a33').value);

    const matrixEncryptText = document.querySelector('.enter-text-decrypt').value;
    const numbers = matrixEncryptText.split(' ').map(Number);

    if (numbers.length % 3 !== 0) {
        alert('Введите правильное количество чисел для формирования матриц 3x1.');
        return;
    }

    const matrices3x1 = [];
    for (let i = 0; i < numbers.length; i += 3) {
        matrices3x1.push([numbers[i], numbers[i + 1], numbers[i + 2]]);
    }

    const decryptMatrix = [
        [decryptIndex11, decryptIndex12, decryptIndex13],
        [decryptIndex21, decryptIndex22, decryptIndex23],
        [decryptIndex31, decryptIndex32, decryptIndex33]
    ];

    // Вычисляем определитель матрицы
    const determinant = decryptIndex11 * (decryptIndex22 * decryptIndex33 - decryptIndex23 * decryptIndex32) - decryptIndex12 * (decryptIndex21 * decryptIndex33 - decryptIndex23 * decryptIndex31) + decryptIndex13 * (decryptIndex21 * decryptIndex32 - decryptIndex22 * decryptIndex31);

    // Проверяем, что матрица обратима
    if (determinant == 0) {
        alert('Матрица не обратима, так как определитель равен нулю');
        return;
    }

    // Вычисляем обратную матрицу
    const inverseMatrix = [
        [(decryptIndex22 * decryptIndex33 - decryptIndex23 * decryptIndex32) / determinant, (decryptIndex13 * decryptIndex32 - decryptIndex12 * decryptIndex33) / determinant, (decryptIndex12 * decryptIndex23 - decryptIndex13 * decryptIndex22) / determinant],
        [(decryptIndex23 * decryptIndex31 - decryptIndex21 * decryptIndex33) / determinant, (decryptIndex11 * decryptIndex33 - decryptIndex13 * decryptIndex31) / determinant, (decryptIndex13 * decryptIndex21 - decryptIndex11 * decryptIndex23) / determinant],
        [(decryptIndex21 * decryptIndex32 - decryptIndex22 * decryptIndex31) / determinant, (decryptIndex12 * decryptIndex31 - decryptIndex11 * decryptIndex32) / determinant, (decryptIndex11 * decryptIndex22 - decryptIndex12 * decryptIndex21) / determinant]
    ];

    // Умножаем матрицу шифрования на обратную матрицу
    const resultArray = matrices3x1.map(matrix => [
        matrix[0] * inverseMatrix[0][0] + matrix[1] * inverseMatrix[0][1] + matrix[2] * inverseMatrix[0][2],
        matrix[0] * inverseMatrix[1][0] + matrix[1] * inverseMatrix[1][1] + matrix[2] * inverseMatrix[1][2],
        matrix[0] * inverseMatrix[2][0] + matrix[1] * inverseMatrix[2][1] + matrix[2] * inverseMatrix[2][2]
    ]);

    // Преобразуем результат в строку букв
    const resultText = resultArray.flat().map((num) => numberToLetter(Math.round(num))).join('');

    // Выводим результат
    document.querySelector('.converted-text-decrypt').innerText = resultText;
    if(resultText!="")
       return reverbParser(resultText);
    else{
        resultText =""
        return resultText}
}

//Проверка на обратимость матрицы
function checkMatrix() {
    // Получаем значения элементов матрицы
    const checkIndex11 = parseFloat(document.querySelector('.input-check-a11').value);
    const checkIndex12 = parseFloat(document.querySelector('.input-check-a12').value);
    const checkIndex13 = parseFloat(document.querySelector('.input-check-a13').value);
    const checkIndex21 = parseFloat(document.querySelector('.input-check-a21').value);
    const checkIndex22 = parseFloat(document.querySelector('.input-check-a22').value);
    const checkIndex23 = parseFloat(document.querySelector('.input-check-a23').value);
    const checkIndex31 = parseFloat(document.querySelector('.input-check-a31').value);
    const checkIndex32 = parseFloat(document.querySelector('.input-check-a32').value);
    const checkIndex33 = parseFloat(document.querySelector('.input-check-a33').value);

    // Создаем матрицу
    const matrix = [
        [checkIndex11, checkIndex12, checkIndex13],
        [checkIndex21, checkIndex22, checkIndex23],
        [checkIndex31, checkIndex32, checkIndex33]
    ];

    // Вычисляем определитель матрицы
    const determinant = checkIndex11 * (checkIndex22 * checkIndex33 - checkIndex23 * checkIndex32) - checkIndex12 * (checkIndex21 * checkIndex33 - checkIndex23 * checkIndex31) + checkIndex13 * (checkIndex21 * checkIndex32 - checkIndex22 * checkIndex31);

    // Проверяем обратимость по определителю
    let checkMatrixMessage = document.querySelector('.check-result')
    if (determinant !== 0) {
        return checkMatrixMessage.innerText = 'Матрица обратима.';
    } else {
        return checkMatrixMessage.innerText = 'Матрица не обратима, так как определитель равен нулю.';
    }
}

document.addEventListener("DOMContentLoaded", function () {
    const textareaEncrypt = document.querySelector('.enter-text-encrypt');
    const textareaDecrypt = document.querySelector('.enter-text-decrypt')
    const encryptButton = document.querySelector('.btn-encrypt');
    const decryptButton = document.querySelector('.btn-decrypt');
    const checkButton = document.querySelector('.check-button')
    const convertedTextEncrypt = document.querySelector('.converted-text-encrypt');
    const convertedTextDecrypt = document.querySelector('.converted-text-decrypt');
    const checkResult = document.querySelector('.check-result')

    //обработчик события для кнопки "Зашифровать"
    encryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const text = parser(textareaEncrypt.value);
        const encryptedText = matrixEncrypt(text);
        if(encryptedText != "")
        convertedTextEncrypt.textContent = `Зашифрованный текст: ${encryptedText}`;
    });
    //обработчик события для кнопки "Расшифровать"
    decryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const text = reverbParser(textareaDecrypt.value);
        const decryptedText = matrixDecrypt(text);
        if(decryptedText != "")
            convertedTextDecrypt.textContent = `Расшифрованный текст: ${decryptedText}`;
    });
    //обработчик события для кнопки "Проверить"
    checkButton.addEventListener('click', function (event) {
        event.preventDefault();
        const matrixResult = checkMatrix();
        checkResult.textContent = `Результат: ${matrixResult}`;
    })
});
