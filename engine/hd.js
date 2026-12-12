// Human Design: puertas a partir de longitudes eclipticas tropicales.
// La rueda empieza con la puerta 41 en 302° (2° de Acuario); cada puerta mide 5.625° y tiene 6 lineas.
import * as S from "./astro.js";
import * as A from "../vendor/astronomy.js";

export const WHEEL = [41, 19, 13, 49, 30, 55, 37, 63, 22, 36, 25, 17, 21, 51, 42, 3, 27, 24, 2, 23, 8, 20, 16, 35,
  45, 12, 15, 52, 39, 53, 62, 56, 31, 33, 7, 4, 29, 59, 40, 64, 47, 6, 46, 18, 48, 57, 32, 50, 28, 44, 1, 43, 14, 34,
  9, 5, 26, 11, 10, 58, 38, 54, 61, 60];

export const CHANNELS = [[1, 8], [2, 14], [3, 60], [4, 63], [5, 15], [6, 59], [7, 31], [9, 52], [10, 20], [10, 34],
  [10, 57], [11, 56], [12, 22], [13, 33], [16, 48], [17, 62], [18, 58], [19, 49], [20, 34], [20, 57], [21, 45],
  [23, 43], [24, 61], [25, 51], [26, 44], [27, 50], [28, 38], [29, 46], [30, 41], [32, 54], [34, 57], [35, 36],
  [37, 40], [39, 55], [42, 53], [47, 64]];

export function gateOf(lon) {
  const x = S.norm(lon - 302);
  const i = Math.floor(x / 5.625);
  const line = Math.floor((x - i * 5.625) / (5.625 / 6)) + 1;
  return { gate: WHEEL[i], line };
}

// Fecha de diseno: cuando el Sol estaba 88° antes de su posicion natal.
export function designDate(birthDate) {
  const sun = S.eclipticLon(A.Body.Sun, birthDate);
  const target = S.norm(sun - 88);
  const start = A.MakeTime(new Date(birthDate.getTime() - 100 * 86400000));
  const r = A.SearchSunLongitude(target, start, 20);
  return r.date;
}

function activations(date) {
  const pos = S.positions(date);
  const out = [];
  for (const p of pos) {
    const name = p.key === "nodo" ? "Nodo Norte" : p.name;
    out.push({ key: p.key, name, ...gateOf(p.lon), lon: p.lon });
    if (p.key === "sol") out.push({ key: "tierra", name: "Tierra", ...gateOf(p.lon + 180), lon: S.norm(p.lon + 180) });
    if (p.key === "nodo") out.push({ key: "nodoS", name: "Nodo Sur", ...gateOf(p.lon + 180), lon: S.norm(p.lon + 180) });
  }
  return out;
}

export function chart(birthDate) {
  const dd = designDate(birthDate);
  const personality = activations(birthDate);
  const design = activations(dd);
  const gates = [...new Set([...personality, ...design].map((a) => a.gate))].sort((a, b) => a - b);
  const channels = CHANNELS.filter(([a, b]) => gates.includes(a) && gates.includes(b));
  const ps = personality.find((a) => a.key === "sol"), pe = personality.find((a) => a.key === "tierra");
  const ds = design.find((a) => a.key === "sol"), de = design.find((a) => a.key === "tierra");
  return {
    designDate: dd, personality, design, gates, channels,
    profile: `${ps.line}/${ds.line}`,
    cross: `${ps.gate}/${pe.gate} | ${ds.gate}/${de.gate}`,
  };
}
