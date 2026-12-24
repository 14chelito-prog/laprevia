/* =====================================================================
   CATÁLOGO DE «Oh... Cañamos...!» · VERSIÓN 2
   Aquí están las categorías y los juegos: nombre, descripción corta,
   imagen y para quién es cada uno. El orden de esta lista es el orden
   en el que aparecen en la pantalla.
     min   = jugadores mínimos
     para  = "todos" | "pareja" (2 personas)
     nivel = true si el juego usa Suave / Picante / Extremo / Hot +18
     solo18 = true si el juego es solo para mayores de 18
   La imagen de cada juego está en img/juegos/<id>.webp
   ===================================================================== */
"use strict";

const CATEGORIAS = [
  { id: "confesiones", nombre: "Cartas y confesiones", corto: "Confesiones", color: "#00e5ff" },
  { id: "retos",       nombre: "Retos y órdenes",      corto: "Retos",       color: "#ff3d81" },
  { id: "azar",        nombre: "Azar y dados",         corto: "Azar",        color: "#ffc233" },
  { id: "barajas",     nombre: "Barajas y clásicos",   corto: "Barajas",     color: "#7c5cff" },
  { id: "rapidos",     nombre: "Rápidos",              corto: "Rápidos",     color: "#39ff9f" },
  { id: "adivina",     nombre: "Adivina y trivia",     corto: "Adivina",     color: "#ff8a3d" },
  { id: "pareja",      nombre: "En pareja",            corto: "Pareja",      color: "#ff4fd8" }
];

const JUEGOS = [
  /* ---- Cartas y confesiones ---- */
  { id: "vor",           cat: "confesiones", nombre: "Verdad o reto",          desc: "El clásico, con comodines y doble o nada", min: 2, para: "todos", nivel: true },
  { id: "mix",           cat: "confesiones", nombre: "Modo fiesta",            desc: "Todo mezclado, con virus que duran varias cartas", min: 2, para: "todos", nivel: true },
  { id: "yonunca",       cat: "confesiones", nombre: "Yo nunca",               desc: "Confiesa con el vaso", min: 2, para: "todos", nivel: true },
  { id: "quien",         cat: "confesiones", nombre: "¿Quién es más probable?", desc: "A la cuenta de 3, todos señalan", min: 2, para: "todos", nivel: true },
  { id: "paranoia",      cat: "confesiones", nombre: "Paranoia",               desc: "Susurros, nombres y mucha curiosidad", min: 2, para: "todos", nivel: true },
  { id: "sinfiltro",     cat: "confesiones", nombre: "Sin filtro",             desc: "Tus amigos cuentan todo", min: 2, para: "todos", nivel: true },
  { id: "malcuates",     cat: "confesiones", nombre: "Mal cuates",             desc: "Lo que tus amigos piensan de ti", min: 2, para: "todos", nivel: true },
  { id: "detector",      cat: "confesiones", nombre: "Detector de mentiras",   desc: "Cuenta una historia: ¿miente o no?", min: 2, para: "todos", nivel: true },
  { id: "confesionario", cat: "confesiones", nombre: "El Confesionario",       desc: "Confesiones anónimas: ¿quién fue?", min: 2, para: "todos", nivel: false },
  { id: "juerga",        cat: "confesiones", nombre: "La Juerga",              desc: "Tranqui, Confianza o Descontrol", min: 2, para: "todos", nivel: false },
  { id: "temporada",     cat: "confesiones", nombre: "Mazos de temporada",     desc: "Carnaval, Todos Santos, San Valentín…", min: 2, para: "todos", nivel: false },
  { id: "piropos",       cat: "confesiones", nombre: "Piropos",                desc: "Dilo mirándole a los ojos, sin reírte", min: 2, para: "todos", nivel: true },

  /* ---- Retos y órdenes ---- */
  { id: "haz",       cat: "retos", nombre: "Haz o toma",          desc: "Cumple el reto y suma, o toma y calla", min: 2, para: "todos", nivel: true },
  { id: "cartas",    cat: "retos", nombre: "Cartas de acción",    desc: "Reglas, brindis y duelos", min: 2, para: "todos", nivel: true },
  { id: "dictadura", cat: "retos", nombre: "La Dictadura",        desc: "El celular da las órdenes", min: 2, para: "todos", nivel: true },
  { id: "pasante",   cat: "retos", nombre: "El Pasante",          desc: "El que pasa la fiesta manda", min: 2, para: "todos", nivel: true },
  { id: "subasta",   cat: "retos", nombre: "Subasta de secretos", desc: "Apuesta fichas por un secreto", min: 2, para: "todos", nivel: true },
  { id: "castigos",  cat: "retos", nombre: "Ruleta de castigos",  desc: "Para el que no cumple", min: 1, para: "todos", nivel: true },
  { id: "challa",    cat: "retos", nombre: "Ch'alla del brindis", desc: "Brindis tradicionales para cada ocasión", min: 1, para: "todos", nivel: false },

  /* ---- Azar y dados ---- */
  { id: "botella",  cat: "azar", nombre: "La botella",              desc: "Gira y cumple", min: 2, para: "todos", nivel: true },
  { id: "ruleta",   cat: "azar", nombre: "Ruleta",                  desc: "Que decida la suerte", min: 2, para: "todos", nivel: true },
  { id: "rusa",     cat: "azar", nombre: "Ruleta rusa de chupitos", desc: "6 vasos, uno trae castigo", min: 2, para: "todos", nivel: false },
  { id: "tablero",  cat: "azar", nombre: "Tablero de la fiesta",    desc: "64 casillas de retos y castigos", min: 2, para: "todos", nivel: true },
  { id: "entrada",  cat: "azar", nombre: "La Gran Entrada",         desc: "Recorrido de carnaval con poderes", min: 2, para: "todos", nivel: true },
  { id: "ludo",     cat: "azar", nombre: "Ludo chupístico",         desc: "Come fichas, cumple retos y llega al centro", min: 2, para: "todos", nivel: true },
  { id: "todys",    cat: "azar", nombre: "Todys",                   desc: "Dados con reglas de la casa", min: 2, para: "todos", nivel: false },
  { id: "cacho",    cat: "azar", nombre: "Cacho Alalay Express",    desc: "5 dados: escalera, full, póker", min: 2, para: "todos", nivel: false },
  { id: "dudo",     cat: "azar", nombre: "¡Dudo!",                  desc: "Dados escondidos y apuestas", min: 2, para: "todos", nivel: false },
  { id: "anotador", cat: "azar", nombre: "Cacho anotador",          desc: "Anota tu partida con dados reales", min: 1, para: "todos", nivel: false },
  { id: "pasanaku", cat: "azar", nombre: "Pasanaku de sorbos",      desc: "Todos aportan, uno se lo lleva", min: 2, para: "todos", nivel: false },
  { id: "torre",    cat: "azar", nombre: "La Torre",                desc: "Saca bloques sin que se caiga", min: 2, para: "todos", nivel: true },

  /* ---- Barajas y clásicos ---- */
  { id: "reyes",    cat: "barajas", nombre: "Reyes",              desc: "Baraja de 52 cartas", min: 2, para: "todos", nivel: false },
  { id: "piramide", cat: "barajas", nombre: "Pirámide",           desc: "Memoria y faroleo", min: 2, para: "todos", nivel: false },
  { id: "mayor",    cat: "barajas", nombre: "Mayor o menor",      desc: "Adivina la próxima carta", min: 1, para: "todos", nivel: false },
  { id: "strip",    cat: "barajas", nombre: "Strip poker",        desc: "Póker con prendas o con sorbos", min: 2, para: "todos", nivel: false },
  { id: "loteria",  cat: "barajas", nombre: "Lotería Carnavalera", desc: "Tablillas con los personajes del carnaval", min: 2, para: "todos", nivel: false },
  { id: "clasicos", cat: "barajas", nombre: "Juegos clásicos",    desc: "Reglas de los de siempre", min: 1, para: "todos", nivel: false },

  /* ---- Rápidos ---- */
  { id: "mini",     cat: "rapidos", nombre: "Minijuegos",       desc: "Mímica, palabra prohibida, silla caliente", min: 2, para: "todos", nivel: true },
  { id: "cinco",    cat: "rapidos", nombre: "5 segundos",       desc: "Responde contra reloj", min: 2, para: "todos", nivel: true },
  { id: "impostor", cat: "rapidos", nombre: "El impostor",      desc: "¿Quién no sabe la palabra?", min: 2, para: "todos", nivel: false },
  { id: "cultura",  cat: "rapidos", nombre: "Cultura chupística", desc: "Categorías con palmas", min: 2, para: "todos", nivel: false },
  { id: "bomba",    cat: "rapidos", nombre: "La bomba",         desc: "Di una palabra y pásala", min: 2, para: "todos", nivel: false },
  { id: "papa",     cat: "rapidos", nombre: "Papa caliente",    desc: "Pásala antes de que queme", min: 2, para: "todos", nivel: false },
  { id: "maneras",  cat: "rapidos", nombre: "Maneras de…",      desc: "Responde antes de que se acabe", min: 2, para: "todos", nivel: true },
  { id: "reflejos", cat: "rapidos", nombre: "Reflejos de previa", desc: "El último en tocar toma", min: 2, para: "todos", nivel: false },
  { id: "karaoke",  cat: "rapidos", nombre: "Karaoke reto",     desc: "El micrófono mide quién canta más fuerte", min: 2, para: "todos", nivel: false },

  /* ---- Adivina y trivia ---- */
  { id: "trivia",      cat: "adivina", nombre: "Trivia chupística",  desc: "Acierta y reparte, falla y toma", min: 1, para: "todos", nivel: false },
  { id: "preguntados", cat: "adivina", nombre: "Preguntados Bolivia", desc: "Folklore, fútbol, comida e historia", min: 1, para: "todos", nivel: false },
  { id: "futbol",      cat: "adivina", nombre: "Trivia futbolera",    desc: "Liga boliviana, estrellas y selecciones del mundo", min: 1, para: "todos", nivel: false },
  { id: "emojis",      cat: "adivina", nombre: "Adivina con emojis", desc: "Películas y series en emojis", min: 2, para: "todos", nivel: false },
  { id: "canta",       cat: "adivina", nombre: "Canta la canción",   desc: "Adivina la canción descrita en formal", min: 2, para: "todos", nivel: false },
  { id: "frente",      cat: "adivina", nombre: "Frente a frente",    desc: "Celular en la frente, adivina", min: 2, para: "todos", nivel: false },
  { id: "termometro",  cat: "adivina", nombre: "Termómetro",         desc: "Adivina el número del 1 al 10", min: 2, para: "todos", nivel: true },
  { id: "dibuja",      cat: "adivina", nombre: "Dibuja y adivina",   desc: "Dibuja la palabra secreta", min: 2, para: "todos", nivel: false },

  /* ---- En pareja ---- */
  { id: "pareja",   cat: "pareja", nombre: "Preguntas de pareja",   desc: "Para hablar de verdad", min: 2, para: "pareja", nivel: false },
  { id: "conocete", cat: "pareja", nombre: "Conócete mejor",        desc: "Cientos de preguntas y un test", min: 2, para: "pareja", nivel: false },
  { id: "jpareja",  cat: "pareja", nombre: "Juegos en pareja",      desc: "15 juegos con ejemplos listos", min: 2, para: "pareja", nivel: true },
  { id: "mentiras", cat: "pareja", nombre: "2 mentiras y 1 verdad", desc: "Descubre la verdad", min: 2, para: "todos", nivel: true },
  { id: "dado",     cat: "pareja", nombre: "Dado del amor",         desc: "Acción, zona y tiempo", min: 2, para: "pareja", nivel: true },
  { id: "conoces",  cat: "pareja", nombre: "¿Cuánto me conoces?",   desc: "Preguntas sobre el otro", min: 2, para: "pareja", nivel: false },
  { id: "doble",    cat: "pareja", nombre: "Doble sentido",         desc: "Si respondes mal, ¡a tomar!", min: 2, para: "todos", nivel: false },
  { id: "tabamor",  cat: "pareja", nombre: "Tablero del amor",      desc: "64 casillas de besos, retos y más", min: 2, para: "pareja", nivel: true },
  { id: "llama",    cat: "pareja", nombre: "Revive la llama",       desc: "Reconciliarse, confiar y reencenderse", min: 2, para: "pareja", nivel: false },
  { id: "cupones",  cat: "pareja", nombre: "Cupones",               desc: "Premios para el ganador", min: 2, para: "pareja", nivel: true },
  { id: "placer",   cat: "pareja", nombre: "Reglas del placer",     desc: "Reglas Hot +18 que duran 3 turnos", min: 2, para: "pareja", nivel: false, solo18: true },
  { id: "fuego",    cat: "pareja", nombre: "Fuego cruzado",         desc: "Prendas y escenas Hot +18", min: 2, para: "pareja", nivel: false, solo18: true }
];

/* Funciones extra que viven en el menú ☰ (no son juegos de la lista) */
const EXTRAS = [
  { id: "mis",     nombre: "Mis cartas", desc: "Escribe tus propias cartas" },
  { id: "ranking", nombre: "Ranking de la noche", desc: "Quién ganó la noche" }
];

/* Enlaces de descarga que se muestran en ☰ → «Descargar o instalar el juego».
   Déjalos vacíos ("") si todavía no los tienes; el botón correspondiente no aparece.
   apk:  enlace directo al APK de GitHub, por ejemplo
         https://github.com/TU_USUARIO/TU_REPOSITORIO/releases/download/apk/LaPrevia.apk
   play: enlace de Google Play cuando la app ya esté publicada, por ejemplo
         https://play.google.com/store/apps/details?id=com.canamos.or
   web:  tu dirección de Vercel (la usa el APK para invitar a jugar a distancia), por ejemplo
         https://tu-proyecto.vercel.app/ */
const DESCARGAS = {
  apk: "https://github.com/14chelito-prog/laprevia/releases/download/apk/LaPrevia.apk",
  play: "",
  web: "https://laprevia-sandy.vercel.app/"
};
