// Calendario maya tradicional K'iche' (Cholq'ij de 260 dias).
// Correlacion GMT 584283: el dia juliano 584283 es 4 Ajaw 8 Kumk'u (fecha era).
// NO es Dreamspell: aqui no hay "kin" ni sellos, solo la cuenta continua de dias.

export const GMT = 584283;

export const NAHUALES = [
  "Imox", "Iq'", "Aq'ab'al", "K'at", "Kan", "Kame", "Kej", "Q'anil", "Toj", "Tz'i'",
  "B'atz'", "E", "Aj", "I'x", "Tz'ikin", "Ajmaq", "No'j", "Tijax", "Kawoq", "Ajpu",
];

// Dia juliano (al mediodia) de una fecha civil gregoriana.
export function jdn(y, m, d) {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4)
    - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}

export function fromJdn(j) {
  const a = j + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor(146097 * b / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor(1461 * d / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return {
    y: 100 * b + d - 4800 + Math.floor(m / 10),
    m: m + 3 - 12 * Math.floor(m / 10),
    d: e - Math.floor((153 * m + 2) / 5) + 1,
  };
}

const mod = (a, n) => ((a % n) + n) % n;

// Dia maya de una cuenta de dias (dias desde la fecha era).
export function fromCount(count) {
  const tone = mod(count + 3, 13) + 1;          // era = tono 4
  const idx = mod(count + 19, 20);              // era = Ajpu (indice 19)
  const lord = mod(count + 8, 9) + 1;           // era = G9
  return { count, tone, idx, nahual: NAHUALES[idx], lord, label: `${tone} ${NAHUALES[idx]}` };
}

export function mayaDay(y, m, d) {
  const j = jdn(y, m, d);
  const r = fromCount(j - GMT);
  return { ...r, jdn: j, pos260: mod(j - GMT + 159, 260) + 1 };
}
// pos260: posicion 1..260 empezando en 1 Imox.

// Trecena en curso: 13 dias que empiezan en tono 1.
export function trecena(y, m, d) {
  const today = mayaDay(y, m, d);
  const startJ = today.jdn - (today.tone - 1);
  const start = fromCount(startJ - GMT);
  const days = [];
  for (let i = 0; i < 13; i++) {
    const r = fromCount(startJ + i - GMT);
    days.push({ ...r, date: fromJdn(startJ + i) });
  }
  return { name: start.nahual, startLabel: start.label, position: today.tone, start: fromJdn(startJ), days };
}

// Cruz maya: el centro y sus lados se obtienen desplazando dias en la cuenta.
// Verificado contra los datos del perfil: centro de juventud = nacimiento - 8 dias,
// centro de madurez = nacimiento + 8 dias; lado femenino = centro + 6 dias,
// lado masculino = centro - 6 dias.
export function stageCross(y, m, d) {
  const j = jdn(y, m, d);
  const at = (off) => fromCount(j + off - GMT);
  const mk = (c) => ({ centro: at(c), femenino: at(c + 6), masculino: at(c - 6), offset: c });
  return { juventud: mk(-8), adultez: mk(0), madurez: mk(8) };
}

// Proximos cumpleanos mayas (cada 260 dias) desde una fecha.
export function nextMayaBirthdays(birth, from, n = 3) {
  const jb = jdn(birth.y, birth.m, birth.d);
  const jf = jdn(from.y, from.m, from.d);
  let k = Math.ceil((jf - jb) / 260);
  const out = [];
  for (let i = 0; i < n; i++, k++) {
    const j = jb + 260 * k;
    out.push({ date: fromJdn(j), cycle: k, daysAway: j - jf });
  }
  return out;
}

// Etapa de vida segun la edad (juventud hasta 26, adultez 26-39, transicion 39-52, madurez 52+).
export function lifeStage(age) {
  if (age < 26) return { key: "juventud", name: "Juventud", range: "0 a 26" };
  if (age < 39) return { key: "adultez", name: "Adultez", range: "26 a 39" };
  if (age < 52) return { key: "transicion", name: "Transicion hacia madurez", range: "39 a 52" };
  return { key: "madurez", name: "Madurez", range: "52 en adelante" };
}
