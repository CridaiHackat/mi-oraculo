# Mi Oraculo

PWA personal de autoconocimiento (calendario maya K'iche' GMT 584283, numerologia pitagorica, astrologia con Astronomy Engine). Funciona sin internet y guarda todo solo en el dispositivo.

La app publicada sale vacia: el perfil se importa desde un archivo local que nunca se versiona.

- `app/`: la app (sin build). `node tools/gen-sw.mjs` regenera el service worker.
- `npm test`: pruebas del motor.
- `node tools/check-privacy.mjs`: revisa que ningun archivo versionado contenga datos personales (corre en el hook pre-push).

Astronomy Engine: MIT, (c) Don Cross.
