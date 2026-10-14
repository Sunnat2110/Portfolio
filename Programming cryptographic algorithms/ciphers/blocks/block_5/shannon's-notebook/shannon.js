'use strict'

function parser(text) {
    // Преобразование символов ".", ",", "-" в текст, а также изменение регистра и удаление пробелов
    return text.toLowerCase().replace(/\./g, "тчк").replace(/,/g, "зпт").replace(/-/g, "тире").replace(/ /g, "прб").replace(/ё/g, "е");
}

function reverbParser(text) {
    return text.replace(/тчк/g, ".").replace(/зпт/g, ",").replace(/тире/g, "-").replace(/прб/g, " ");
}

const alphabet = " абвгдежзийклмнопрстуфхцчшщъыьэюя";

function shannonEncrypt() {
    const plainText = parser(document.querySelector('textarea[name="enter-text"]').value.toLowerCase());
    const valueA = parseInt(document.getElementById("key-a").value);
    const valueC = parseInt(document.getElementById("key-c").value);
    const valueT = parseInt(document.getElementById("key-T").value);

    if (valueA % 4 != 1 || valueA == 1 || valueA > 32) {
        alert("Значение ключа 'a' должно быть таким, что a mod 4 = 1.")
        return;
    }

    if (valueC % 2 == 0 || valueC == 0 || valueC > 32)  {
        alert("Обратите внимание на условия параметров")
        return;
    }

    if (valueT > 32 || valueT == 0)  {
        alert("Обратите внимание на условия параметров")
        return;
    }

    let prArray = [valueT];
    let encryptedText = "";

    for (let i = 0; i < plainText.length; i++) {
        const n = alphabet.indexOf(plainText[i]);
        const l = (((valueA * prArray[i]) + valueC) + n) % 32;

        // Замена 0 на 32, если l равно 0
        const adjustedL = (l === 0) ? 32 : l;

        prArray.push(((valueA * prArray[i]) + valueC) % 32);



        encryptedText += alphabet[adjustedL];
        console.log(prArray)
        console.log(`${valueA}*${prArray[i]}+${valueC}+${n} % 32 = ${adjustedL}`);
    }

    document.querySelector(".converted-text").value = encryptedText;
    return encryptedText;
}

function shannonDecrypt() {
    const plainText = document.querySelector('textarea[name="enter-text"]').value.toLowerCase();
    const valueA = parseInt(document.getElementById("key-a").value);
    const valueC = parseInt(document.getElementById("key-c").value);
    const valueT = parseInt(document.getElementById("key-T").value);

    if (valueA % 4 != 1 || valueA == 1 || valueA > 32) {
        alert("Обратите внимание на условия параметров")
        return;
    }

    if (valueC % 2 == 0 || valueC == 0 || valueC > 32)  {
        alert("Обратите внимание на условия параметров")
        return;
    }

    if (valueT > 32 || valueT == 0)  {
        alert("Обратите внимание на условия параметров")
        return;
    }

    let prdArray = [valueT];  // Массив для хранения результатов вычислений
    let decryptedText = "";

    for (let i = 0; i < plainText.length; i++) {
        const n = alphabet.indexOf(plainText[i]);
        const l = ((valueA * prdArray[i]) + valueC) % 32;
        let d
        // Замена 0 на 32, если l равно 0
        const adjustedL = (l === 0) ? 32 : l;

        prdArray.push(adjustedL);

        d = (n - l)

        if (n === 1 && d < 0) {
            d += 32
        }

        if (d < 0) {
            d += 32
        }

        if(d == 0) 
          d = 32

        decryptedText += alphabet[d];
        console.log(prdArray)
        console.log(`${valueA}*${prdArray[i]}+${valueC} % 32 = ${l}`);
    }

    document.querySelector(".converted-text").value = decryptedText;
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
        const encryptedText = shannonEncrypt(text);
        convertedText.textContent = `Зашифрованный текст: ${encryptedText}`;
    });
    //обработчик события для кнопки "Расшифровать"
    decryptButton.addEventListener('click', function (event) {
        event.preventDefault();
        const text = parser(textarea.value);
        const decryptedText = shannonDecrypt(text);
        convertedText.textContent = `Расшифрованный текст: ${decryptedText}`;
    });
});