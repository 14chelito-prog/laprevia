/* =====================================================================
   NÚCLEO · «Oh... Cañamos...!» v2
   Estado, jugadores, turnos, mazos sin repetir, textos (sorbos, género,
   jerga), sonidos, efectos y el MOTOR que dibuja cada juego.
   ===================================================================== */
"use strict";

/* ---------- Utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function rnd(n) { n = Math.floor(n); if (n <= 1) return 0; try { const lim = Math.floor(4294967296 / n) * n, b = new Uint32Array(1); let x; do { crypto.getRandomValues(b); x = b[0]; } while (x >= lim); return x % n; } catch (e) { return Math.floor(Math.random() * n); } }
function mezclar(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const elegir = a => a && a.length ? a[rnd(a.length)] : undefined;
const urlImg = p => `url("${new URL(p, document.baseURI).href}")`;
/* Sin íconos en la página: cada botón dice con palabras lo que hace (se deja la función para no tocar los juegos) */
const ico = () => "";
const ls = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
const NIVELES = [["suave", "Suave"], ["picante", "Picante"], ["extremo", "Extremo"], ["hot", "Hot +18"]];
const NIV_NOMBRE = { suave: "Suave", picante: "Picante", extremo: "Extremo", hot: "Hot +18" };
const COLORES_JUG = ["#00e5ff", "#ff2bd6", "#ffc233", "#39ff9f", "#7c5cff", "#ff8a3d", "#ff3d5a", "#8fd8ff", "#c6ff3d", "#ff9ae6", "#3dd6ff", "#ffd86b"];

/* ---------- Estado ---------- */
const S = {
  jug: [], turno: 0, modo: "amigos", nivel: "suave", adulto: false, sinAlcohol: false,
  opt: { sonido: true, vibra: true, voz: false, jerga: false, waska: true, dobleNada: true },
  custom: [], cat: "confesiones", xp: 0
};
function guardar() { ls.set("c2_estado", { jug: S.jug, turno: S.turno, modo: S.modo, nivel: S.nivel, adulto: S.adulto, sinAlcohol: S.sinAlcohol, opt: S.opt, custom: S.custom, cat: S.cat, xp: S.xp }); }
/* Celulares Android (y la app instalada): empiezan en Modo Android, con menos efectos y más fluidez (se cambia en ☰ → Ajustes) */
const ES_ANDROID = /Android/i.test(navigator.userAgent);
function cargarEstado() {
  const d = ls.get("c2_estado", null); if (!d) return;
  Object.assign(S, { jug: d.jug || [], turno: d.turno || 0, modo: d.modo || "amigos", nivel: d.nivel || "suave", adulto: !!d.adulto, sinAlcohol: !!d.sinAlcohol, custom: d.custom || [], cat: d.cat || "confesiones", xp: d.xp || 0 });
  S.opt = Object.assign({}, S.opt, d.opt || {});
  ["ligero", "ligeroElegido", "ligeroMedido"].forEach(k => delete S.opt[k]); // restos del antiguo modo ligero
  if (S.opt.android == null) S.opt.android = ES_ANDROID;
  if (S.nivel === "hot" && !S.adulto) S.nivel = "suave";
  S.jug = S.jug.map((j, i) => Object.assign(nuevoJug(j.n, j.sx), j, { col: j.col || COLORES_JUG[i % COLORES_JUG.length] }));
  if (repartirAvatares()) guardar();
}

/* ---------- Jugadores y turnos ---------- */
/* Nombres sin signos que puedan romper la página (llegan también desde otros celulares) */
function limpiarNombre(n) { return String(n == null ? "" : n).replace(/[<>"'`&\\{}]/g, "").replace(/\s+/g, " ").trim().slice(0, 18) || "Jugador"; }
const colorSeguro = c => /^#[0-9a-f]{3,8}$/i.test(String(c || "")) ? c : "#7c5cff";
function nuevoJug(n, sx) { return { id: "j" + Date.now().toString(36) + rnd(1e6).toString(36), n: limpiarNombre(n), sx: sx || "", sorbos: 0, pts: 0, ok: 0, no: 0, com: 2, col: COLORES_JUG[S.jug.length % COLORES_JUG.length], rol: "", av: avatarLibre() }; }
const FANTASMA = { id: "x", n: "Jugador", sx: "", sorbos: 0, pts: 0, ok: 0, no: 0, com: 0, col: "#7c5cff" };
const nJug = () => S.jug.length;
const idxTurno = () => nJug() ? S.turno % nJug() : 0;
const turnoJ = () => nJug() ? S.jug[idxTurno()] : FANTASMA;
const jugPorId = id => S.jug.find(j => j.id === id);
function siguienteTurno() { if (!nJug()) return; S.turno = (idxTurno() + 1) % nJug(); guardar(); }
function ponerTurno(i) { if (!nJug()) return; S.turno = ((i % nJug()) + nJug()) % nJug(); guardar(); }
/* Otro jugador: de preferencia del sexo opuesto (85 % de las veces). */
function otroJug(de) {
  const yo = de || turnoJ(); const o = S.jug.filter(j => j !== yo); if (!o.length) return null;
  const op = o.filter(j => yo.sx && j.sx && j.sx !== yo.sx);
  return elegir(op.length && rnd(100) < 85 ? op : o);
}
function vecino(d = 1, desde) { if (!nJug()) return FANTASMA; const i = desde == null ? idxTurno() : desde; return S.jug[((i + d) % nJug() + nJug()) % nJug()]; }
function sumarSorbos(j, n = 1) { if (!j || j === FANTASMA) return; j.sorbos = Math.max(0, (j.sorbos || 0) + n); guardar(); }
function sumarPts(j, n = 1) { if (!j || j === FANTASMA) return; j.pts = (j.pts || 0) + n; guardar(); }
function marcar(j, ok) { if (!j || j === FANTASMA) return; if (ok) { j.ok++; S.xp++; } else j.no++; guardar(); }
/* Avatares: cada jugador recibe un personaje del Carnaval de Oruro (sin repetir mientras alcancen) */
const AVATARES = [["moreno", "Moreno"], ["morenada", "Morenada"], ["llamerada", "Llamerada"], ["inti", "Inti"], ["caporal", "Caporal"], ["toba_oruro", "Toba"], ["diabla", "Diabla"],
  ["oso", "Oso"], ["diablo", "Diablo"], ["toba", "Toba pavo real"], ["angel", "Ángel"], ["cullaguada", "Cullaguada"], ["condor", "Cóndor"], ["condor_foto", "Cóndor real"]];
const AV_NOMBRE = Object.fromEntries(AVATARES);
function avatarLibre(sin) { const usados = S.jug.filter(x => x !== sin).map(x => x.av); const libres = AVATARES.map(a => a[0]).filter(a => !usados.includes(a)); return elegir(libres.length ? libres : AVATARES.map(a => a[0])); }
function repartirAvatares() {
  const usados = new Set(); let cambio = false; const todos = AVATARES.map(a => a[0]);
  S.jug.forEach(j => {
    const repetido = j.av && usados.has(j.av) && usados.size < todos.length;
    if (!j.av || !AV_NOMBRE[j.av] || repetido) { const libres = todos.filter(a => !usados.has(a)); j.av = elegir(libres.length ? libres : todos); cambio = true; }
    usados.add(j.av);
  });
  return cambio;
}
const avatarHTML = (j, cls = "") => `<span class="avatar ${cls} ${j.av && AV_NOMBRE[j.av] ? "con-img" : ""}" style="--av:${colorSeguro(j.col)}"><b>${esc((j.n || "?").slice(0, 1).toUpperCase())}</b>${j.av && AV_NOMBRE[j.av] ? `<img src="img/avatares/${j.av}.webp" alt="">` : ""}</span>`;

/* ---------- Mazos: cada carta sale una vez hasta terminar el mazo ---------- */
let MAZOS = ls.get("c2_mazos", {});
let _mazoT = 0;
function sacar(clave, arr) {
  if (!arr || !arr.length) return undefined;
  const k = clave + "#" + arr.length; let m = MAZOS[k];
  if (!Array.isArray(m) || !m.length || m.some(i => typeof i !== "number" || i >= arr.length)) {
    m = mezclar(arr.map((_, i) => i));
    if (MAZOS[k + "!"] != null && arr.length > 1 && m[m.length - 1] === MAZOS[k + "!"]) [m[0], m[m.length - 1]] = [m[m.length - 1], m[0]];
  }
  const i = m.pop(); MAZOS[k] = m; MAZOS[k + "!"] = i;
  clearTimeout(_mazoT); _mazoT = setTimeout(() => { if (Object.keys(MAZOS).length > 900) MAZOS = {}; ls.set("c2_mazos", MAZOS); }, 300);
  return arr[i];
}
/* Nivel actual (Hot solo si confirmaron +18). Si el juego no tiene ese nivel, baja al más cercano. */
function nivelActual() { return S.nivel === "hot" && !S.adulto ? "suave" : S.nivel; }
function porNivel(obj, nivel) {
  nivel = nivel || nivelActual(); if (!obj) return [];
  const orden = { suave: ["suave", "picante"], picante: ["picante", "suave"], extremo: ["extremo", "picante", "hot", "suave"], hot: ["hot", "extremo", "picante", "suave"] }[nivel] || ["suave"];
  for (const n of orden) if (obj[n] && obj[n].length) return obj[n];
  return [];
}
const castigoNivel = n => ({ suave: 2, picante: 3, extremo: "seco", hot: "seco" })[n || nivelActual()];
function castigoTexto(n, verbo = "toma") { const c = castigoNivel(n); return c === "seco" ? `${verbo} 1 seco` : `${verbo} ${c} sorbos`; }
function castigoSorbos(n) { const c = castigoNivel(n); return c === "seco" ? 4 : c; }
const sorbosTxt = n => n >= 4 ? "1 seco" : `${n} ${n === 1 ? "sorbo" : "sorbos"}`;

/* ---------- Textos: {yo}, {otro}, género, sin alcohol, conductor y jerga ---------- */
function genero(s, gy, go) {
  s = String(s); if (!gy && !go) return s; const src = s, L = "A-Za-zÁÉÍÓÚáéíóúÑñÜü";
  const quien = i => { const a = src.slice(0, i); const c = Math.max(a.lastIndexOf("."), a.lastIndexOf("?"), a.lastIndexOf("!"), a.lastIndexOf(":")); return a.slice(c + 1).includes("{otro}") ? go : gy; };
  const p = (g, a, b, o) => g === "m" ? a : g === "f" ? b : o;
  return src.replace(new RegExp(`(?<![${L}])([Éé]l)\\/(ella)(?![${L}])`, "g"), (m, a, b) => p(go, a, b, m))
    .replace(new RegExp(`(?<![${L}])([Ll]o)\\/(la)(?![${L}])`, "g"), (m, a) => p(go, a, a[0] === "L" ? "La" : "la", m))
    .replace(new RegExp(`(?<![${L}])([${L}]+)o\\/a(?![${L}])`, "g"), (m, st, i) => p(quien(i), st + "o", st + "a", m))
    .replace(new RegExp(`(?<![${L}])([${L}]+(?:or|ol|ón))\\/a(?![${L}])`, "g"), (m, st, i) => p(quien(i), st, st.replace(/ón$/, "ona").replace(/(or|ol)$/, "$1a"), m))
    .replace(new RegExp(`(?<![${L}])([${L}]+)e\\/a(?![${L}])`, "g"), (m, st, i) => p(quien(i), st + "e", st + "a", m))
    .replace(/\(a\)/g, () => gy === "f" ? "a" : "");
}
const JERGA = [
  [/\b(\d+)\s+sorbo(s?)\b/gi, (m, n, pl) => `${n} sorbito${pl}`],
  [/\bamigos\b/gi, "cuates"], [/\bamigas\b/gi, "cuatas"], [/\bfiesta\b/gi, "farra"], [/\bcerveza\b/gi, "chela"], [/\bdinero\b/gi, "plata"],
  [/\bnovio\b/gi, "enamorado"], [/\bnovia\b/gi, "enamorada"], [/\bborrach(o|a|os|as)\b/gi, "machad$1"], [/¡salud!/gi, "¡salucita!"],
  [/\bniño\b/gi, "wawa"], [/\bniños\b/gi, "wawas"], [/\bmucho\b/gi, "harto"], [/\bchisme\b/gi, "chismecito"], [/\bresaca\b/gi, "ch'aki"]
];
function jerga(s) { let r = String(s); for (const [re, to] of JERGA) r = r.replace(re, (...a) => { const m = a[0]; const o = typeof to === "function" ? to(...a) : m.replace(new RegExp(re.source, "i"), to); return m[0] !== m[0].toLowerCase() ? o[0].toUpperCase() + o.slice(1) : o; }); return r; }
function sinAlcohol(r) {
  const V = { toma: "suma", tomas: "sumas", toman: "suman", tomen: "sumen", tome: "sume", tómate: "suma", reparte: "reparte", repartes: "repartes" };
  return r.replace(/\b(toma|tomas|toman|tomen|tome|tómate)\s+1\s+seco\b/gi, (m, v) => `${V[v.toLowerCase()] || "suma"} 1 castigo doble (10 sentadillas)`)
    .replace(/\b(toma|tomas|toman|tomen|tome)\s+(\d+)\s+sorbos?\b/gi, (m, v, n) => `${V[v.toLowerCase()]} ${n} ${n === "1" ? "punto" : "puntos"} de castigo`)
    .replace(/\b(\d+)\s+sorbos?\b/gi, (m, n) => `${n} ${n === "1" ? "punto" : "puntos"} de castigo`).replace(/\b1 seco\b/gi, "1 castigo doble")
    .replace(/\btoman\b/gi, "suman castigo").replace(/\btoma\b(?=[\s.,!])/gi, "suma castigo");
}
function conductor(r) { return r.replace(/\b(toma|tomas)\s+(\d+)\s+sorbos?\b/gi, (m, v, n) => `${v.toLowerCase() === "tomas" ? "haces" : "haz"} ${n * 5} sentadillas`).replace(/\b(toma|tomas)\s+1\s+seco\b/gi, (m, v) => `${v.toLowerCase() === "tomas" ? "haces" : "haz"} 20 sentadillas`); }
/* llenar(texto, {yo, otro}): yo y otro son jugadores (o nombres). */
function llenar(s, o = {}) {
  if (s == null) return "";
  let yo = o.yo === undefined ? (nJug() ? turnoJ() : null) : (typeof o.yo === "string" ? (S.jug.find(j => j.n === o.yo) || { n: o.yo }) : o.yo);
  let ot = o.otro;
  if (ot === undefined && /\{otro\}/.test(s)) ot = otroJug(yo && yo.id ? yo : undefined);
  if (typeof ot === "string") ot = S.jug.find(j => j.n === ot) || { n: ot };
  let r = genero(s, yo && yo.sx, ot && ot.sx).replace(/\{yo\}/g, yo ? yo.n : "tú").replace(/\{otro\}/g, ot ? ot.n : "alguien");
  if (S.sinAlcohol) r = sinAlcohol(r); else if (yo && yo.rol === "conductor") r = conductor(r);
  if (S.opt.jerga) r = jerga(r);
  return r;
}
const fraseDe = (lista, def = "") => (lista && lista.length ? sacar("fr-" + lista.length + "-" + (lista[0] || "").slice(0, 12), lista) : def);
function fraseJuego(id) { return fraseDe(FRASES.juegos[id], ""); }

/* ---------- Sonido (sintetizado, sin música) ---------- */
let _ac = null;
function audio() { if (!_ac) { try { _ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { _ac = null; } } if (_ac && _ac.state === "suspended") _ac.resume().catch(() => {}); return _ac; }
function tono(f, d, tipo = "sine", v = .14, cuando = 0, f2) {
  const a = audio(); if (!a) return; const t = a.currentTime + cuando, o = a.createOscillator(), g = a.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .05);
}
function ruido(d = .3, v = .25) { const a = audio(); if (!a) return; const b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 2); const s = a.createBufferSource(), g = a.createGain(), fl = a.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = 900; g.gain.value = v; s.buffer = b; s.connect(fl); fl.connect(g); g.connect(a.destination); s.start(); }
const SFX = {
  click: () => tono(880, .06, "square", .05),
  carta: () => { tono(520, .08, "triangle", .1); tono(1040, .12, "sine", .07, .06); },
  ok: () => { [660, 880, 1320].forEach((f, i) => tono(f, .16, "triangle", .12, i * .08)); },
  no: () => { tono(300, .25, "sawtooth", .1, 0, 120); },
  giro: () => { for (let i = 0; i < 14; i++) tono(700 + i * 40, .04, "square", .04, i * .09); },
  dado: () => { for (let i = 0; i < 6; i++) tono(200 + rnd(400), .03, "square", .06, i * .05); },
  bum: () => { ruido(.9, .5); tono(90, .7, "sawtooth", .25, 0, 30); },
  tic: () => tono(1500, .03, "square", .05),
  win: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tono(f, .22, "triangle", .12, i * .1)); },
  whoosh: () => tono(200, .35, "sine", .12, 0, 1400),
  alarma: () => { for (let i = 0; i < 3; i++) tono(980, .15, "square", .09, i * .22); },
  waska: () => { tono(400, .2, "sawtooth", .12, 0, 900); tono(900, .25, "sawtooth", .1, .2, 300); }
};
function sfx(t) { if (!S.opt.sonido) return; try { (SFX[t] || SFX.click)(); } catch (e) {} }
function vibrar(p = 30) { if (!S.opt.vibra) return; try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }
/* ---------- App de Android (APK) y compartir ---------- */
const EN_APK = location.protocol === "file:" || /CanamosApp/.test(navigator.userAgent || "");
const APP = () => (window.CanamosApp && typeof window.CanamosApp.compartir === "function") ? window.CanamosApp : null;
/* Dirección pública del juego (para invitar). Dentro del APK se usa la de DESCARGAS.web. */
function urlWeb() { if (!EN_APK) return location.origin + location.pathname.replace(/[^/]*$/, ""); return (typeof DESCARGAS !== "undefined" && DESCARGAS.web) || ""; }
async function copiarTexto(t, ok = "Copiado") {
  try { const a = APP(); if (a) { a.copiar(t); toast(ok); return true; } } catch (e) {}
  try { await navigator.clipboard.writeText(t); toast(ok); return true; } catch (e) {}
  try { const x = document.createElement("textarea"); x.value = t; x.setAttribute("readonly", ""); x.style.cssText = "position:fixed;opacity:0;top:0"; document.body.appendChild(x); x.select(); const r = document.execCommand("copy"); x.remove(); if (r) { toast(ok); return true; } } catch (e) {}
  toast(t, 8000); return false;
}
async function compartirTexto(t, titulo = "Oh... Cañamos...!") {
  try { const a = APP(); if (a) { a.compartir(t); return; } } catch (e) {}
  try { if (navigator.share) { await navigator.share({ title: titulo, text: t }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  copiarTexto(t, "Copiado: pégalo en WhatsApp");
}
function hablar(txt, robot) {
  if (!txt) return; const t = String(txt).replace(/<[^>]+>/g, "");
  try { const V = window.AndroidTTS; if (V) { if (V.hablar) V.hablar(t, robot ? .3 : 1, robot ? .85 : 1); else V.speak(t); return; } } catch (e) {}
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "es-419"; u.rate = robot ? .85 : 1; u.pitch = robot ? .3 : 1; const v = speechSynthesis.getVoices().find(x => /^es/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) {}
}

/* ---------- Efectos visuales ---------- */
let _toastT = 0;
/* Mensajes de abajo: se muestran uno por uno y duran lo suficiente para leerlos (tocar el mensaje lo cierra) */
const _toasts = []; let _toastDesde = 0;
function _toastSig() {
  const t = $("#toast"); if (!t) return; clearTimeout(_toastT);
  const x = _toasts.shift(); if (!x) { t.classList.remove("ver"); return; }
  t.textContent = x.m; t.classList.add("ver"); _toastDesde = Date.now();
  _toastT = setTimeout(() => { t.classList.remove("ver"); _toastT = setTimeout(_toastSig, 260); }, x.ms);
}
function toast(m, ms) {
  m = String(m); const dura = Math.max(ms || 0, Math.min(12000, 3400 + m.length * 75));
  if (_toasts.length && _toasts.at(-1).m === m) return;
  _toasts.push({ m, ms: dura }); if (_toasts.length > 3) _toasts.splice(0, _toasts.length - 3);
  /* Si el mensaje actual ya se leyó (más de 3 s), el nuevo lo reemplaza; si no, espera su turno */
  const t = $("#toast"); if (t && (!t.classList.contains("ver") || Date.now() - _toastDesde > 3000)) _toastSig();
}
document.addEventListener("click", e => { if (e.target.closest("#toast")) _toastSig(); });
function onda(btn, e) { const r = btn.getBoundingClientRect(), s = Math.max(r.width, r.height), i = document.createElement("i"); i.className = "rip"; i.style.cssText = `width:${s}px;height:${s}px;left:${(e.clientX || r.left + r.width / 2) - r.left - s / 2}px;top:${(e.clientY || r.top + r.height / 2) - r.top - s / 2}px`; btn.appendChild(i); setTimeout(() => i.remove(), 650); }
document.addEventListener("pointerdown", e => { const b = e.target.closest(".btn"); if (b && !b.disabled) onda(b, e); }, { passive: true });
function particulas(tipo = "confeti", n = 140) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.createElement("canvas"); c.className = "fx"; document.body.appendChild(c); const x = c.getContext("2d");
  const W = c.width = innerWidth * devicePixelRatio, H = c.height = innerHeight * devicePixelRatio; const cols = ["#d8b26e", "#f3ece2", "#b08a4a", "#c96f7c", "#e9d3a6", "#ffffff"];
  const P = []; const burst = (cx, cy, k) => { for (let i = 0; i < k; i++) { const a = Math.random() * Math.PI * 2, v = (tipo === "fuegos" ? 3 + Math.random() * 6 : 4 + Math.random() * 10) * devicePixelRatio; P.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (tipo === "fuegos" ? 0 : 6 * devicePixelRatio), r: (2 + Math.random() * 4) * devicePixelRatio, c: elegir(cols), l: 1, rot: Math.random() * 6 }); } };
  if (tipo === "fuegos") { for (let k = 0; k < 4; k++) setTimeout(() => burst(W * (.2 + Math.random() * .6), H * (.2 + Math.random() * .3), 70), k * 350); } else burst(W / 2, H * .6, n);
  let fin = performance.now() + 3200;
  (function paso(t) { x.clearRect(0, 0, W, H); P.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .25 * devicePixelRatio; p.vx *= .99; p.l -= .008; p.rot += .2; x.globalAlpha = Math.max(0, p.l); x.fillStyle = p.c; x.shadowColor = p.c; x.shadowBlur = 12; x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); x.restore(); });
    if (t < fin) requestAnimationFrame(paso); else c.remove(); })(performance.now());
}
function temblor(el) { el = el || $("#juego") || document.body; el.classList.remove("temblor"); void el.offsetWidth; el.classList.add("temblor"); vibrar([60, 40, 90]); }
function evento(titulo, texto, color = "#ff2bd6", ms = 2600) {
  const d = document.createElement("div"); d.className = "evento"; d.style.setProperty("--ec", color);
  d.innerHTML = `<div class="ev-caja"><h2>${esc(titulo)}</h2>${texto ? `<p>${esc(texto)}</p>` : ""}<button class="btn b-vidrio">${ico("check")}<span>Entendido</span></button></div>`;
  document.body.appendChild(d);
  /* El título se achica hasta entrar completo en el ancho del celular */
  const h = d.querySelector("h2"); let fs = parseFloat(getComputedStyle(h).fontSize) || 48;
  while (h.scrollWidth > h.clientWidth * .96 && fs > 22) { fs -= 2; h.style.fontSize = fs + "px"; }
  const cerrar = () => d.remove(); d.onclick = cerrar;
  if (ms) setTimeout(cerrar, Math.max(ms, 3200 + String(texto || "").length * 70));
}

/* ---------- Componentes ---------- */
function btn(act, label, variante = "b-vidrio", icono, o = {}) {
  return `<button class="btn ${variante} ${o.cls || ""}" type="button" data-act="${act}"${o.v != null ? ` data-v="${esc(o.v)}"` : ""}${o.dis ? " disabled" : ""}${o.titulo ? ` title="${esc(o.titulo)}"` : ""}${o.input ? ` data-input="${esc(o.input)}"` : ""}${o.libre ? " data-libre" : ""}>${icono ? ico(icono) : ""}<span>${label}</span></button>`;
}
/* carta({tipo, txt, sub, color, nivel, quien, clave, extra, grande, skin, cab, foto}) */
function carta(o) {
  const largo = String(o.txt || "").length > 140;
  /* skin "futbol": tarjeta tipo afiche con foto de cabecera, chip y título */
  const futbol = o.skin === "futbol";
  const cabFut = futbol ? `<div class="f-cab" style='--foto:${urlImg("img/futbol/cabecera-" + (o.foto || 1) + ".webp")}'><span class="f-chip">${esc(o.cab || "Fútbol")}</span></div><div class="f-titulo">¿Sabes de fútbol?</div>` : "";
  return `<div class="carta ${o.color || "t-vio"} ${o.vacia ? "vacia" : ""} ${futbol ? "f-trivia" : ""} anim" data-clave="${esc(o.clave || o.txt || "")}"><i class="esq a"></i><i class="esq b"></i><i class="esq c"></i><i class="esq d"></i>
    ${cabFut}
    <div class="c-head">${o.tipo ? `<span class="c-tipo">${esc(o.tipo)}</span>` : ""}${o.nivel ? `<span class="c-niv niv-${o.nivel}">${NIV_NOMBRE[o.nivel] || ""}</span>` : ""}</div>
    ${o.quien ? `<div class="c-quien">${esc(o.quien)}</div>` : ""}
    <div class="c-txt ${o.grande ? "gigante" : largo ? "largo" : ""}">${o.html ? o.txt : esc(o.txt || "")}</div>
    ${o.sub ? `<div class="c-sub">${o.htmlSub ? o.sub : esc(o.sub)}</div>` : ""}${o.extra || ""}</div>`;
}
const vacia = (txt, sub, tipo) => carta({ tipo: tipo || "Listos", txt, sub, color: "t-vio", vacia: true, clave: "vacia-" + txt });
const reloj = (fin, total) => `<div class="reloj" data-fin="${fin}" data-total="${total}" style="--p:1"><span>${Math.ceil(Math.max(0, fin - Date.now()) / 1000)}</span></div>`;
const marcador = (f, onIdx) => `<div class="marcador">${S.jug.map((j, i) => `<span class="${i === onIdx ? "on" : ""}">${esc(j.n)}: <b>${f(j, i)}</b></span>`).join("")}</div>`;
const pasos = items => `<div class="panel"><h3>Cómo se juega</h3><ul>${items.map(t => `<li>${t}</li>`).join("")}</ul></div>`;
function dadoHTML(v, o = {}) { return `<div class="dado ${o.cls || ""} ${o.anim ? "rueda" : ""}" data-v="${v}"${o.act ? ` data-act="${o.act}" data-v2="${o.v}" role="button"` : ""}>${"<i></i>".repeat(9)}</div>`; }

/* Relojes: un solo latido actualiza todos los contadores en pantalla. */
setInterval(() => {
  if (document.hidden || !M.id) return; // sin juego abierto no hay relojes: no se despierta al celular
  $$("[data-fin]").forEach(el => {
    const fin = +el.dataset.fin, tot = +el.dataset.total || 1, ms = Math.max(0, fin - Date.now()), s = Math.ceil(ms / 1000);
    const sp = el.querySelector("span"); if (sp && sp.textContent !== String(s)) { sp.textContent = s; if (s <= 3 && s > 0 && el.closest("#juego")) sfx("tic"); }
    el.style.setProperty("--p", Math.max(0, ms / (tot * 1000)).toFixed(3)); el.classList.toggle("urge", s <= 5 && s > 0);
  });
}, 200);

/* =====================================================================
   MOTOR DE JUEGOS
   Cada juego se registra con:  registrar("id", { inicio, vista, acc, ... })
     inicio()          → estado inicial del juego
     vista(st)         → HTML de la mesa (se vuelve a dibujar tras cada acción)
     acc.nombre(st, v) → qué pasa al tocar un botón con data-act="nombre"
     reglas: [...]     → «Cómo se juega»
     libres: [...]     → acciones que cualquiera puede tocar a distancia
     despues(raiz)     → dibujos extra (lienzos, ruletas) leyendo solo el HTML
   ===================================================================== */
const JUEGO = {};
function registrar(id, def) { JUEGO[id] = def; }
const M = { id: null, def: null, st: null, info: null, secretos: {}, alarmas: [], acciones: 0, waska: null };
function infoJuego(id) { return JUEGOS.find(j => j.id === id) || EXTRAS.find(j => j.id === id) || { id, nombre: id, cat: "retos" }; }
function colorCat(cat) { const c = CATEGORIAS.find(c => c.id === cat); return c ? c.color : "#00e5ff"; }
function imgJuego(id, mini) { return `img/${EXTRAS.some(e => e.id === id) ? "extra" : "juegos"}/${mini && MINI ? "mini/" : ""}${id}.webp`; }
/* Miniaturas (carpetas mini/ de img): si faltan en el servidor, se usan solas las fotos grandes y nunca queda una tarjeta vacía */
let MINI = true;
const imgMini = ruta => MINI ? ruta.replace(/^img\/(juegos|categorias|extra)\//, "img/$1/mini/") : ruta;
document.addEventListener("error", e => {
  const t = e.target; if (!t || t.tagName !== "IMG" || !/\/mini\//.test(t.src) || t.dataset.grande) return;
  t.dataset.grande = "1"; t.src = t.src.replace("/mini/", "/"); sinMinis();
}, true);
function sinMinis() { if (!MINI) return; MINI = false; if (window.pintarCategorias && $("#rdEje")) pintarCategorias(); }
{ const p = new Image(); p.onerror = sinMinis; p.src = "img/categorias/mini/retos.webp"; } // las categorías son fondo CSS: se prueban con una

function secreto(j, html, etiqueta = "Ver mi carta secreta") {
  if (!j || j === FANTASMA) return `<div class="secreto-box">${html}</div>`;
  M.secretos[j.id] = html;
  return `<div class="secreto-box" data-sec="${j.id}" data-nombre="${esc(j.n)}" data-etq="${esc(etiqueta)}"><div class="info">Solo <b>${esc(j.n)}</b> puede ver esto.</div></div>`;
}
function llenarSecretos(raiz, propios, local) {
  $$("[data-sec]", raiz).forEach(b => {
    const id = b.dataset.sec;
    if (propios) { b.innerHTML = propios[id] != null ? `<div class="info">Tu carta secreta, <b>${esc(b.dataset.nombre)}</b>:</div>${propios[id]}` : `<div class="info">${ico("eye-off")} La carta de <b>${esc(b.dataset.nombre)}</b> es secreta.</div>`; return; }
    if (local && !local(id)) { b.innerHTML = `<div class="info">${ico("smartphone")} <b>${esc(b.dataset.nombre)}</b> lo ve en su propio celular.</div>`; return; }
    b.innerHTML = `<div class="info">Pásale el celular a <b>${esc(b.dataset.nombre)}</b> y que nadie más mire.</div><button class="btn b-vio" type="button" data-ver-sec="${id}">${ico("eye")}<span>${esc(b.dataset.etq)}</span></button>`;
  });
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-ver-sec]"); if (!b) return; const h = M.secretos[b.dataset.verSec]; if (h == null) return;
  const md = modal({ titulo: "Solo para tus ojos", cuerpo: `<div class="escena" id="secCuerpo">${h}</div>`, pie: `<button class="btn b-sig full" data-cerrar>${ico("eye-off")}<span>Ya lo vi, ocultar</span></button>`, color: "#7c5cff", alCerrar: () => { M.secModal = null; } });
  $(".modal-box", md).dataset.juego = "1"; M.secModal = { pid: b.dataset.verSec, el: md };
});
function alarma(fin, fn) { const id = setTimeout(() => { M.alarmas = M.alarmas.filter(a => a !== id); if (!M.id || (window.NET && NET.esInvitado())) return; try { fn(M.st); } catch (e) { console.error(e); } dibujar(); waskaPendiente(); }, Math.max(0, fin - Date.now())); M.alarmas.push(id); }
/* La Waska que esperó a que termine un cronómetro sale ahora, sin taparse con otro aviso (¡BUM!, etc.). */
function waskaPendiente() {
  if (!M.waskaPend || !M.id || M.alarmas.length) return;
  if (document.querySelector(".evento")) { setTimeout(waskaPendiente, 700); return; }
  M.waskaPend = false; waskaQuizas(); dibujar();
}
function pararAlarmas() { M.alarmas.forEach(clearTimeout); M.alarmas = []; }

/* Fondo de cada juego: fotos de la previa; los juegos de pareja usan las fotos de pareja */
const FONDOS_JUEGO = { grupo: ["grupo-1", "grupo-2"], pareja: ["pareja-1", "pareja-2"] };
const fondoJuego = info => `img/fondos-juego/${elegir(FONDOS_JUEGO[info.para === "pareja" || info.cat === "pareja" ? "pareja" : "grupo"])}.jpg`;
function abrirJuego(id, o = {}) {
  const info = infoJuego(id), def = JUEGO[id]; if (!def) { toast("Este juego todavía no está disponible."); return; }
  if (window.puedeJugar && !puedeJugar(id)) { toast("Tu cuenta no tiene este juego. Pídeselo al administrador."); return; }
  if (info.solo18 && !S.adulto) { pedir18(() => abrirJuego(id, o)); return; }
  const min = info.min || 1; if (!o.mirror && nJug() < min) { toast(min === 1 ? "Agrega al menos un jugador" : `Este juego necesita al menos ${min} jugadores`); abrirJugadores(() => { if (nJug() >= min) abrirJuego(id, o); }); return; }
  pararAlarmas(); M.id = id; M.def = def; M.info = info; M.secretos = {}; M.frase = fraseJuego(id);
  M.st = o.mirror ? {} : (def.inicio ? def.inicio() : {}); if (S.turno >= nJug()) S.turno = 0;
  const c = colorCat(info.cat), el = $("#juego");
  el.hidden = false; el.style.setProperty("--c", c); el.style.setProperty("--img", urlImg(imgJuego(id))); el.style.setProperty("--fondo", urlImg(fondoJuego(info)));
  el.innerHTML = `<div class="j-bg"></div>
   <header class="j-top">
     <button class="top-btn" data-motor="salir" aria-label="Volver al inicio">Volver</button>
     <div class="j-tit"><img src="${imgJuego(id, true)}" alt=""><div><small>${esc((CATEGORIAS.find(x => x.id === info.cat) || {}).nombre || "Extra")}</small><h2>${esc(info.nombre)}</h2></div></div>
     <button class="top-btn" data-motor="reglas" aria-label="Cómo se juega">Reglas</button>
     <button class="top-btn" data-motor="jugadores" aria-label="Jugadores">Mesa</button>
   </header>
   <div class="j-cuerpo" id="jCuerpo">
     <p class="j-frase" id="jFrase">${M.frase ? "«" + esc(M.frase) + "»" : ""}</p>
     <div class="j-niveles" id="jNiveles"></div>
     <div id="jWaska"></div>
     <div class="j-turno" id="jTurno"></div>
     <div class="escena" id="escena"></div>
   </div>
   <footer class="j-pie" id="jPie"></footer>`;
  document.body.style.overflow = "hidden"; sfx("whoosh");
  if (window.estad) estad("juego", id);
  if (!o.mirror) dibujar();
}
function cerrarJuego() {
  pararAlarmas(); if (M.secModal) { try { M.secModal.el.cerrar(); } catch (e) {} M.secModal = null; } if (M.def && M.def.alSalir) try { M.def.alSalir(M.st); } catch (e) {}
  M.id = null; M.def = null; M.st = null; const el = $("#juego"); el.hidden = true; el.innerHTML = ""; document.body.style.overflow = "";
  if (window.NET && NET.esAnfitrion()) NET.publicar(true);
  if (window.pintarMesa) pintarMesa();
}
function barraNiveles() {
  if (!M.info || !M.info.nivel) return "";
  return `<div class="seg" role="tablist">${NIVELES.map(([v, l]) => `<button class="niv-${v} ${nivelActual() === v ? "on" : ""}" data-motor="nivel" data-v="${v}">${l}</button>`).join("")}</div>`;
}
function barraTurno() {
  if (!nJug() || (M.def && M.def.sinTurno)) return "";
  const j = turnoJ(); return `${avatarHTML(j)}<span>Turno de</span><b>${esc(j.n)}</b>`;
}
function piePagina() {
  return S.jug.map((j, i) => `<button class="pj ${i === idxTurno() && !(M.def && M.def.sinTurno) ? "on" : ""}" data-motor="sorbo" data-v="${i}" title="Sumar un sorbo a ${esc(j.n)}">${avatarHTML(j)}<span>${esc(j.n)}</span><em>${j.sorbos || 0}</em>${M.def && M.def.puntos ? `<em class="pts">${j.pts || 0} pts</em>` : ""}</button>`).join("");
}
/* Dibuja todo (anfitrión o un solo celular) y avisa a los de a distancia. */
function dibujar() {
  if (!M.id) return; const esc_ = $("#escena"); if (!esc_) return;
  M.secretos = {};
  let html = ""; try { html = M.def.vista(M.st); } catch (e) { console.error(e); html = vacia("Algo salió mal en este juego.", String(e.message || e)); }
  pintarEscena(html, { niveles: barraNiveles(), turno: barraTurno(), pie: piePagina(), waska: waskaHTML() });
  if (window.NET && NET.esAnfitrion()) { NET.publicar(); llenarSecretos($("#escena"), null, id => { const j = jugPorId(id); return !j || !j.dev || j.dev === NET.yo; }); }
  else llenarSecretos($("#escena"));
  if (M.secModal) { const h = M.secretos[M.secModal.pid], c = $("#secCuerpo", M.secModal.el); if (h == null) M.secModal.el.cerrar(); else if (c) c.innerHTML = h; }
}
/* ---------- Seguridad: limpia el HTML que llega de otro celular (juego a distancia) ----------
   Quita etiquetas peligrosas, atributos on…= y enlaces javascript:, aunque alguien manipule la sala. */
const _NO_TAGS = new Set(["script", "iframe", "frame", "frameset", "object", "embed", "applet", "link", "meta", "base", "style", "form", "foreignobject", "noscript", "template", "audio", "video", "source", "portal"]);
const _URL_ATTR = /^(href|src|xlink:href|action|formaction|srcset|poster|background|ping|data)$/i;
function limpiarHTML(html) {
  if (!html) return "";
  const t = document.createElement("template"); t.innerHTML = String(html);
  const w = document.createTreeWalker(t.content, NodeFilter.SHOW_ELEMENT), quitar = [];
  while (w.nextNode()) {
    const el = w.currentNode;
    if (_NO_TAGS.has(el.localName)) { quitar.push(el); continue; }
    [...el.attributes].forEach(a => {
      const n = a.name.toLowerCase(), v = a.value.replace(/[\u0000-\u0020]/g, "").toLowerCase();
      if (n.startsWith("on") || n === "srcdoc" || n === "is") el.removeAttribute(a.name);
      else if (_URL_ATTR.test(n) && !(n === "data" && el.localName !== "object") && /^(javascript|vbscript|data:(?!image\/(png|jpe?g|gif|webp);))/.test(v)) el.removeAttribute(a.name);
      else if (n === "style" && /(javascript:|expression\(|url\(\s*['"]?\s*(javascript|data:(?!image)))/.test(v)) el.removeAttribute(a.name);
    });
  }
  quitar.forEach(el => el.remove());
  return t.innerHTML;
}
function pintarEscena(html, partes) {
  const e = $("#escena"); if (!e) return;
  const antes = new Set($$("[data-clave]", e).map(x => x.dataset.clave));
  const vals = {}; $$("input[id],textarea[id]", e).forEach(i => { vals[i.id] = i.value; }); const foco = document.activeElement && e.contains(document.activeElement) ? document.activeElement.id : null;
  e.innerHTML = html;
  Object.entries(vals).forEach(([id, v]) => { const i = document.getElementById(id); if (i && !i.value && v) i.value = v; }); if (foco) { const f = document.getElementById(foco); if (f) try { f.focus(); } catch (x) {} }
  $$(".anim[data-clave]", e).forEach(x => { if (antes.has(x.dataset.clave)) x.classList.remove("anim"); });
  $("#jNiveles").innerHTML = partes.niveles || ""; $("#jTurno").innerHTML = partes.turno || ""; $("#jTurno").hidden = !partes.turno;
  $("#jPie").innerHTML = partes.pie || ""; $("#jWaska").innerHTML = partes.waska || "";
  if (M.def && M.def.despues) try { M.def.despues(e); } catch (er) { console.error(er); }
}
/* Ejecuta una acción. «de» = id del jugador que la pidió a distancia. */
function ejecutar(act, v, de) {
  if (!M.id || !M.def) return;
  if (typeof act !== "string" || !M.def.acc || !Object.prototype.hasOwnProperty.call(M.def.acc, act)) return;
  const f = M.def.acc[act]; if (typeof f !== "function") return;
  try { const r = f.call(M.def.acc, M.st, v, de); if (r === false) return; } catch (e) { console.error(e); toast("Ups: " + (e.message || e)); }
  if (cuentaWaska(act)) { M.acciones++; waskaQuizas(); }
  dibujar();
}
function motor(act, v, de) {
  if (act === "salir") { if (window.NET && NET.esInvitado()) { if (NET.compartida) NET.enviar("$salir"); else toast("El anfitrión elige el juego. Puedes salir de la partida desde el menú ☰."); return; } cerrarJuego(); return; }
  if (act === "reglas") { mostrarReglas(M.id); return; }
  if (act === "jugadores") { abrirJugadores(); return; }
  if (window.NET && NET.esInvitado()) { NET.enviar("$" + act, v); return; }
  if (act === "nivel") { if (!NIVELES.some(n => n[0] === v)) return; if (v === "hot" && !S.adulto) { pedir18(() => motor("nivel", "hot")); return; } S.nivel = v; guardar(); if (M.def && M.def.alNivel) M.def.alNivel(M.st); sfx("click"); dibujar(); if (window.pintarMesa) pintarMesa(); return; }
  if (act === "sorbo") { const j = S.jug[+v]; if (j) { sumarSorbos(j, 1); sfx("click"); toast(`${j.n}: +1 sorbo (lleva ${j.sorbos})`); dibujar(); } return; }
}
document.addEventListener("click", e => {
  const m = e.target.closest("[data-motor]"); if (m && m.closest("#juego")) { motor(m.dataset.motor, m.dataset.v); return; }
  const a = e.target.closest("[data-act]"); if (!a || !(a.closest("#juego") || a.closest(".modal-box[data-juego]")) || a.disabled) return;
  const act = a.dataset.act; let v = a.dataset.v != null ? a.dataset.v : a.dataset.v2;
  if (a.dataset.input) { const inp = document.querySelector(a.dataset.input); v = inp ? inp.value.trim() : ""; if (!v) { toast("Escribe algo primero"); return; } if (inp) inp.value = ""; }
  if (window.NET && NET.esInvitado()) { NET.enviar(act, v); return; }
  sfx("click"); ejecutar(act, v);
});

/* ---------- ¡Alerta Waska!: una regla sorpresa de vez en cuando ---------- */
/* Toques que NO son jugadas (dibujar, elegir color, subir la apuesta, marcar dados…): no cuentan para la Waska.
   "*" = ese juego nunca saca Waska. */
const WASKA_NO = {
  dibuja: ["sacar", "trazo", "color", "borrar", "deshacer"], haz: ["meta"], futbol: ["nivelF"], subasta: ["mas", "menos"],
  anotador: ["casilla", "deshacer", "ver", "pos", "cerrar", "nueva", "nuevaSi"], dudo: ["n", "v"], cacho: ["guardar"], strip: ["modo", "marcar"], karaoke: ["nota"],
  llama: ["verMazos", "borrarAc"], conocete: ["modo"], mentiras: ["modo", "tema"], mini: ["modo"], canta: ["voz", "ver"],
  loteria: ["voz"], emojis: ["ver"], juerga: ["mazo"], temporada: ["mazo"], reflejos: ["empezar"], ludo: ["modo", "mover"], mis: "*"
};
function cuentaWaska(act) { const l = WASKA_NO[M.id]; return !(l === "*" || (l && l.includes(act))); }
function waskaQuizas() {
  if (!S.opt.waska || !CARTAS.waska) return;
  if (M.waska && M.waska.quedan > 0) { M.waska.quedan--; if (M.waska.quedan <= 0) { M.waska = null; toast("Se terminó la regla Waska. ¡Libres!"); } return; }
  const porRonda = Math.max(2, S.jug.length || 2);
  if (!M.prox) M.prox = 14 + rnd(10);
  /* Con un cronómetro o una ruleta en marcha no se interrumpe: la Waska espera a la siguiente jugada. */
  if (M.acciones >= M.prox && M.alarmas.length) { M.waskaPend = true; return; }
  if (M.acciones >= M.prox) { M.acciones = 0; M.prox = 14 + rnd(10); const r = llenar(sacar("waska", CARTAS.waska.reglas)); M.waska = { txt: r, quedan: 3 * porRonda, porRonda }; sfx("waska"); vibrar([80, 50, 80]); evento("¡Alerta Waska!", r + " Dura 3 rondas.", "#ffc233", 9000); }
}
function waskaHTML() { if (!M.waska) return ""; const r = Math.ceil(M.waska.quedan / (M.waska.porRonda || 1)); return `<div class="ley" style="margin:0 auto 12px">${ico("bell")} <b>Waska:</b> ${esc(M.waska.txt)} <small>(${r === 1 ? "última ronda" : `quedan ${r} rondas`})</small></div>`; }

/* ---------- Ayudantes para juegos de cartas ---------- */
/* Respuesta típica: cumplió / no cumplió. */
function resultado(st, ok, o = {}) {
  const j = o.j || turnoJ();
  marcar(j, ok);
  if (ok) { sfx("ok"); toast(fraseDe(FRASES.cumplio) + (o.txtOk ? " " + o.txtOk : "")); }
  else { const n = o.sorbos || castigoSorbos(o.nivel); sumarSorbos(j, n); sfx("no"); temblor(); toast(`${fraseDe(FRASES.nocumplio)} ${j.n}: ${llenar("toma " + sorbosTxt(n), { yo: j })}.`); }
  if (o.siguiente !== false) siguienteTurno();
}
function mazoCustom(tipo) { return (S.custom || []).filter(c => c.tipo === tipo && (!c.nivel || c.nivel === nivelActual() || c.nivel === "todos")).map(c => c.txt); }

/* ---------- Desliza la carta: a la derecha = cumplió, a la izquierda = toma ----------
   Funciona en cualquier carta que tenga los botones «Cumplió» (data-act="ok") y
   «No cumplió» (data-act="no") justo debajo. Al soltar pasado el umbral, se toca ese botón,
   así que sirve igual a distancia (lo envía el anfitrión o el invitado con su turno). */
let _sw = null;
function cartaDeslizable(el) {
  const sib = el && el.nextElementSibling; if (!el || !sib || !el.classList.contains("carta")) return null;
  const ok = sib.querySelector('[data-act="ok"]'), no = sib.querySelector('[data-act="no"]');
  if (!ok || !no || ok.disabled || no.disabled) return null;
  /* Invitado fuera de su turno: no se desliza (los botones no le responden) */
  if (window.NET && NET.esInvitado() && $("#juego").classList.contains("no-es-mi-turno") && !ok.hasAttribute("data-libre")) return null;
  return { ok, no };
}
document.addEventListener("pointerdown", e => {
  if (e.button > 0 || e.target.closest("button,input,textarea,select,a")) return;
  const el = e.target.closest("#escena .carta"); const par = el && cartaDeslizable(el); if (!par) return;
  _sw = { el, par, x0: e.clientX, dx: 0, id: e.pointerId, ancho: el.offsetWidth || 300 };
  el.classList.remove("anim"); el.classList.add("deslizando");
  if (!el.querySelector(".desliza-pista")) el.insertAdjacentHTML("beforeend", `<div class="desliza-pista" aria-hidden="true"><span>← toma</span><span>cumplió →</span></div>`);
}, { passive: true });
document.addEventListener("pointermove", e => {
  if (!_sw || e.pointerId !== _sw.id) return;
  const d = e.clientX - _sw.x0; _sw.dx = d;
  _sw.el.style.transform = `translateX(${d}px) rotate(${(d / 22).toFixed(2)}deg)`;
  _sw.el.dataset.dir = Math.abs(d) < 24 ? "" : d > 0 ? "ok" : "no";
}, { passive: true });
function _swFin(e, cancelado) {
  if (!_sw || (e && e.pointerId !== _sw.id)) return;
  const s = _sw; _sw = null; const el = s.el, umbral = Math.max(90, s.ancho * .26);
  const reset = () => { if (!el.isConnected) return; el.style.transition = ""; el.style.transform = ""; el.style.opacity = ""; el.dataset.dir = ""; el.classList.remove("deslizando"); };
  if (cancelado || Math.abs(s.dx) < umbral) { el.style.transition = "transform .25s ease, opacity .25s"; el.style.transform = ""; el.dataset.dir = ""; setTimeout(reset, 260); return; }
  const dir = s.dx > 0 ? 1 : -1;
  el.style.transition = "transform .26s ease-in, opacity .26s"; el.style.transform = `translateX(${dir * window.innerWidth}px) rotate(${dir * 26}deg)`; el.style.opacity = "0";
  sfx("click");
  setTimeout(() => { (dir > 0 ? s.par.ok : s.par.no).click(); setTimeout(reset, 400); }, 230);
}
document.addEventListener("pointerup", e => _swFin(e, false));
document.addEventListener("pointercancel", e => _swFin(e, true));

/* ---------- Ruedas (ruleta, castigos, brindis, Preguntados) y botella ---------- */
const ROT_PREV = {};
function ruedaHTML(id, segs, rot, centro) {
  return `<div class="ruleta-box"><div class="ruleta-flecha"></div><canvas id="${id}" class="rueda" width="720" height="720" data-seg="${esc(JSON.stringify(segs))}" data-rot="${rot || 0}"></canvas><div class="ruleta-centro">${centro || ""}</div></div>`;
}
/* Ángulo final para que el segmento k quede bajo la flecha */
function girarA(prev, k, n) { const a = 360 / n, obj = (360 - (k * a + a / 2) + (rnd(Math.floor(a * .6)) - a * .3)) % 360, cur = ((prev % 360) + 360) % 360; return prev + 1440 + ((obj - cur + 360) % 360); }
function animarGiro(el, rot, prop = "transform", fmt = r => `rotate(${r}deg)`) {
  const prev = ROT_PREV[el.id];
  if (prev == null || prev === rot) { el.style.transition = "none"; el.style.transform = fmt(rot); void el.offsetWidth; el.style.transition = ""; }
  else { el.style.transition = "none"; el.style.transform = fmt(prev); void el.offsetWidth; el.style.transition = ""; requestAnimationFrame(() => { el.style.transform = fmt(rot); }); }
  ROT_PREV[el.id] = rot;
}
function dibujarRuedas(raiz) {
  $$("canvas.rueda", raiz).forEach(c => {
    let segs = []; try { segs = JSON.parse(c.dataset.seg); } catch (e) {} const x = c.getContext("2d"), W = c.width, R = W / 2 - 6, n = segs.length || 1, a = Math.PI * 2 / n;
    x.clearRect(0, 0, W, W);
    segs.forEach((s, i) => { const a0 = -Math.PI / 2 + i * a; const g = x.createRadialGradient(W / 2, W / 2, R * .2, W / 2, W / 2, R); g.addColorStop(0, s.c); g.addColorStop(1, shade(s.c, -35));
      x.beginPath(); x.moveTo(W / 2, W / 2); x.arc(W / 2, W / 2, R, a0, a0 + a); x.closePath(); x.fillStyle = g; x.fill(); x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 3; x.stroke();
      x.save(); x.translate(W / 2, W / 2); x.rotate(a0 + a / 2); x.textAlign = "right"; x.fillStyle = "#fff"; x.shadowColor = "rgba(0,0,0,.8)"; x.shadowBlur = 8;
      x.font = `800 ${n > 10 ? 26 : 32}px Rajdhani, sans-serif`; const t = String(s.t).toUpperCase(); x.fillText(t.length > 14 ? t.slice(0, 13) + "…" : t, R - 22, 10); x.restore(); });
    x.beginPath(); x.arc(W / 2, W / 2, R, 0, Math.PI * 2); x.strokeStyle = "rgba(255,255,255,.8)"; x.lineWidth = 8; x.stroke();
    for (let i = 0; i < n * 2; i++) { const an = -Math.PI / 2 + i * a / 2; x.beginPath(); x.arc(W / 2 + Math.cos(an) * (R - 2), W / 2 + Math.sin(an) * (R - 2), 6, 0, Math.PI * 2); x.fillStyle = i % 2 ? "#ffc233" : "#fff"; x.shadowColor = "#ffc233"; x.shadowBlur = 10; x.fill(); }
    animarGiro(c, +c.dataset.rot || 0);
  });
  $$("[data-giro]", raiz).forEach(el => animarGiro(el, +el.dataset.giro || 0, "transform", r => `translate(-50%,-50%) rotate(${r}deg)`));
}
function shade(hex, p) { const n = parseInt(String(hex).replace("#", ""), 16); if (isNaN(n)) return hex; const f = v => Math.max(0, Math.min(255, v + Math.round(2.55 * p))); return "#" + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, "0")).join(""); }
const PALETA = ["#ff2bd6", "#00c2ff", "#ffb020", "#22d38a", "#7c5cff", "#ff5a3d", "#ff4fd8", "#00e5ff", "#ffd23f", "#3dff9a", "#9b6bff", "#ff7a59"];
/* Baraja francesa */
const PALOS = [["♠", 0], ["♥", 1], ["♦", 1], ["♣", 0]], RANGOS = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const nuevaBaraja = () => mezclar([].concat(...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(v => PALOS.map((p, i) => ({ v, p: i })))));
function naipeHTML(c, o = {}) { if (!c || o.dorso) return `<div class="naipe dorso ${o.cls || ""}" ${o.act ? `data-act="${o.act}" data-v="${o.v}" role="button"` : ""}></div>`; const [s, r] = PALOS[c.p];
  return `<${o.act ? "button" : "div"} class="naipe ${r ? "r" : ""} ${o.cls || ""} ${o.anim ? "anim" : ""}" ${o.act ? `type="button" data-act="${o.act}" data-v="${o.v}"` : ""}><span class="np-e">${RANGOS[c.v]}<br>${s}</span>${RANGOS[c.v]}${s}<span class="np-e2">${RANGOS[c.v]}<br>${s}</span></${o.act ? "button" : "div"}>`; }
/* Tirar dados */
const tirarDados = n => Array.from({ length: n }, () => 1 + rnd(6));
