// Chequeo de privacidad antes de cada push: falla si algun archivo versionado contiene datos personales.
// Lee los terminos a bloquear de mi-perfil.json (que nunca se versiona) y revisa los archivos que git va a subir.
import fs from "node:fs";
import { execSync } from "node:child_process";
const root = new URL("../", import.meta.url).pathname;
const perfilPath = process.env.MI_PERFIL || `${root}mi-perfil.json`;
const files = execSync("git ls-files", { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean);
const bad = [];
const forbiddenFiles = [/mi-perfil.*\.json$/i, /respaldo.*\.json$/i, /personal\.test\.js$/];
for (const f of files) if (forbiddenFiles.some((r) => r.test(f))) bad.push(`archivo prohibido: ${f}`);
if (fs.existsSync(perfilPath)) {
  const P = JSON.parse(fs.readFileSync(perfilPath, "utf8"));
  const terms = [...P.nombre.split(/\s+/).filter((w) => w.length > 3), P.nacimiento.fecha, P.nacimiento.hora,
    String(P.nacimiento.lat), String(P.nacimiento.lon), P.sintesis?.ancla, P.sintesis?.principio, P.sintesis?.arquetipo].filter(Boolean);
  for (const f of files) {
    const txt = fs.readFileSync(`${root}${f}`, "utf8").toLowerCase();
    for (const t of terms) if (txt.includes(t.toLowerCase())) bad.push(`${f} contiene "${t}"`);
  }
} else {
  bad.push("No encuentro mi-perfil.json para comparar; define MI_PERFIL.");
}
if (bad.length) { console.error("BLOQUEADO por privacidad:\n" + bad.join("\n")); process.exit(1); }
console.log(`Privacidad OK (${files.length} archivos revisados).`);
