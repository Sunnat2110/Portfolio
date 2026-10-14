"use strict"

function openKeyGen(n, a, Ka) {
    return Math.pow(a, Ka) % n;
}

function secretKeyGen(n, Ka, Yb) {
    return Math.pow(Yb, Ka) % n;
}

function secretKeyCheck(n, a, Ka, Kb) {
    const Ya = openKeyGen(n, a, Ka);
    const Yb = openKeyGen(n, a, Kb);
    const K1 = secretKeyGen(n, Ka, Yb);
    const K2 = secretKeyGen(n, Kb, Ya);
    if (K1 === K2) {
        return `Правильно! Общий ключ: ${K1}`;
    } else {
        return `Ошибка!\nK1: ${K1}\nK2: ${K2}`;
    }
}

function performAction() {
    const action = document.getElementById("action").value;
    const n = parseInt(document.getElementById("key-n").value);
    const a = parseInt(document.getElementById("key-a").value);
    const Ka = parseInt(document.getElementById("key-k-a").value);
    const Yb = parseInt(document.getElementById("key-y-b").value);
    const Kb = parseInt(document.getElementById("key-k-b").value);
    
    let output = '';

    if (action === "1") {
        const Ya = openKeyGen(n, a, Ka);
        if (Ya === 1 || Ka < 2 || Ka >= n) {
            alert ('Ошибка! Проверьте правильность введенных параметров!');
        } else {
            output = `Открытый ключ: ${Ya}`;
        }
    } else if (action === "2") {
        const Ya = openKeyGen(n, a, Ka);
        if (Kb < 2 || Kb >= n || Yb === 1 || Ya === 1) {
            alert ('Ошибка! Проверьте правильность введенных параметров!');
        } else {
            output = `Общий секретный ключ: ${secretKeyGen(n, Ka, Yb)}`;
        }
    } else if (action === "3") {
        const Ya = openKeyGen(n, a, Ka);
        const Yb = openKeyGen(n, a, Kb);
        const K1 = secretKeyGen(n, Ka, Yb);
        const K2 = secretKeyGen(n, Kb, Ya);
        
        if (K1 === 1 || K2 === 1 || a <= 1 || a >= n || n <= a || Ka < 2 || Ka >= n) {
            alert ('Ошибка! Проверьте правильность введенных параметров!');
        } else {
            output = secretKeyCheck(n, a, Ka, Kb);
        }
    }

    document.querySelector(".converted-text").textContent = output;
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('form');
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        performAction();
    });
});