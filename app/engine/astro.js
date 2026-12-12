// Astronomia y astrologia occidental (tropical, casas Placidus).
// Todas las posiciones salen de Astronomy Engine (MIT), geocentricas, eclipitica verdadera de fecha.
import * as A from "../vendor/astronomy.js";

export const SIGNS = ["Aries", "Tauro", "Geminis", "Cancer", "Leo", "Virgo", "Libra", "Escorpio",
  "Sagitario", "Capricornio", "Acuario", "Piscis"];

export const BODIES = [
  { key: "sol", name: "Sol", body: A.Body.Sun, weight: 3 },
  { key: "luna", name: "Luna", body: A.Body.Moon, weight: 2 },
  { key: "mercurio", name: "Mercurio", body: A.Body.Mercury, weight: 1 },
  { key: "venus", name: "Venus", body: A.Body.Venus, weight: 1 },
  { key: "marte", name: "Marte", body: A.Body.Mars, weight: 1.5 },
  { key: "jupiter", name: "Jupiter", body: A.Body.Jupiter, weight: 2 },
  { key: "saturno", name: "Saturno", body: A.Body.Saturn, weight: 2.5 },
  { key: "urano", name: "Urano", body: A.Body.Uranus, weight: 2.5 },
  { key: "neptuno", name: "Neptuno", body: A.Body.Neptune, weight: 2.5 },
  { key: "pluton", name: "Pluton", body: A.Body.Pluto, weight: 2.5 },
];

const D2R = Math.PI / 180, R2D = 180 / Math.PI;
export const norm = (x) => ((x % 360) + 360) % 360;
const sind = (x) => Math.sin(x * D2R), cosd = (x) => Math.cos(x * D2R), tand = (x) => Math.tan(x * D2R);

export function signOf(lon) {
  const l = norm(lon);
  const i = Math.floor(l / 30);
  const inSign = l - i * 30;
  const deg = Math.floor(inSign);
  const min = Math.floor((inSign - deg) * 60);
  return { index: i, sign: SIGNS[i], deg, min, text: `${deg}°${String(min).padStart(2, "0")}' ${SIGNS[i]}` };
}

// Fecha UTC a partir de fecha/hora local y desfase horario en horas (ej. -5).
export function utcFromLocal(y, m, d, hh, mm, offsetHours) {
  return new Date(Date.UTC(y, m - 1, d, hh, mm) - offsetHours * 3600000);
}

export function eclipticLon(body, date) {
  const t = A.MakeTime(date);
  return norm(A.Ecliptic(A.GeoVector(body, t, true)).elon);
}

// Nodo lunar verdadero (osculante): interseccion del plano orbital instantaneo con la ecliptica.
export function trueNode(date) {
  const t0 = A.MakeTime(date);
  const dt = 1 / 24;
  const p = (t) => { const e = A.Ecliptic(A.GeoVector(A.Body.Moon, t, true)); return e.vec; };
  const r = p(t0);
  const a = p(t0.AddDays(-dt)), b = p(t0.AddDays(dt));
  const v = { x: (b.x - a.x) / (2 * dt), y: (b.y - a.y) / (2 * dt), z: (b.z - a.z) / (2 * dt) };
  const hx = r.y * v.z - r.z * v.y;
  const hy = r.z * v.x - r.x * v.z;
  return norm(Math.atan2(hx, -hy) * R2D);
}

export function positions(date) {
  const out = BODIES.map((b) => {
    const lon = eclipticLon(b.body, date);
    const before = eclipticLon(b.body, new Date(date.getTime() - 43200000));
    const after = eclipticLon(b.body, new Date(date.getTime() + 43200000));
    let speed = after - before;
    if (speed > 180) speed -= 360;
    if (speed < -180) speed += 360;
    return { key: b.key, name: b.name, weight: b.weight, lon, speed, retro: speed < 0, ...signOf(lon) };
  });
  const n = trueNode(date);
  out.push({ key: "nodo", name: "Nodo Norte", weight: 1, lon: n, speed: 0, retro: true, ...signOf(n) });
  return out;
}

export function obliquity(date) {
  return A.e_tilt(A.MakeTime(date)).tobl;
}

// Angulos: RAMC, ascendente y medio cielo.
export function angles(date, lat, lon) {
  const t = A.MakeTime(date);
  const gast = A.SiderealTime(t); // horas
  const ramc = norm(gast * 15 + lon);
  const eps = obliquity(date);
  const asc = norm(Math.atan2(cosd(ramc), -(sind(ramc) * cosd(eps) + tand(lat) * sind(eps))) * R2D);
  const mc = norm(Math.atan2(sind(ramc), cosd(ramc) * cosd(eps)) * R2D);
  return { ramc, eps, asc, mc, gast };
}

// Casas Placidus por iteracion de semiarcos.
export function placidus(date, lat, lon) {
  const { ramc, eps, asc, mc } = angles(date, lat, lon);
  const lonFromRA = (ra) => norm(Math.atan2(sind(ra), cosd(ra) * cosd(eps)) * R2D);
  const cusp = (frac, diurnal) => {
    let l = lonFromRA(ramc + (diurnal ? 30 * frac * 3 : 180 - 30 * frac * 3));
    for (let i = 0; i < 50; i++) {
      const dec = Math.asin(sind(eps) * sind(l)) * R2D;
      const x = tand(lat) * tand(dec);
      const ad = Math.asin(Math.max(-1, Math.min(1, x))) * R2D;
      const ra = diurnal ? ramc + frac * (90 + ad) : ramc + 180 - frac * (90 - ad);
      const nl = lonFromRA(ra);
      if (Math.abs(nl - l) < 1e-7) { l = nl; break; }
      l = nl;
    }
    return l;
  };
  const c = new Array(13);
  c[10] = mc; c[1] = asc;
  c[11] = cusp(1 / 3, true);
  c[12] = cusp(2 / 3, true);
  c[2] = cusp(2 / 3, false);
  c[3] = cusp(1 / 3, false);
  c[4] = norm(mc + 180); c[7] = norm(asc + 180);
  c[5] = norm(c[11] + 180); c[6] = norm(c[12] + 180);
  c[8] = norm(c[2] + 180); c[9] = norm(c[3] + 180);
  return { cusps: c.slice(1), asc, mc, ramc, eps, system: "Placidus" };
}

export function houseOf(lon, cusps) {
  for (let i = 0; i < 12; i++) {
    const a = cusps[i], b = cusps[(i + 1) % 12];
    const span = norm(b - a);
    if (norm(lon - a) < span) return i + 1;
  }
  return 12;
}

export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

export function natalChart(date, lat, lon) {
  const pos = positions(date);
  const h = placidus(date, lat, lon);
  pos.forEach((p) => { p.house = houseOf(p.lon, h.cusps); });
  return { date, lat, lon, positions: pos, houses: h, asc: { lon: h.asc, ...signOf(h.asc) }, mc: { lon: h.mc, ...signOf(h.mc) } };
}

// Aspectos mayores.
export const ASPECTS = [
  { key: "conj", name: "conjuncion", angle: 0, orb: 3 },
  { key: "opos", name: "oposicion", angle: 180, orb: 3 },
  { key: "trig", name: "trigono", angle: 120, orb: 2.5 },
  { key: "cuad", name: "cuadratura", angle: 90, orb: 2.5 },
  { key: "sext", name: "sextil", angle: 60, orb: 2 },
];

// Transitos de hoy sobre los puntos natales. Orbes cortos para quedarse con lo que esta activo.
export function transits(nowPositions, natal) {
  const targets = [...natal.positions.filter((p) => p.key !== "nodo"),
    { key: "asc", name: "Ascendente", lon: natal.asc.lon, weight: 3 },
    { key: "mc", name: "Medio Cielo", lon: natal.mc.lon, weight: 2.5 }];
  // Puntos personales pesan mas como receptores; planetas lentos natales pesan poco (son generacionales).
  const RECV = { sol: 3, luna: 3, mercurio: 2, venus: 2, marte: 2, jupiter: 1, saturno: 1.2, urano: 0.5, neptuno: 0.5, pluton: 0.5, asc: 3, mc: 2.5 };
  const out = [];
  for (const t of nowPositions) {
    if (t.key === "nodo") continue;
    const isMoon = t.key === "luna";
    for (const n of targets) {
      let diff = Math.abs(norm(t.lon - n.lon));
      if (diff > 180) diff = 360 - diff;
      for (const a of ASPECTS) {
        const orb = isMoon ? a.orb * 1.5 : a.orb;
        const delta = Math.abs(diff - a.angle);
        if (delta <= orb) {
          const same = t.key === n.key ? 0.3 : 1;
          const score = (t.weight + (RECV[n.key] ?? 1)) * (1 - delta / orb) * (isMoon ? 0.6 : 1) * same;
          out.push({ transit: t, natal: n, aspect: a, orb: delta, score });
        }
      }
    }
  }
  return out.sort((a, b) => b.score - a.score);
}

const PHASES = [
  [0, "Luna nueva"], [22.5, "Creciente"], [67.5, "Cuarto creciente"], [112.5, "Gibosa creciente"],
  [157.5, "Luna llena"], [202.5, "Gibosa menguante"], [247.5, "Cuarto menguante"], [292.5, "Menguante"], [337.5, "Luna nueva"],
];

export function moonInfo(date) {
  const angle = A.MoonPhase(A.MakeTime(date));
  let name = PHASES[0][1];
  for (const [a, n] of PHASES) if (angle >= a) name = n;
  const illum = (1 - Math.cos(angle * D2R)) / 2;
  const lon = eclipticLon(A.Body.Moon, date);
  return { angle, name, illumination: illum, waxing: angle < 180, lon, ...signOf(lon) };
}

// Proximas fases principales.
export function nextPhases(date, n = 4) {
  const out = [];
  let mq = A.SearchMoonQuarter(A.MakeTime(date));
  const names = ["Luna nueva", "Cuarto creciente", "Luna llena", "Cuarto menguante"];
  for (let i = 0; i < n; i++) {
    out.push({ name: names[mq.quarter], date: mq.time.date });
    mq = A.NextMoonQuarter(mq);
  }
  return out;
}

// ---------- Astrocartografia ----------
// Lineas "in mundo": usa ascension recta y declinacion de fecha (no la longitud ecliptica).
export function equatorial(body, date) {
  const t = A.MakeTime(date);
  const v = A.GeoVector(body, t, true);
  const eqd = A.RotateVector(A.Rotation_EQJ_EQD(t), v);
  const eq = A.EquatorFromVector(eqd);
  return { ra: eq.ra * 15, dec: eq.dec };
}

const wrapLon = (x) => { let l = norm(x + 180) - 180; return l; };

export function acgLines(date, step = 1) {
  const t = A.MakeTime(date);
  const gst = A.SiderealTime(t) * 15;
  return BODIES.map((b) => {
    const { ra, dec } = equatorial(b.body, date);
    const mcLon = wrapLon(ra - gst);
    const icLon = wrapLon(ra - gst + 180);
    const ac = [], dc = [];
    for (let lat = -80; lat <= 80; lat += step) {
      const x = -tand(lat) * tand(dec);
      if (Math.abs(x) > 1) continue;
      const h0 = Math.acos(x) * R2D; // semiarco diurno
      ac.push([lat, wrapLon(ra - h0 - gst)]);
      dc.push([lat, wrapLon(ra + h0 - gst)]);
    }
    return { key: b.key, name: b.name, ra, dec, mcLon, icLon, ac, dc };
  });
}

// Longitud de la linea AC o DC de un planeta a una latitud dada.
export function acdcLonAt(line, kind, lat, date) {
  const t = A.MakeTime(date);
  const gst = A.SiderealTime(t) * 15;
  const x = -tand(lat) * tand(line.dec);
  if (Math.abs(x) > 1) return null;
  const h0 = Math.acos(x) * R2D;
  return wrapLon(kind === "AC" ? line.ra - h0 - gst : line.ra + h0 - gst);
}

// Cruces entre una linea vertical (MC/IC) y una curva (AC/DC): latitud donde coinciden.
export function crossings(lines, date) {
  const out = [];
  for (const v of lines) {
    for (const [vk, vlon] of [["MC", v.mcLon], ["IC", v.icLon]]) {
      for (const c of lines) {
        if (c === v) continue;
        for (const ck of ["AC", "DC"]) {
          let prev = null;
          for (let lat = -75; lat <= 75; lat += 0.25) {
            const l = acdcLonAt(c, ck, lat, date);
            if (l === null) { prev = null; continue; }
            const d = wrapLon(l - vlon);
            if (prev && Math.sign(d) !== Math.sign(prev.d) && Math.abs(d - prev.d) < 20) {
              const f = prev.d / (prev.d - d);
              const clat = prev.lat + f * 0.25;
              out.push({ a: `${v.name} ${vk}`, b: `${c.name} ${ck}`, lat: clat, lon: vlon });
            }
            prev = { lat, d };
          }
        }
      }
    }
  }
  return out;
}

// Distancia aproximada en km entre dos puntos.
export function distanceKm(lat1, lon1, lat2, lon2) {
  const dlat = (lat2 - lat1) * D2R, dlon = (lon2 - lon1) * D2R;
  const a = Math.sin(dlat / 2) ** 2 + cosd(lat1) * cosd(lat2) * Math.sin(dlon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

// Lineas que pasan cerca de un lugar (en km a lo largo del paralelo).
export function linesNear(lines, lat, lon, date, maxKm = 700) {
  const out = [];
  const kmPerDeg = 111.32 * cosd(lat);
  for (const l of lines) {
    const cands = [["MC", l.mcLon], ["IC", l.icLon], ["AC", acdcLonAt(l, "AC", lat, date)], ["DC", acdcLonAt(l, "DC", lat, date)]];
    for (const [k, ll] of cands) {
      if (ll === null) continue;
      const km = Math.abs(wrapLon(ll - lon)) * kmPerDeg;
      if (km <= maxKm) out.push({ planet: l.key, name: l.name, angle: k, km: Math.round(km), lineLon: ll });
    }
  }
  return out.sort((a, b) => a.km - b.km);
}
