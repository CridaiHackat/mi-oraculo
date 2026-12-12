// Numerologia pitagorica. Los maestros 11, 22 y 33 no se reducen.
// Cada funcion devuelve { value, steps } para poder mostrar el calculo.

export const MASTERS = [11, 22, 33];
const TABLE = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, I: 9, J: 1, K: 2, L: 3, M: 4,
  N: 5, O: 6, P: 7, Q: 8, R: 9, S: 1, T: 2, U: 3, V: 4, W: 5, X: 6, Y: 7, Z: 8 };
const VOWELS = new Set(["A", "E", "I", "O", "U"]);

const digitSum = (n) => String(n).split("").reduce((s, c) => s + Number(c), 0);

// Reduce un numero conservando maestros. Devuelve la cadena de pasos.
export function reduce(n) {
  const chain = [n];
  while (n > 9 && !MASTERS.includes(n)) {
    n = digitSum(n);
    chain.push(n);
  }
  return { value: n, chain };
}

const chainText = (chain) => chain.join(" -> ");

export function normalizeName(name) {
  return name.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z ]/g, "");
}

function letters(name, pick) {
  const words = normalizeName(name).split(/\s+/).filter(Boolean);
  let total = 0;
  const parts = words.map((w) => {
    const ls = w.split("").filter(pick);
    const sum = ls.reduce((s, l) => s + TABLE[l], 0);
    total += sum;
    return `${w}: ${ls.map((l) => `${l}${TABLE[l]}`).join("+") || "-"} = ${sum}`;
  });
  const r = reduce(total);
  return { value: r.value, steps: [...parts, `Total ${chainText(r.chain)}`] };
}

// Y se trata como consonante (convencion mas comun); el nombre del perfil no la usa.
export const soul = (name) => letters(name, (l) => VOWELS.has(l));
export const personality = (name) => letters(name, (l) => !VOWELS.has(l));
export const expression = (name) => letters(name, () => true);

export function lifePath(y, m, d) {
  const digits = `${d}${m}${y}`.split("").map(Number);
  const total = digits.reduce((a, b) => a + b, 0);
  const r = reduce(total);
  return { value: r.value, steps: [`${d}/${m}/${y}: ${digits.join("+")} = ${total}`, chainText(r.chain)] };
}

export function birthDay(d) {
  const r = reduce(d);
  return { value: r.value, steps: [`Dia ${d}: ${chainText(r.chain)}`] };
}

export function universalYear(y) {
  const r = reduce(digitSum(y));
  return { value: r.value, steps: [`${y}: ${String(y).split("").join("+")} = ${digitSum(y)}`, chainText(r.chain)] };
}

export function universalMonth(y, m) {
  const uy = universalYear(y).value;
  const r = reduce(uy + m);
  return { value: r.value, steps: [`Ano universal ${uy} + mes ${m} = ${uy + m}`, chainText(r.chain)] };
}

export function universalDay(y, m, d) {
  const digits = `${d}${m}${y}`.split("").map(Number);
  const total = digits.reduce((a, b) => a + b, 0);
  const r = reduce(total);
  return { value: r.value, steps: [`${d}/${m}/${y}: ${digits.join("+")} = ${total}`, chainText(r.chain)] };
}

// Ano personal = dia de nacimiento + mes de nacimiento + ano en curso (cifras), reducido.
export function personalYear(birth, y) {
  const digits = `${birth.d}${birth.m}${y}`.split("").map(Number);
  const total = digits.reduce((a, b) => a + b, 0);
  const r = reduce(total);
  return { value: r.value, steps: [`Dia ${birth.d} + mes ${birth.m} + ano ${y}: ${digits.join("+")} = ${total}`, chainText(r.chain)] };
}

export function personalMonth(birth, y, m) {
  const py = personalYear(birth, y).value;
  const r = reduce(py + m);
  return { value: r.value, steps: [`Ano personal ${py} + mes ${m} = ${py + m}`, chainText(r.chain)] };
}

export function personalDay(birth, y, m, d) {
  const pm = personalMonth(birth, y, m).value;
  const r = reduce(pm + d);
  return { value: r.value, steps: [`Mes personal ${pm} + dia ${d} = ${pm + d}`, chainText(r.chain)] };
}

export function natal(name, birth) {
  return {
    caminoDeVida: lifePath(birth.y, birth.m, birth.d),
    alma: soul(name),
    personalidad: personality(name),
    expresion: expression(name),
    diaNacimiento: birthDay(birth.d),
  };
}

export function timeNumbers(birth, y, m, d) {
  return {
    diaUniversal: universalDay(y, m, d),
    mesUniversal: universalMonth(y, m),
    anoUniversal: universalYear(y),
    anoPersonal: personalYear(birth, y),
    mesPersonal: personalMonth(birth, y, m),
    diaPersonal: personalDay(birth, y, m, d),
  };
}
