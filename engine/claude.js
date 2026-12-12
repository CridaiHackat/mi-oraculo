// "Profundizar con Claude": arma un mensaje listo para pegar en la app de Claude.
// Arquitectura lista para una API futura: todo pasa por un "proveedor" con la misma firma.

export function profileSummary(P) {
  const s = P.sintesis || {}, d = P.declarado || {};
  return [
    `Nombre: ${P.nombreCorto || P.nombre}. Nacimiento: ${P.nacimiento.fecha} ${P.nacimiento.hora} (UTC${P.nacimiento.utcOffset}), ${P.nacimiento.lugar}. Vive en ${P.residencia?.lugar || "-"}.`,
    d.maya ? `Maya K'iche': nahual ${d.maya.nahual}, senor de la noche ${d.maya.senorNoche}.` : "",
    d.astrologia ? `Astrologia: Sol ${d.astrologia.sol}, ascendente ${d.astrologia.ascendente}, Luna ${d.astrologia.luna}.` : "",
    d.humanDesign ? `Human Design: ${d.humanDesign.tipo}, autoridad ${d.humanDesign.autoridad}, perfil ${d.humanDesign.perfil}.` : "",
    d.numerologia ? `Numerologia: camino ${d.numerologia.caminoDeVida}, alma ${d.numerologia.alma}, expresion ${d.numerologia.expresion}.` : "",
    s.arquetipo ? `Arquetipo: ${s.arquetipo}. Sombras: ${(s.sombras || []).join(", ")}. Claves: ${(s.claves || []).join(", ")}.` : "",
    s.principio ? `Principio: "${s.principio}". Ancla: "${s.ancla}". Proyecto: ${s.proyecto}.` : "",
  ].filter(Boolean).join("\n");
}

export function dayData(r) {
  return [
    `Fecha: ${r.dateText}.`,
    `Maya: ${r.maya.label} (tono ${r.maya.tone}, trecena de 1 ${r.maya.trecena.name}, posicion ${r.maya.trecena.position}/13, senor G${r.maya.lord}).`,
    `Numeros: dia universal ${r.numbers.diaUniversal.value}, ano personal ${r.numbers.anoPersonal.value}, mes personal ${r.numbers.mesPersonal.value}, dia personal ${r.numbers.diaPersonal.value}.`,
    `Luna: ${r.sky.moon.name} en ${r.sky.moon.sign} (${Math.round(r.sky.moon.illumination * 100)}%).`,
    `Transitos: ${r.sky.transits.map((t) => `${t.text} (orbe ${t.orb.toFixed(1)}°)`).join("; ") || "ninguno dentro de orbe"}.`,
    `Sintesis de la app: ${r.synthesis.lines.join(" ")} Accion: ${r.synthesis.action.text}`,
  ].join("\n");
}

export function buildPrompt({ profile, kind, data, question }) {
  return [
    `Eres un acompanante reflexivo. Lee estos datos (ya calculados por mi app, no los recalcules ni inventes posiciones) y profundiza en la lectura de ${kind}.`,
    "Reglas: lenguaje simbolico para reflexionar, sin predicciones ni fatalismo, sin consejos medicos ni financieros. Indica de que dato sale cada idea. Termina con 1 accion concreta para hoy. Responde en espanol, breve y claro.",
    "",
    "## Mi perfil",
    profileSummary(profile),
    "",
    "## Datos calculados",
    data,
    "",
    "## Mi pregunta",
    question?.trim() || "Que me conviene observar y hacer hoy?",
  ].join("\n");
}

// Proveedor actual: portapapeles. Un proveedor de API futuro implementaria ask(prompt) -> Promise<string>.
export const clipboardProvider = {
  name: "portapapeles",
  async ask(prompt) {
    const mac = globalThis.webkit?.messageHandlers?.copy;
    if (mac) mac.postMessage(prompt);
    else await navigator.clipboard.writeText(prompt);
    return null; // la respuesta la pega el usuario
  },
};
