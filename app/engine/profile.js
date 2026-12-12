// Lectura del perfil importado (mi-perfil.json) a datos que usa el motor.
import { utcFromLocal } from "./astro.js";

export function birthOf(P) {
  const [y, m, d] = P.nacimiento.fecha.split("-").map(Number);
  const [hh, mm] = P.nacimiento.hora.split(":").map(Number);
  return { y, m, d, hh, mm, lat: P.nacimiento.lat, lon: P.nacimiento.lon,
    date: utcFromLocal(y, m, d, hh, mm, P.nacimiento.utcOffset) };
}

export function ageOn(birth, y, m, d) {
  let age = y - birth.y;
  if (m < birth.m || (m === birth.m && d < birth.d)) age--;
  return age;
}

export function validateProfile(P) {
  if (!P || P.tipo !== "mi-oraculo-perfil") throw new Error("No parece un perfil de Mi Oraculo");
  if (!P.nombre || !P.nacimiento?.fecha || !P.nacimiento?.hora) throw new Error("Faltan nombre o datos de nacimiento");
  return true;
}
