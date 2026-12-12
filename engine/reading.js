// Lectura del dia: junta todos los sistemas y produce una sintesis con fuentes.
import * as M from "./maya.js";
import * as N from "./numerology.js";
import * as S from "./astro.js";
import { birthOf, ageOn } from "./profile.js";
import * as T from "../data/texts.js";

const fmtDate = ({ y, m, d }) => `${d}/${m}/${y}`;
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
export const fmtLong = ({ y, m, d }) => `${d} ${MESES[m - 1]} ${y}`;

// Cache de la carta natal (es lo mas costoso).
const natalCache = new Map();
export function natalOf(P) {
  const key = `${P.nacimiento.fecha}T${P.nacimiento.hora}|${P.nacimiento.utcOffset}|${P.nacimiento.lat},${P.nacimiento.lon}`;
  if (!natalCache.has(key)) {
    const b = birthOf(P);
    natalCache.set(key, { birth: b, chart: S.natalChart(b.date, b.lat, b.lon), num: N.natal(P.nombre, b) });
  }
  return natalCache.get(key);
}

export function modulation(tone, nahual) {
  const t = T.TONOS[tone], n = T.NAHUALES[nahual];
  return `Tono ${tone} pide ${t.verbo}. Sobre ${nahual} (${n.tema}) se vive como ${t.verbo} a traves de: ${n.luz}. Su riesgo: ${n.sombra}.`;
}

// Coincidencias de numeros entre sistemas.
export function crosses(items) {
  const by = new Map();
  for (const it of items) {
    if (!by.has(it.value)) by.set(it.value, []);
    by.get(it.value).push(it);
  }
  const out = [];
  for (const [value, list] of by) {
    const systems = new Set(list.map((x) => x.system));
    if (systems.size >= 2) out.push({ value, list });
  }
  return out.sort((a, b) => b.list.length - a.list.length);
}

// "now" se usa para los transitos; y/m/d es la fecha civil local que el usuario ve como "hoy".
export function dayReading(P, y, m, d, now = new Date(y, m - 1, d, 12, 0)) {
  const { birth, chart, num } = natalOf(P);
  const maya = M.mayaDay(y, m, d);
  const natalMaya = M.mayaDay(birth.y, birth.m, birth.d);
  const tre = M.trecena(y, m, d);
  const age = ageOn(birth, y, m, d);
  const stage = M.lifeStage(age);
  const cross = M.stageCross(birth.y, birth.m, birth.d);
  const stageCross = cross[stage.key === "transicion" ? "madurez" : stage.key];
  const nextBday = M.nextMayaBirthdays(birth, { y, m, d }, 1)[0];
  const times = N.timeNumbers(birth, y, m, d);
  const sky = S.positions(now);
  const moon = S.moonInfo(now);
  const tr = S.transits(sky, chart).slice(0, 3);

  const tone = T.TONOS[maya.tone], nah = T.NAHUALES[maya.nahual];
  const pd = times.diaPersonal.value, py = times.anoPersonal.value;

  const transitText = (t) => `${t.transit.name} ${T.ASPECTOS[t.aspect.key]} tu ${t.natal.name} natal`;
  const lines = [
    `${maya.label}: dia para ${tone.verbo} ${nah.tema}.` +
      (maya.idx === natalMaya.idx ? " Es tu nahual." : maya.tone === natalMaya.tone ? " Comparte tu tono natal." : ""),
    `Dia personal ${pd} (${T.NUMEROS[pd].clave}) dentro de tu ano ${py} (${T.NUMEROS[py].clave}).`,
    tr.length
      ? `${transitText(tr[0])}: tu ${T.PLANETAS[tr[0].natal.key]} recibe el tono de ${T.PLANETAS[tr[0].transit.key]}.`
      : `${moon.name} en ${moon.sign}: ${T.FASES[moon.name].toLowerCase()}`,
  ];

  const action = maya.idx === natalMaya.idx || maya.tone === natalMaya.tone
    ? { text: capital(nah.accion) + ".", source: `Accion del nahual ${maya.nahual}` }
    : { text: T.DIA_PERSONAL_ACCION[pd], source: `Accion del dia personal ${pd}` };

  const crossItems = [
    { system: "Maya", label: "Tono del dia", value: maya.tone },
    { system: "Maya", label: "Tono natal", value: natalMaya.tone },
    { system: "Maya", label: `Tono de etapa (${stage.name})`, value: stageCross.centro.tone },
    { system: "Numerologia", label: "Dia personal", value: pd },
    { system: "Numerologia", label: "Dia universal", value: times.diaUniversal.value },
    { system: "Numerologia", label: "Camino de vida", value: num.caminoDeVida.value },
    { system: "Numerologia", label: "Expresion", value: num.expresion.value },
  ];
  // Coincidencias del dia: entre sistemas ("cruce") o dentro de numerologia con un numero natal ("eco").
  const dayCrosses = [];
  const byVal = new Map();
  crossItems.forEach((it) => { if (!byVal.has(it.value)) byVal.set(it.value, []); byVal.get(it.value).push(it); });
  for (const [value, list] of byVal) {
    if (list.length < 2 || !list.some((x) => /del dia|personal|universal/i.test(x.label))) continue;
    const kind = new Set(list.map((x) => x.system)).size > 1 ? "cruce" : "eco";
    dayCrosses.push({ value, list, kind });
  }

  return {
    date: { y, m, d }, dateText: fmtLong({ y, m, d }),
    maya: {
      ...maya, tono: tone, nahualText: nah, modulation: modulation(maya.tone, maya.nahual),
      trecena: tre, lordText: T.SENORES[maya.lord], natal: natalMaya, stage, stageCross, age, nextBday,
      source: "Cholq'ij K'iche' (260 dias), correlacion GMT 584283. Fecha civil local.",
    },
    numbers: { ...times, source: "Numerologia pitagorica, maestros 11/22/33 sin reducir." },
    sky: {
      moon, positions: sky, transits: tr.map((t) => ({ ...t, text: transitText(t) })),
      source: `Astronomy Engine (MIT), geocentrico, zodiaco tropical. Carta natal: casas Placidus, ${P.nacimiento.lugar}. Orbes: conj/opos 3°, trig/cuad 2.5°, sext 2° (Luna x1.5). Calculado para ${now.toLocaleString("es")}.`,
    },
    synthesis: { lines, action, crosses: dayCrosses },
    disclaimer: T.DISCLAIMER,
  };
}

function capital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
export { fmtDate };
