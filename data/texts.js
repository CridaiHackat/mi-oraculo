// Textos interpretativos originales de Mi Oraculo. Simbolicos, para reflexionar.
// No son predicciones ni consejos medicos o financieros.

export const TONOS = {
  1: { verbo: "iniciar", idea: "Semilla. Algo empieza y pide una intencion clara.", pregunta: "Que quiero que nazca?" },
  2: { verbo: "polarizar", idea: "Dualidad. Aparece el contraste que ayuda a elegir.", pregunta: "Entre que dos opciones estoy?" },
  3: { verbo: "mover", idea: "Ritmo. La energia se pone en marcha y busca expresion.", pregunta: "Que pide movimiento?" },
  4: { verbo: "estructurar", idea: "Forma. Cuatro esquinas: orden, medida, base estable.", pregunta: "Que estructura sostiene esto?" },
  5: { verbo: "centrar", idea: "Centro. Se reune la fuerza y se decide desde adentro.", pregunta: "Desde donde actuo?" },
  6: { verbo: "fluir", idea: "Equilibrio en movimiento. Organizar sin rigidez.", pregunta: "Que ajuste mantiene el flujo?" },
  7: { verbo: "reflejar", idea: "Espejo. Punto medio de la trecena: mirar lo hecho.", pregunta: "Que me muestra lo que ya hice?" },
  8: { verbo: "armonizar", idea: "Integridad. Alinear lo que pienso, digo y hago.", pregunta: "Donde no soy coherente?" },
  9: { verbo: "completar con paciencia", idea: "Gestacion. Lo largo, lo que madura por dentro.", pregunta: "Que necesita mas tiempo?" },
  10: { verbo: "manifestar", idea: "Manifestacion. Llevar al mundo lo que estaba en idea.", pregunta: "Que puedo concretar hoy?" },
  11: { verbo: "soltar", idea: "Disolucion. Limpiar lo que sobra para que algo nuevo entre.", pregunta: "Que ya no necesito cargar?" },
  12: { verbo: "comprender", idea: "Madurez. Integrar la experiencia y compartirla.", pregunta: "Que aprendi y a quien le sirve?" },
  13: { verbo: "trascender", idea: "Culminacion. Cierre de ciclo y paso al siguiente.", pregunta: "Que cierro para seguir?" },
};

export const NAHUALES = {
  "Imox": { tema: "lo profundo e intuitivo", luz: "intuicion, imaginacion, contacto con el inconsciente", sombra: "confusion, perderse en lo interno", accion: "anotar un sueno o una imagen que se repite" },
  "Iq'": { tema: "el aliento y la comunicacion", luz: "ideas frescas, palabra que renueva, respiracion", sombra: "dispersion, cambiar de rumbo con cada viento", accion: "hacer 3 minutos de respiracion lenta antes de hablar de algo importante" },
  "Aq'ab'al": { tema: "el amanecer y los comienzos", luz: "claridad despues de la oscuridad, nuevas oportunidades", sombra: "ocultar, quedarse en el umbral", accion: "empezar temprano la tarea que mas posterga" },
  "K'at": { tema: "la red que reune", luz: "tejer, conectar, juntar recursos y personas", sombra: "enredarse, acumular sin ordenar", accion: "elegir un solo hilo de la red y atarlo hoy" },
  "Kan": { tema: "la energia vital y el cuerpo", luz: "fuerza, deseo, sabiduria del cuerpo", sombra: "impulso sin direccion, tension contenida", accion: "mover el cuerpo 20 minutos con atencion" },
  "Kame": { tema: "las transformaciones y los ciclos", luz: "cerrar etapas, renovarse, honrar lo que fue", sombra: "miedo al cambio, aferrarse", accion: "terminar o cancelar algo que ya cumplio su ciclo" },
  "Kej": { tema: "la fuerza que sostiene", luz: "liderazgo sereno, servicio, raices en la tierra", sombra: "cargar con todo, rigidez", accion: "caminar afuera y pedir ayuda en una cosa concreta" },
  "Q'anil": { tema: "la semilla y la abundancia", luz: "sembrar, fertilidad de ideas, gratitud", sombra: "esperar cosecha sin sembrar", accion: "dar el primer paso pequeno de un proyecto" },
  "Toj": { tema: "la reciprocidad", luz: "agradecer, devolver, equilibrar cuentas", sombra: "deudas emocionales, culpa", accion: "agradecer o devolver algo que tiene pendiente" },
  "Tz'i'": { tema: "la justicia y la lealtad", luz: "criterio, fidelidad a lo correcto, orden", sombra: "juzgar en exceso, rigidez moral", accion: "revisar un acuerdo y cumplir la parte que le toca" },
  "B'atz'": { tema: "el hilo del tiempo y el arte", luz: "creatividad, tejer la propia historia, paciencia", sombra: "enredarse en detalles, postergar", accion: "dedicar 30 minutos a un trabajo creativo sin interrupciones" },
  "E": { tema: "el camino", luz: "direccion, viajes, avanzar con proposito", sombra: "andar sin rumbo, querer todos los caminos", accion: "definir el siguiente paso concreto del camino principal" },
  "Aj": { tema: "el hogar y lo que crece recto", luz: "autoridad interna, renovacion, vida familiar", sombra: "terquedad, olvidar el hogar propio", accion: "ordenar un espacio de la casa" },
  "I'x": { tema: "la fuerza de la naturaleza", luz: "intuicion felina, vigor, conexion con la tierra", sombra: "aislarse, desconfianza", accion: "pasar tiempo en contacto con la naturaleza" },
  "Tz'ikin": { tema: "la vision y la buena fortuna", luz: "perspectiva amplia, mensajes, prosperidad", sombra: "ver todo desde lejos y no aterrizar", accion: "escribir la vision de 1 ano en 3 frases" },
  "Ajmaq": { tema: "el perdon y la memoria", luz: "aprender del error, compasion, sabiduria de los ancestros", sombra: "culpa, repetir errores", accion: "perdonarse un error concreto y anotar la leccion" },
  "No'j": { tema: "el pensamiento y el conocimiento", luz: "ideas claras, consejo, estudio", sombra: "sobrepensar, mente que no descansa", accion: "convertir una idea en una nota de 5 lineas y soltarla" },
  "Tijax": { tema: "el corte y la sanacion", luz: "decidir, quitar lo que dana, verdad directa", sombra: "herir con palabras, cortar de mas", accion: "decir un no claro a algo que dispersa" },
  "Kawoq": { tema: "la comunidad y la tormenta", luz: "colaboracion, apoyo mutuo, limpieza", sombra: "conflicto, caos grupal", accion: "coordinar algo con otra persona en lugar de hacerlo solo" },
  "Ajpu": { tema: "el sol y la plenitud", luz: "realizacion, valentia, alegria", sombra: "ego, querer brillar sin raiz", accion: "mostrar un trabajo terminado aunque no sea perfecto" },
};

// Senores de la noche: ciclo de 9 dias documentado en codices; sus atributos individuales son inciertos.
export const SENORES = {
  1: "G1. Primer dia del ciclo de 9: abrir y orientar.",
  2: "G2. Segundo dia: relacion y contraste.",
  3: "G3. Tercer dia: movimiento y expresion.",
  4: "G4. Cuarto dia: base y estabilidad.",
  5: "G5. Quinto dia: centro del ciclo.",
  6: "G6. Sexto dia: ajuste y servicio.",
  7: "G7. Septimo dia: reflexion.",
  8: "G8. Octavo dia: integracion.",
  9: "G9. Noveno dia: cierre y descanso.",
};
export const SENORES_NOTA = "Los 9 senores de la noche (G1 a G9) son un ciclo real de las inscripciones mayas, pero su significado individual no se conoce con certeza. Aqui se leen solo como posicion dentro del ciclo.";

export const NUMEROS = {
  1: { clave: "inicio", luz: "decision, independencia, empezar", sombra: "imponerse o no empezar nunca" },
  2: { clave: "relacion", luz: "escucha, cooperacion, paciencia", sombra: "depender, evitar el conflicto" },
  3: { clave: "expresion", luz: "comunicar, crear, compartir", sombra: "dispersarse en muchas cosas" },
  4: { clave: "estructura", luz: "orden, trabajo constante, bases", sombra: "rigidez, cargar de mas" },
  5: { clave: "cambio", luz: "libertad, aprendizaje, movimiento", sombra: "inquietud, saltar sin terminar" },
  6: { clave: "cuidado", luz: "responsabilidad, hogar, belleza", sombra: "controlar, sobreproteger" },
  7: { clave: "introspeccion", luz: "estudio, silencio, profundidad", sombra: "aislarse, desconfiar" },
  8: { clave: "poder y logro", luz: "gestion, resultados, autoridad", sombra: "medirlo todo por el resultado" },
  9: { clave: "cierre", luz: "completar, soltar, servir", sombra: "aferrarse a lo que termino" },
  11: { clave: "intuicion (maestro)", luz: "inspiracion, sensibilidad, guia", sombra: "nerviosismo, ideas sin tierra" },
  22: { clave: "constructor (maestro)", luz: "llevar una vision grande a lo concreto", sombra: "presion, paralisis por la magnitud" },
  33: { clave: "maestro de servicio", luz: "ensenar con el ejemplo, compasion", sombra: "sacrificarse de mas" },
};

export const DIA_PERSONAL_ACCION = {
  1: "Empieza hoy una sola cosa nueva y escribe por que la eliges.",
  2: "Ten una conversacion pendiente escuchando mas de lo que hablas.",
  3: "Comparte una idea en voz alta o por escrito, aunque sea corta.",
  4: "Dedica un bloque de 90 minutos a ordenar o construir la base de algo.",
  5: "Cambia una rutina pequena y observa que aprendes del cambio.",
  6: "Cuida tu espacio o a alguien cercano con un gesto concreto.",
  7: "Reserva 30 minutos de silencio sin pantalla para pensar en una sola pregunta.",
  8: "Cierra una tarea con resultado medible y anotalo.",
  9: "Suelta o termina algo que ya cumplio su ciclo.",
  11: "Anota una intuicion y define un paso fisico para probarla.",
  22: "Convierte una idea grande en una lista de 3 tareas reales.",
  33: "Ensena algo que sabes a una persona, sin esperar nada.",
};

export const PLANETAS = {
  sol: "identidad y vitalidad", luna: "emociones y necesidades", mercurio: "mente y comunicacion",
  venus: "afecto, valores y gusto", marte: "accion y deseo", jupiter: "expansion y sentido",
  saturno: "estructura, limites y madurez", urano: "cambio y libertad", neptuno: "sensibilidad e ideales",
  pluton: "transformacion profunda", asc: "forma de presentarte", mc: "vocacion y direccion publica", nodo: "direccion de crecimiento",
};

export const ASPECTOS = {
  conj: "se funde con", opos: "pide equilibrio con", trig: "fluye con", cuad: "presiona a", sext: "abre una oportunidad con",
};

export const SIGNOS = {
  Aries: "impulso directo", Tauro: "calma y cuerpo", Geminis: "curiosidad y conversacion", Cancer: "cuidado y memoria",
  Leo: "expresion y corazon", Virgo: "detalle y servicio", Libra: "acuerdos y belleza", Escorpio: "intensidad y verdad",
  Sagitario: "sentido y exploracion", Capricornio: "metas y disciplina", Acuario: "ideas y comunidad", Piscis: "intuicion y entrega",
};

export const FASES = {
  "Luna nueva": "Momento de sembrar intenciones con poca exposicion.",
  "Creciente": "Primeros pasos: dar forma a lo que se sembro.",
  "Cuarto creciente": "Friccion util: resolver un obstaculo concreto.",
  "Gibosa creciente": "Ajustar y perfeccionar antes de mostrar.",
  "Luna llena": "Visibilidad y emociones a flor de piel: ver resultados.",
  "Gibosa menguante": "Compartir lo aprendido y agradecer.",
  "Cuarto menguante": "Revisar y decidir que soltar.",
  "Menguante": "Descanso, limpieza y preparacion del siguiente ciclo.",
};

export const DISCLAIMER = "Lectura simbolica para reflexionar. No es prediccion ni consejo medico, legal o financiero.";
