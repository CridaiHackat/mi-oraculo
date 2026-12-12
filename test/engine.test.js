// Pruebas del motor que no dependen de datos personales.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as M from "../app/engine/maya.js";
import * as N from "../app/engine/numerology.js";
import * as S from "../app/engine/astro.js";
import * as H from "../app/engine/hd.js";
import * as A from "../app/vendor/astronomy.js";

test("maya: fecha era GMT 584283 es 4 Ajaw, senor G9", () => {
  const r = M.fromCount(0);
  assert.equal(r.label, "4 Ajpu");
  assert.equal(r.lord, 9);
});

test("maya: fechas obligatorias", () => {
  assert.equal(M.mayaDay(2026, 10, 13).label, "4 K'at");
  assert.equal(M.mayaDay(2026, 12, 12).label, "12 K'at");
  assert.equal(M.mayaDay(2027, 6, 30).label, "4 K'at");
});

test("maya: 21 dic 2012 (13.0.0.0.0) es 4 Ajpu en GMT 584283", () => {
  assert.equal(M.mayaDay(2012, 12, 21).label, "4 Ajpu");
});

test("maya: ciclo de 260 dias y trecena", () => {
  const a = M.mayaDay(2026, 10, 13), b = M.mayaDay(2027, 6, 30);
  assert.equal(b.jdn - a.jdn, 260);
  const t = M.trecena(2026, 12, 12);
  assert.equal(t.position, 12);
  assert.equal(t.days.length, 13);
  assert.equal(t.days[0].tone, 1);
  assert.equal(t.days[11].label, "12 K'at");
  assert.equal(t.name, "Aj"); // 1 Aj abre la trecena (K'at menos 11 posiciones)
});

test("maya: jdn ida y vuelta", () => {
  for (const [y, m, d] of [[2000, 1, 1], [1996, 2, 29], [2026, 12, 31]]) {
    assert.deepEqual(M.fromJdn(M.jdn(y, m, d)), { y, m, d });
  }
});

test("numerologia: maestros no se reducen", () => {
  assert.equal(N.reduce(29).value, 11);
  assert.equal(N.reduce(22).value, 22);
  assert.equal(N.reduce(38).value, 11);
  assert.equal(N.reduce(32).value, 5);
});

test("numerologia: dia universal 12 dic 2026 = 7", () => {
  assert.equal(N.universalDay(2026, 12, 12).value, 7);
  assert.equal(N.universalYear(2026).value, 1);
});

test("astro: equinoccio de marzo 2026, Sol en 0° Aries", () => {
  const d = new Date(Date.UTC(2026, 2, 20, 14, 46));
  const lon = S.eclipticLon(A.Body.Sun, d);
  assert.ok(Math.min(lon, 360 - lon) < 0.05, `lon=${lon}`);
});

test("astro: ASC y MC separados ~90° en el ecuador", () => {
  // Con latitud 0 el ascendente esta a 90° del RAMC proyectado: basta ver que MC y ASC difieren ~90° cerca del equinoccio.
  const d = new Date(Date.UTC(2026, 2, 20, 12, 0));
  const a = S.angles(d, 0, 0);
  const diff = S.norm(a.asc - a.mc);
  assert.ok(diff > 66 && diff < 114, `diff=${diff}`);
});

test("astro: fase lunar luna llena 3 mar 2026 (eclipse total)", () => {
  const m = S.moonInfo(new Date(Date.UTC(2026, 2, 3, 11, 38)));
  assert.equal(m.name, "Luna llena");
  assert.ok(m.illumination > 0.99);
});

test("hd: rueda de 64 puertas sin repetir", () => {
  assert.equal(new Set(H.WHEEL).size, 64);
  assert.equal(H.gateOf(302.01).gate, 41);
  assert.equal(H.gateOf(301.99).gate, 60);
});
