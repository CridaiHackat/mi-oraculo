import * as store from "./store.js";
import { dayReading, natalOf } from "./engine/reading.js";
import { buildPrompt, dayData, clipboardProvider } from "./engine/claude.js";
import * as T from "./data/texts.js";

export const VERSION = "0.1.0";
let state = store.load();
let viewDate = null; // {y,m,d}; null = hoy

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const today = () => { const n = new Date(); return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() }; };
const iso = ({ y, m, d }) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const parseIso = (s) => { const [y, m, d] = s.split("-").map(Number); return { y, m, d }; };
const sameDay = (a, b) => a.y === b.y && a.m === b.m && a.d === b.d;
const shiftDay = (dt, n) => { const x = new Date(dt.y, dt.m - 1, dt.d + n); return { y: x.getFullYear(), m: x.getMonth() + 1, d: x.getDate() }; };

function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}

function persist() { store.save(state); }

// ---------- Vistas ----------
function viewWelcome() {
  return `
  <h1>Mi Oraculo</h1>
  <p class="sub">Autoconocimiento y oraculo personal. Tus datos se quedan en este dispositivo.</p>
  <div class="card">
    <h2>Empezar</h2>
    <p>Importa tu archivo <b>mi-perfil.json</b> (o un respaldo) una sola vez.</p>
    <div class="row"><button class="btn-primary" data-act="import">Importar archivo</button></div>
  </div>`;
}

function numChip(key, label, obj) {
  return `<button class="chip" data-num="${key}"><span class="n">${obj.value}</span><span class="l">${label}</span></button>`;
}

// Recordatorio de respaldo: si nunca se exporto o hace mas de 14 dias.
function backupReminder() {
  const last = state.ultimoRespaldo ? new Date(state.ultimoRespaldo) : null;
  const days = last ? Math.floor((Date.now() - last) / 86400000) : null;
  if (days !== null && days < 14) return "";
  return `<div class="card" style="border-color:#3d3420"><p class="sub">${last ? `Tu ultimo respaldo fue hace ${days} dias.` : "Aun no has hecho respaldo."} Tus datos solo viven en este telefono.</p><button data-act="export">Exportar respaldo</button></div>`;
}

function viewHoy() {
  const P = state.perfil;
  const t = today();
  const dt = viewDate || t;
  const isToday = sameDay(dt, t);
  const r = dayReading(P, dt.y, dt.m, dt.d, isToday ? new Date() : undefined);
  window.__reading = r;
  const mz = r.maya, nb = r.numbers, sk = r.sky, sy = r.synthesis;
  const saved = state.claude.filter((c) => c.fecha === iso(dt));
  const steps = (o) => esc(o.steps.join("\n"));
  const numDetail = (k, label, o) => `<div class="steps" data-steps="${k}" hidden><b>${label}</b>\n${steps(o)}\n\n${esc(T.NUMEROS[o.value].clave)}: ${esc(T.NUMEROS[o.value].luz)}.</div>`;

  return `
  <div class="datebar">
    <button data-act="prev" aria-label="Dia anterior">&lsaquo;</button>
    <div style="text-align:center">
      <h1 style="margin:0">${isToday ? "Hoy" : esc(r.dateText)}</h1>
      <input type="date" value="${iso(dt)}" data-act="date" aria-label="Elegir fecha">
    </div>
    <button data-act="next" aria-label="Dia siguiente">&rsaquo;</button>
  </div>
  ${isToday ? "" : `<div class="row" style="justify-content:center;margin-top:6px"><button data-act="today">Volver a hoy</button></div>`}

  ${backupReminder()}
  <section class="card">
    <h2>Sintesis</h2>
    <div class="lines">${sy.lines.map((l) => `<p>${esc(l)}</p>`).join("")}</div>
    <div class="action"><b>Accion:</b> ${esc(sy.action.text)}<div class="src">${esc(sy.action.source)}</div></div>
    ${sy.crosses.length ? `<p class="sub" style="margin-top:10px">${sy.crosses.map((c) => `${c.kind === "cruce" ? "Cruce" : "Eco"} del ${c.value}: ${c.list.map((x) => esc(x.label)).join(" = ")}`).join("<br>")}</p>` : ""}
    <div class="row" style="margin-top:10px"><button data-act="claude">Profundizar con Claude</button></div>
  </section>

  <section class="card">
    <h2>Maya</h2>
    <div class="big">${esc(mz.label)}</div>
    <p class="sub">Trecena de 1 ${esc(mz.trecena.name)}, dia ${mz.trecena.position} de 13 · Senor de la noche G${mz.lord}</p>
    <details><summary>Detalle</summary><div class="detail">
      <p><b>Tono ${mz.tone}:</b> ${esc(mz.tono.idea)} <i>${esc(mz.tono.pregunta)}</i></p>
      <p><b>${esc(mz.nahual)}:</b> ${esc(mz.nahualText.tema)}. Luz: ${esc(mz.nahualText.luz)}. Sombra: ${esc(mz.nahualText.sombra)}.</p>
      <p>${esc(mz.modulation)}</p>
      <p><b>Tu nahual:</b> ${esc(mz.natal.label)}. <b>Etapa:</b> ${esc(mz.stage.name)} (${mz.age} anos): centro ${esc(mz.stageCross.centro.label)}, femenino ${esc(mz.stageCross.femenino.label)}, masculino ${esc(mz.stageCross.masculino.label)}.</p>
      <p><b>Proximo cumpleanos maya:</b> ${mz.nextBday.daysAway === 0 ? "hoy" : `${mz.nextBday.date.d}/${mz.nextBday.date.m}/${mz.nextBday.date.y} (en ${mz.nextBday.daysAway} dias)`}.</p>
      <p>${esc(mz.lordText)} <span class="sub">${esc(T.SENORES_NOTA)}</span></p>
      <p class="sub">Trecena: ${mz.trecena.days.map((d) => d.tone === mz.tone ? `<b>${esc(d.label)}</b>` : esc(d.label)).join(" · ")}</p>
    </div></details>
    <div class="src">${esc(mz.source)}</div>
  </section>

  <section class="card">
    <h2>Numerologia del dia</h2>
    <div class="chips">
      ${numChip("diaUniversal", "dia universal", nb.diaUniversal)}
      ${numChip("diaPersonal", "dia personal", nb.diaPersonal)}
      ${numChip("mesPersonal", "mes personal", nb.mesPersonal)}
      ${numChip("anoPersonal", "ano personal", nb.anoPersonal)}
    </div>
    ${numDetail("diaUniversal", "Dia universal", nb.diaUniversal)}
    ${numDetail("diaPersonal", "Dia personal", nb.diaPersonal)}
    ${numDetail("mesPersonal", "Mes personal", nb.mesPersonal)}
    ${numDetail("anoPersonal", "Ano personal", nb.anoPersonal)}
    <p class="sub" style="margin-top:8px">Toca un numero para ver el calculo. Mes universal ${nb.mesUniversal.value}, ano universal ${nb.anoUniversal.value}.</p>
    <div class="src">${esc(nb.source)}</div>
  </section>

  <section class="card">
    <h2>Cielo</h2>
    <p class="big">${esc(sk.moon.name)} en ${esc(sk.moon.sign)}</p>
    <p class="sub">Luna ${esc(sk.moon.text)} · ${Math.round(sk.moon.illumination * 100)}% iluminada. ${esc(T.FASES[sk.moon.name])}</p>
    <ul class="clean">${sk.transits.map((x) => `<li>${esc(x.text)} <span class="tag">orbe ${x.orb.toFixed(1)}°</span></li>`).join("") || "<li>Sin transitos mayores dentro de orbe.</li>"}</ul>
    <details><summary>Posiciones de hoy</summary><div class="detail"><ul class="clean">
      ${sk.positions.map((p) => `<li>${esc(p.name)}: ${esc(p.text)}${p.retro && p.key !== "nodo" ? " <span class='tag'>retrogrado</span>" : ""}</li>`).join("")}
    </ul></div></details>
    <div class="src">${esc(sk.source)}</div>
  </section>

  ${saved.length ? `<section class="card"><h2>Guardado de este dia</h2>${saved.map((c) => `
    <details><summary>${esc(c.titulo || "Respuesta de Claude")} · ${new Date(c.creado).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}</summary>
      <div class="saved">${c.pregunta ? `<p class="sub">${esc(c.pregunta)}</p>` : ""}${esc(c.respuesta)}</div>
      <button data-del="${c.id}" style="margin-top:8px">Borrar</button>
    </details>`).join("")}</section>` : ""}

  <p class="src" style="text-align:center">${esc(r.disclaimer)}</p>`;
}

function viewAjustes() {
  const P = state.perfil;
  let check = "";
  if (P) {
    const { chart, num, birth } = natalOf(P);
    const g = (k) => chart.positions.find((p) => p.key === k);
    check = `<ul class="clean">
      <li>Sol ${esc(g("sol").text)}, casa ${["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"][g("sol").house - 1]}</li>
      <li>Luna ${esc(g("luna").text)}</li><li>Ascendente ${esc(chart.asc.text)}</li>
      <li>Camino ${num.caminoDeVida.value}, alma ${num.alma.value}, personalidad ${num.personalidad.value}, expresion ${num.expresion.value}</li>
    </ul>`;
  }
  return `
  <h1>Ajustes</h1>
  <section class="card">
    <h2>Perfil</h2>
    ${P ? `<p>${esc(P.nombre)}</p><p class="sub">${esc(P.nacimiento.fecha)} ${esc(P.nacimiento.hora)}, ${esc(P.nacimiento.lugar)}</p>
      <details><summary>Calculo de control</summary><div class="detail">${check}</div></details>` : `<p class="sub">Sin perfil.</p>`}
  </section>
  <section class="card">
    <h2>Respaldo</h2>
    <p class="sub">Todo vive solo en este dispositivo. Exporta un archivo de vez en cuando y guardalo donde quieras.</p>
    <div class="row">
      <button class="btn-primary" data-act="export">Exportar todo</button>
      <button data-act="import">Importar archivo</button>
    </div>
  </section>
  <section class="card">
    <h2>Borrar</h2>
    <p class="sub">Elimina todos los datos de este dispositivo. Exporta antes.</p>
    <button data-act="wipe">Borrar todo</button>
  </section>
  <p class="src" style="text-align:center">Mi Oraculo ${VERSION} · Astronomy Engine (MIT) · funciona sin internet</p>`;
}

// ---------- Dialogo Claude ----------
function openClaude() {
  const r = window.__reading;
  const dlg = $("#dlg");
  dlg.innerHTML = `
    <h2>Profundizar con Claude</h2>
    <p class="sub">1. Escribe tu pregunta (opcional). 2. Copia el mensaje y pegalo en la app de Claude. 3. Pega aqui la respuesta y guardala.</p>
    <textarea id="q" placeholder="Mi pregunta para hoy..."></textarea>
    <div class="row" style="margin:8px 0"><button class="btn-primary" id="copy">Copiar mensaje</button><button id="close">Cerrar</button></div>
    <textarea id="resp" placeholder="Pega aqui la respuesta de Claude"></textarea>
    <div class="row" style="margin-top:8px"><button id="savec">Guardar respuesta</button></div>`;
  dlg.showModal();
  $("#close", dlg).onclick = () => dlg.close();
  $("#copy", dlg).onclick = async () => {
    const prompt = buildPrompt({ profile: state.perfil, kind: `hoy (${r.dateText})`, data: dayData(r), question: $("#q", dlg).value });
    try { await clipboardProvider.ask(prompt); toast("Mensaje copiado. Pegalo en Claude."); }
    catch { $("#resp", dlg).value = prompt; toast("No pude copiar: el mensaje quedo abajo para copiarlo a mano."); }
  };
  $("#savec", dlg).onclick = () => {
    const txt = $("#resp", dlg).value.trim();
    if (!txt) return toast("Pega primero la respuesta.");
    state.claude.push({ id: crypto.randomUUID(), fecha: iso(r.date), tipo: "hoy", titulo: "Claude sobre el dia", pregunta: $("#q", dlg).value.trim(), respuesta: txt, creado: new Date().toISOString() });
    persist(); dlg.close(); render(); toast("Guardado.");
  };
}

// ---------- Acciones ----------
async function doImport() {
  const inp = document.createElement("input");
  inp.type = "file"; inp.accept = "application/json,.json";
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    try {
      const json = JSON.parse(await f.text());
      state = store.importFile(state, json);
      persist(); store.requestPersistence();
      location.hash = "#hoy"; render(); toast("Importado.");
    } catch (e) { toast(e.message || "No pude leer el archivo."); }
  };
  inp.click();
}

function route() { return (location.hash || "#hoy").slice(1); }

function render() {
  const r = route();
  const main = $("#main");
  if (!state.perfil && r !== "ajustes") main.innerHTML = viewWelcome();
  else if (r === "ajustes") main.innerHTML = viewAjustes();
  else main.innerHTML = viewHoy();
  document.querySelectorAll("nav.tabs a").forEach((a) => a.classList.toggle("on", a.getAttribute("href") === `#${r}`));
  window.scrollTo(0, 0);
}

document.addEventListener("click", async (e) => {
  const num = e.target.closest("[data-num]");
  if (num) {
    const k = num.dataset.num;
    document.querySelectorAll("[data-steps]").forEach((el) => { el.hidden = el.dataset.steps !== k || !el.hidden; });
    document.querySelectorAll("[data-num]").forEach((el) => el.classList.toggle("on", el.dataset.num === k && !$(`[data-steps="${k}"]`).hidden));
    return;
  }
  const del = e.target.closest("[data-del]");
  if (del) { state.claude = state.claude.filter((c) => c.id !== del.dataset.del); persist(); render(); return; }
  const act = e.target.closest("[data-act]")?.dataset.act;
  if (!act) return;
  const cur = viewDate || today();
  if (act === "prev") { viewDate = shiftDay(cur, -1); render(); }
  if (act === "next") { viewDate = shiftDay(cur, 1); render(); }
  if (act === "today") { viewDate = null; render(); }
  if (act === "import") doImport();
  if (act === "export") {
    await store.downloadJson(store.exportBackup(state), `mi-oraculo-respaldo-${iso(today())}.json`);
    state.ultimoRespaldo = new Date().toISOString(); persist(); render();
  }
  if (act === "claude") openClaude();
  if (act === "wipe") {
    const b = e.target.closest("button");
    if (b.dataset.confirm) { localStorage.clear(); state = store.load(); location.hash = "#hoy"; render(); toast("Datos borrados."); }
    else { b.dataset.confirm = "1"; b.textContent = "Toca otra vez para confirmar"; }
  }
});

document.addEventListener("change", (e) => {
  if (e.target.dataset.act === "date" && e.target.value) { viewDate = parseIso(e.target.value); render(); }
});

window.addEventListener("hashchange", render);
// Si la app queda abierta y cambia el dia, refrescar al volver.
document.addEventListener("visibilitychange", () => { if (!document.hidden && !viewDate) render(); });

if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
render();
