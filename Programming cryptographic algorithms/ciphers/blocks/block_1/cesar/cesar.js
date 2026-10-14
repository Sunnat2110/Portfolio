'use strict'

function cesarEncrypt(text, shift) {
  return text.split('').map(char => {
    if (char.match(/[а-я]/)) {
      const code = char.charCodeAt(0);
      const shiftedCode = ((code - 1072 + shift) % 32 + 32) % 32 + 1072;
      return String.fromCharCode(shiftedCode);
    } else {
      return char;
    }
  }).join('');
}

function parser(text) {
  // Преобразование символов ".", ",", "-" в текст, а также изменение регистра и удаление пробелов
  return text.toLowerCase().replace(/\./g, "тчк").replace(/,/g, "зпт").replace(/-/g, "тире").replace(/ /g, "прб").replace(/ё/g, "е");
}

function reverbParser(text) {
  return text.replace(/тчк/g, ".").replace(/зпт/g, ",").replace(/тире/g, "-").replace(/прб/g, " ");
}

function cesarDecrypt(text, shift) {
  return reverbParser(cesarEncrypt(text, 32 - shift));
}

document.addEventListener("DOMContentLoaded", function () {
  const textarea = document.querySelector('textarea[name="enter-text"]');
  const shiftInput = document.getElementById('shift');
  const encryptButton = document.querySelector('.btn-primary.action:nth-child(1)');
  const decryptButton = document.querySelector('.btn-primary.action:nth-child(2)');
  const convertedText = document.querySelector('.converted-text');

  //обработчик события для кнопки "Зашифровать"
  encryptButton.addEventListener('click', function (event) {
    event.preventDefault();
    const text = parser(textarea.value);
    const shift = parseInt(shiftInput.value);
    const encryptedText = cesarEncrypt(text, shift);
    convertedText.textContent = `Зашифрованный текст: ${encryptedText}`;
  });
  //обработчик события для кнопки "Расшифровать"
  decryptButton.addEventListener('click', function (event) {
    event.preventDefault();
    const text = reverbParser(textarea.value);
    const shift = parseInt(shiftInput.value);
    const decryptedText = cesarDecrypt(text, shift);
    convertedText.textContent = `Расшифрованный текст: ${decryptedText}`;
  });

  // Ограничение максимального значения ключа до 31
  shiftInput.addEventListener('input', function () {
    if (parseInt(shiftInput.value) > 31) {
      shiftInput.value = '31';
    }
  });
});
