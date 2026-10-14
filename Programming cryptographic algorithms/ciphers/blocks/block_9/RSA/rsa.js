function SRsaSquareHash(phrase, modula) {
    let hi = 0;
    let alphabet = 'абвгдежзиклмнопрстуфхцчшщъыьэюя';
    Array.from(phrase).forEach(letter => {
        let index = alphabet.indexOf(letter) + 1;
        hi = Math.pow((hi + index), 2) % modula;
    });
    return hi;
}

function RsaPowMod(number, power, modula) {
    let result = number;
    for (let i = 1; i < power; i++) {
        result *= number;
        result %= modula;
    }
    return result;
}

function RsaPrime(n) { 
    let result = []; 
    for (let i = 2; i <= Math.pow(n, 0.5); i++) { 
        if (n % i == 0) { 
            result.push(i); 
            result.push(n / i); 
        } 
    } 
    return result; 
} 

function RsaGenKey(phi, e) {
    let d = RsaPowMod(e, phi - 1, phi);
    return d;
}

function RsaCoprimes(num1, num2) {
    let smaller = num1 > num2 ? num1 : num2;
    for(let ind = 2; ind < smaller; ind++){
       let condition1 = num1 % ind == 0;
       let condition2 = num2 % ind == 0;
       if(condition1 && condition2){
          return false;
       };
    };
    return true;
};

function spaceWithout(str) {
    str = str.split(' ').join('');
    return str;
};

function SRsaSign(phrase, p, q, d) {
    let m = SRsaSquareHash(phrase, p);
    let result = RsaPowMod(m, d, p*q);
    return result;
}

function SRsaSignCheck(phrase, p, q, e, s) {
    let m = SRsaSquareHash(phrase, p);
    let ms = RsaPowMod(s, e, p*q);
    return m == ms;
}

function SRsaPreparePhrase(phrase, p, q, e, s, crtype) {
    if (crtype) {
        phrase = phrase.toLocaleLowerCase();
        let ptest = RsaPrime(p);
        let qtest = RsaPrime(q);
        if (ptest.length != 0) {
            return 'p - должно быть простым числом';
        }
        if (qtest.length != 0) {
            return 'q - должно быть простым числом';
        }

        let eiler = (p - 1) * (q - 1);
        let d = RsaGenKey(eiler, e);

        document.getElementById('n').value = p*q;
        document.getElementById('f-n').value = eiler;
        if (!RsaCoprimes(eiler, e)) {
            return 'e - дожно быть взаимнопростым с функцией эйлера от n и меньше нее';
        }

        let signS = SRsaSign(phrase, p, q, d);
        document.getElementById('s').value = signS;
        return `S: ${signS}`;

    } else {
        phrase = phrase.toLocaleLowerCase();
        let ptest = RsaPrime(p);
        let qtest = RsaPrime(q);
        if (ptest.length != 0) {
            return 'p - должно быть простым числом';
        }
        if (qtest.length != 0) {
            return 'q - должно быть простым числом';
        }

        let eiler = (p - 1) * (q - 1);

        document.getElementById('n').value = p*q;
        document.getElementById('f-n').value = eiler;
        if (!RsaCoprimes(eiler, e)) {
            return 'e - дожно быть взаимнопростым с функцией эйлера от n и меньше ее';
        }

        let check = SRsaSignCheck(phrase, p, q, e, s);

        if (check) {
            return 'Цифровая подпись верна';
        } else {
            return 'Цифровая подпись не верна'
        }
    }
}

function fillSRsaEn() {
    let text = document.querySelector('.textarea').value;
    let enP = Number(document.querySelector('#key-p').value);
    let enQ = Number(document.querySelector('#key-q').value);
    let enE = Number(document.querySelector('#key-e').value);
    let newText = "";

    newText = spaceWithout(text);
    newText = SRsaPreparePhrase(newText, enP, enQ, enE, 0, true);

    document.querySelector('.converted-text').innerText = newText;
};

function fillSRsaDe() {
    let text = document.querySelector('.textarea').value;
    let deP = Number(document.querySelector('#key-p').value);
    let deQ = Number(document.querySelector('#key-q').value); 
    let deE = Number(document.querySelector('#key-e').value);
    let deS = Number(document.querySelector('#s').value);
    let newText = "";

    newText = spaceWithout(text);
    newText = SRsaPreparePhrase(newText, deP, deQ, deE, deS, false);

    document.querySelector('.converted-text').innerText = newText;
};

document.addEventListener('DOMContentLoaded', () => {
document.querySelector('.encrypt-button').addEventListener('click', function(event) {
    event.preventDefault();
    fillSRsaEn();
});

document.querySelector('.decrypt-button').addEventListener('click', function(event) {
    event.preventDefault();
    fillSRsaDe();
});
});
