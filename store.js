// Almacenamiento local (solo en este dispositivo) y respaldo en un archivo.
import { validateProfile } from "./engine/profile.js";

const KEY = "mioraculo:v1";
const empty = () => ({ perfil: null, claude: [], diario: [], tiradas: [], biblioteca: [] });

export function load() {
  try {
    return { ...empty(), ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return empty();
  }
}

export function save(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function exportBackup(state) {
  return {
    tipo: "mi-oraculo-respaldo",
    version: 1,
    exportado: new Date().toISOString(),
    perfil: state.perfil,
    datos: { claude: state.claude, diario: state.diario, tiradas: state.tiradas, biblioteca: state.biblioteca },
  };
}

// Acepta un perfil suelto (mi-perfil.json) o un respaldo completo.
export function importFile(state, json) {
  if (json.tipo === "mi-oraculo-perfil") {
    validateProfile(json);
    return { ...state, perfil: json };
  }
  if (json.tipo === "mi-oraculo-respaldo") {
    if (json.perfil) validateProfile(json.perfil);
    return { ...empty(), ...json.datos, perfil: json.perfil };
  }
  throw new Error("Archivo no reconocido. Usa mi-perfil.json o un respaldo de Mi Oraculo.");
}

export async function downloadJson(obj, filename) {
  const text = JSON.stringify(obj, null, 2);
  const mac = window.webkit?.messageHandlers?.save;
  if (mac) { mac.postMessage({ name: filename, text }); return; }
  const file = new File([text], filename, { type: "application/json" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: filename }); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function requestPersistence() {
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
