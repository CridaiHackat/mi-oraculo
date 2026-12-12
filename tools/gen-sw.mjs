// Genera app/sw.js con la lista de archivos a guardar para uso sin internet.
import fs from "node:fs";
import path from "node:path";
const root = new URL("../app/", import.meta.url).pathname;
const files = [];
const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else files.push(path.relative(root, p)); } };
walk(root);
const list = ["./", ...files.filter((f) => f !== "sw.js").sort().map((f) => `./${f}`)];
const hash = (await import("node:crypto")).createHash("sha1");
for (const f of files.filter((f) => f !== "sw.js")) hash.update(fs.readFileSync(path.join(root, f)));
const version = hash.digest("hex").slice(0, 10);
fs.writeFileSync(path.join(root, "sw.js"), `// Generado por tools/gen-sw.mjs. No editar a mano.
const CACHE = "mioraculo-${version}";
const FILES = ${JSON.stringify(list, null, 2)};
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).catch(() => caches.match("./"))));
});
`);
console.log("sw.js", version, list.length, "archivos");
