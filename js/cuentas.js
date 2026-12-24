/* =====================================================================
   CUENTAS · inicio de sesión, tiempo de acceso y panel de administrador
   Base de datos propia de la versión 3 (app nueva):
   Firebase «previaor» (acceso/cuentas, ocultos, pedidos, códigos…)
   ===================================================================== */
"use strict";

/* Usuarios fijos (sha256 de "laprevia|usuario|PIN" : sexo : admin). Los demás se crean desde el panel. */
const USUARIOS = [
  "092fc9aacc181e45b05a71f097b04e628373cebd9dbee63e21cdef29ed75dd43:m:admin"  // zeus (super administrador)
];
const RESERVADOS = ["zeus", "hera", "eris", "ares"]; // nombres que nadie puede registrar
const DB_URL = "https://previaor-default-rtdb.firebaseio.com";
/* Clave web de Firebase (Configuración del proyecto → General). Si la dejas vacía, el panel la pide una vez. */
const FIREBASE_API_KEY = "AIzaSyCTDigs9Ht8WsYnKCJXZg7pd4iqez3MU2w";
const PLANES = [[1, "1 día"], [3, "3 días"], [7, "1 semana"], [14, "2 semanas"], [30, "1 mes"], [90, "3 meses"], [180, "6 meses"], [365, "1 año"]];
const TS = { ".sv": "timestamp" }, INC = { ".sv": { increment: 1 } };
const EN_PLAY = location.protocol === "file:" && /(^|[?&])tienda=play(&|$)/.test(location.search);
let CUENTA = null; window.CUENTA = null;

/* La base de pruebas solo se puede cambiar en la computadora del desarrollador (localhost). */
function dbBase() { return (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && ls.get("c2_db_test", null)) || DB_URL; }
async function db(metodo, ruta, cuerpo, tok) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(dbBase().replace(/\/+$/, "") + "/" + ruta + ".json" + (tok ? "?auth=" + encodeURIComponent(tok) : ""), { method: metodo, headers: { "Content-Type": "application/json" }, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo), signal: ctl.signal });
    if (!r.ok) throw new Error("HTTP " + r.status); const x = await r.text(); return x ? JSON.parse(x) : null;
  } finally { clearTimeout(t); }
}
async function sha256(s) {
  const b = new TextEncoder().encode(s);
  if (window.crypto && crypto.subtle) { const h = await crypto.subtle.digest("SHA-256", b); return [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, "0")).join(""); }
  throw new Error("Este navegador no permite iniciar sesión (abre la página con https).");
}
const finDe = c => (+c.inicio || 0) + (+c.dias || 0) * 864e5;
const vigente = c => !!c && !c.pausa && (!c.inicio || Date.now() < finDe(c));
function fechaCorta(ts) { try { return new Date(ts).toLocaleString("es-BO", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }); } catch (e) { return new Date(ts).toISOString().slice(0, 16); } }
const diasTxt = d => (PLANES.find(p => p[0] === +d) || [0, d + " días"])[1];
function cuentaRestante() {
  const c = ls.get("c2_cuenta", null); if (!CUENTA || !CUENTA.creada || !c || !c.inicio) return CUENTA && CUENTA.admin ? "Administrador" : "";
  const ms = finDe(c) - Date.now(); if (ms <= 0) return "acceso terminado"; return ms < 864e5 ? `quedan ${Math.max(1, Math.ceil(ms / 36e5))} h` : `quedan ${Math.ceil(ms / 864e5)} días`;
}
let OCULTOS = ls.get("c2_ocultos", {});
const esOculto = id => !(CUENTA && CUENTA.admin) && !!OCULTOS[id];
function puedeJugar(id) {
  if (CUENTA && CUENTA.admin) return true; if (OCULTOS[id]) return false;
  if (CUENTA && CUENTA.creada) { const c = ls.get("c2_cuenta", null); if (c && c.juegos && c.juegos !== "todos") return !!c.juegos[id]; }
  return true;
}
async function cargarOcultos() { try { OCULTOS = (await db("GET", "acceso/ocultos")) || {}; ls.set("c2_ocultos", OCULTOS); } catch (e) {} }

/* ---------- Sesión ---------- */
function sesionGuardar(s) { try { if (!s.t) s.t = Date.now(); sessionStorage.setItem("c2_sesion", JSON.stringify(s)); } catch (e) {} }
const SESION_HORAS = 14;
function sesionLeer() {
  try { const s = JSON.parse(sessionStorage.getItem("c2_sesion") || "null"); if (!s || typeof s.u !== "string") return null;
    if (s.t && Date.now() - s.t > SESION_HORAS * 36e5) { sessionStorage.removeItem("c2_sesion"); return null; }
    /* Seguridad: el permiso de administrador no se lee de la pestaña; se vuelve a calcular con la lista fija. */
    const fija = typeof s.h === "string" ? USUARIOS.find(x => x.split(":")[0] === s.h) : null;
    s.admin = !!fija && fija.split(":")[2] === "admin"; if (fija) delete s.creada;
    return s; } catch (e) { return null; }
}
/* En algunos celulares la sesión de la pestaña se pierde al recargar: se deja una copia de 15 segundos. */
window.addEventListener("pagehide", () => { const s = sesionLeer(); if (s) ls.set("c2_paso", { s, t: Date.now() }); else ls.del("c2_paso"); });
(function () { const p = ls.get("c2_paso", null); ls.del("c2_paso"); if (p && p.s && !sesionLeer() && Date.now() - p.t < 15000) sesionGuardar(p.s); })();

/* Intentos fallidos: se guardan en el celular y la espera crece (30 s, 2 min, 10 min, 30 min). */
const _lg = () => ls.get("c2_lgf", { n: 0, hasta: 0 });
function _lgFallo() { const f = _lg(); f.n = (f.n || 0) + 1; if (f.n % 5 === 0) { const min = [0.5, 2, 10, 30][Math.min(3, f.n / 5 - 1)]; f.hasta = Date.now() + min * 60000; } ls.set("c2_lgf", f); return f; }
const _lgEspera = () => Math.max(0, (_lg().hasta || 0) - Date.now());
function _lgTexto(ms) { const s = Math.ceil(ms / 1000); return s >= 120 ? `${Math.ceil(s / 60)} minutos` : `${s} segundos`; }
function lgError(m) { const e = $("#lgErr"); e.textContent = m; e.className = "msg-error"; const f = $("#lgForm"); f.classList.remove("sacude"); void f.offsetWidth; f.classList.add("sacude"); }
/* Demasiados intentos: cuenta regresiva a la vista (el lector de pantalla oye el tiempo una sola vez) y Chopi se duerme */
const _lgReloj = ms => { const s = Math.ceil(ms / 1000); return s < 60 ? `${s} s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
function lgEsperar(antes) {
  clearInterval(window._lgCuenta); lgError("");
  const e = $("#lgErr");
  e.innerHTML = `${esc(antes)} espera <span class="lg-reloj" aria-hidden="true"></span><span class="lg-sr">${_lgTexto(_lgEspera())}</span>.`;
  const r = e.querySelector(".lg-reloj");
  const pinta = () => {
    if (!r.isConnected) return clearInterval(window._lgCuenta);   // otro mensaje ya la reemplazó
    const w = _lgEspera();
    if (!w) { clearInterval(window._lgCuenta); e.textContent = ""; if (window.Chopi) Chopi.despertar(); return; }
    r.textContent = _lgReloj(w);
  };
  pinta(); window._lgCuenta = setInterval(pinta, 1000);
  if (window.Chopi) Chopi.resultado("bloqueado");
}
async function cuentaRemota(u, h) {
  if (!/^[a-z0-9_-]{4,20}$/.test(u) || RESERVADOS.includes(u)) return null;
  $("#lgErr").textContent = "Revisando tu cuenta…"; $("#lgErr").className = "msg-error msg-ok";
  let c; try { c = await db("GET", "acceso/cuentas/" + u); } catch (e) { return "sinred"; } finally { $("#lgErr").textContent = ""; }
  if (!c || c.h !== h) return null;
  if (c.pausa) { lgError("Tu cuenta está pausada. Habla con el administrador."); return "pausada"; }
  if (!c.inicio) { try { await db("PUT", "acceso/cuentas/" + u + "/inicio", TS); c.inicio = (await db("GET", "acceso/cuentas/" + u + "/inicio")) || Date.now(); } catch (e) { c.inicio = Date.now(); } }
  if (Date.now() >= finDe(c)) { lgError(`Tu acceso terminó el ${fechaCorta(finDe(c))}.`); botonPedir(u); return "terminado"; }
  ls.set("c2_cuenta", { u, h, sx: c.sx || "", dias: c.dias, inicio: c.inicio, juegos: c.juegos || "todos" });
  return { u, h, sx: c.sx || "", creada: true };
}
function botonPedir(u) { const ya = $("#lgPedir"); if (ya) ya.remove(); $("#lgErr").insertAdjacentHTML("afterend", `<button class="btn b-sig sm full" type="button" id="lgPedir" style="margin-bottom:10px"><span>Pedir más tiempo para «${esc(u)}»</span></button>`); $("#lgPedir").onclick = () => pedirTiempo(u, ""); }
async function entrar(u, pin) {
  const h = await sha256(`laprevia|${u}|${pin}`);
  const fija = USUARIOS.find(x => x.split(":")[0] === h);
  let acc = fija ? { u, h, sx: fija.split(":")[1] || "", admin: fija.split(":")[2] === "admin" } : null;
  if (!acc) {
    const r = await cuentaRemota(u, h); if (r === "pausada" || r === "terminado") return r;
    if (r === "sinred") { const c = ls.get("c2_cuenta", null); if (c && c.u === u && c.h === h && vigente(c)) acc = { u, h, sx: c.sx, creada: true }; else { lgError("Sin internet no puedo revisar tu cuenta."); return "sinred"; } }
    else acc = r;
  }
  if (!acc) {
    const f = _lgFallo(), q = 5 - (f.n % 5); $("#lgPin").value = "";
    if (_lgEspera()) { lgEsperar("Usuario o PIN incorrectos. Demasiados intentos:"); return "bloqueado"; }
    lgError(`Usuario o PIN incorrectos. Te ${q === 1 ? "queda 1 intento" : `quedan ${q} intentos`}.`); return "incorrecto";
  }
  ls.del("c2_lgf"); if (!acc.creada) ls.del("c2_cuenta");
  /* Otra cuenta en este celular: se empieza de cero. */
  const duenio = ls.get("c2_duenio", null);
  if (duenio !== u) { ["c2_estado", "c2_mazos", "c2_sala"].forEach(k => ls.del(k)); ls.set("c2_duenio", u); S.jug = []; S.turno = 0; S.custom = []; S.xp = 0; MAZOS = {}; }
  ls.del("c2_cerr_" + u); try { sessionStorage.removeItem("c2_statin"); } catch (e) {}
  /* Chopi celebra (como máximo 600 ms) y luego se abre el juego con la bienvenida de siempre */
  sesionGuardar(acc); if (window.Chopi) await Chopi.celebrar(); iniciarSesion(acc, true); return "ok";
}
function iniciarSesion(acc, recien) {
  CUENTA = acc; window.CUENTA = acc; document.documentElement.classList.add("con-sesion");
  $("#login").hidden = true; $("#app").hidden = false;
  cargarEstado(); if (window.aplicarAndroid) aplicarAndroid(); if (window.aplicarTema) aplicarTema(); if (window.NAVIDAD) NAVIDAD.aplicar(); pintarInicio();
  if (recien) setTimeout(() => { particulas("fuegos"); sfx("win"); evento(acc.sx === "f" ? "¡Bienvenida!" : acc.sx === "m" ? "¡Bienvenido!" : "¡Hola!", llenar(fraseDe(FRASES.login), { yo: { n: acc.u, sx: acc.sx } }), "#ff2bd6", 8000); }, 500);
  cargarOcultos().then(() => { if (!M.id) { pintarCategorias(); pintarJuegos(false); } });
  setTimeout(() => { estad("entrada"); revisarCierre(); revisarAnuncio(); }, 2500);
  if (window.NET) NET.reanudar();
}
function cerrarSesion() {
  confirmar("¿Cerrar sesión?", "Se borran los jugadores y la partida de este celular. La siguiente cuenta empieza de cero.", () => {
    try { sessionStorage.clear(); } catch (e) {} ["c2_estado", "c2_mazos", "c2_cuenta", "c2_paso"].forEach(k => ls.del(k));
    if (window.NET && NET.sala) NET.salir(true); setTimeout(() => location.reload(), 200);
  }, "Cerrar sesión", "#ff3d5a");
}
function expulsar(msg) { try { sessionStorage.clear(); } catch (e) {} ls.del("c2_cuenta"); $("#app").hidden = true; if (M.id) cerrarJuego(); $("#login").hidden = false; lgError(msg); if (window.Chopi) Chopi.resultado("fuera"); }

/* ---------- Pantalla de inicio de sesión ---------- */
function mostrarLogin() {
  $("#login").hidden = false; $("#app").hidden = true;
  const f = $("#lgFrase"); let i = 0; const L = FRASES.pantallaLogin.concat(FRASES.login.slice(0, 0));
  const rotar = () => { f.style.opacity = 0; setTimeout(() => { const t = i % 2 ? fraseDe(FRASES.login) : L[(i / 2 | 0) % L.length]; f.textContent = window.NAVIDAD ? NAVIDAD.frase(t) : t; f.style.opacity = 1; i++; }, 400); };
  rotar(); clearInterval(window._lgRot); window._lgRot = setInterval(() => { if ($("#login").hidden) clearInterval(window._lgRot); else rotar(); }, 6000);
  setTimeout(() => { try { $("#lgUser").focus(); } catch (e) {} }, 300);
  if (window.Chopi) Chopi.iniciar();
  if (_lgEspera()) lgEsperar("Demasiados intentos:");
}
$("#lgPin").addEventListener("input", e => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 6); });
$("#lgUser").addEventListener("input", e => { e.target.value = e.target.value.toLowerCase().replace(/\s/g, ""); });
/* Flecha para esconder el inicio de sesión y ver completa la imagen de fondo */
$("#lgVer").addEventListener("click", () => {
  const L = $("#login"), ver = !L.classList.contains("ver-foto"), b = $("#lgVer");
  L.classList.toggle("ver-foto", ver); b.setAttribute("aria-expanded", String(!ver));
  b.setAttribute("aria-label", ver ? "Mostrar el inicio de sesión" : "Ocultar el inicio de sesión para ver la imagen");
  b.querySelector("span").textContent = ver ? "Iniciar sesión" : "Ver imagen";
  if (ver) document.activeElement && document.activeElement.blur && document.activeElement.blur();
});
$("#lgForm").addEventListener("submit", async e => {
  e.preventDefault(); if (_lgEspera()) { lgEsperar("Demasiados intentos:"); return; }
  const u = $("#lgUser").value.trim().toLowerCase(), pin = $("#lgPin").value, ch = window.Chopi;
  /* Avisos de formato: Chopi no se pone triste, solo mira hacia el campo */
  if (u.length < 4) { lgError("El usuario debe tener al menos 4 caracteres."); if (ch) ch.avisar($("#lgUser")); return; }
  if (!/^\d{4,6}$/.test(pin)) { lgError("El PIN debe tener de 4 a 6 números."); if (ch) ch.avisar($("#lgPin")); return; }
  const b = $("#lgBtn"); b.disabled = true; if (ch) ch.cambiarEstado("cargando");
  let r = "error"; try { r = await entrar(u, pin); } catch (er) { lgError(er.message || "No se pudo entrar."); } finally { b.disabled = false; if (ch) ch.resultado(r); }
});

/* ---------- Video del inicio de sesión ----------
   Entra encima de la foto cuando ya puede reproducirse sin cortes; al terminar se funde con la foto y vuelve a empezar.
   Solo se descarga cuando se ve el inicio de sesión, y nunca con ahorro de datos o con movimiento reducido. */
(function () {
  const v = $("#lgVideo"), L = $("#login"); if (!v || !L) return;
  const red = navigator.connection || {};
  if (FX.RM() || red.saveData || /2g$/.test(red.effectiveType || "")) return;
  let listo = false;
  const visible = () => !L.hidden && !document.hidden;
  const empezar = () => { if (!listo || !visible()) return; const p = v.play(); if (p && p.then) p.then(() => v.classList.add("on")).catch(() => {}); };
  /* MP4 (H.264) para casi todos; WebM (VP9) para los navegadores que no leen MP4 */
  const fuente = v.canPlayType('video/mp4; codecs="avc1.4D4028"') ? "video/inicio.mp4" : v.canPlayType('video/webm; codecs="vp9"') ? "video/inicio.webm" : "";
  const cargar = () => { if (!fuente || v.getAttribute("src") || !visible()) return; v.src = fuente; v.load(); };
  v.addEventListener("canplaythrough", () => { listo = true; empezar(); }, { once: true });
  v.addEventListener("timeupdate", () => { if (v.duration && v.duration - v.currentTime < .7) v.classList.add("apaga"); });
  v.addEventListener("ended", () => setTimeout(() => { v.currentTime = 0; v.classList.remove("apaga"); empezar(); }, 650));
  v.addEventListener("error", () => v.classList.remove("on"));
  const revisar = () => { if (visible()) { cargar(); empezar(); } else v.pause(); };
  document.addEventListener("visibilitychange", revisar);
  new MutationObserver(revisar).observe(L, { attributes: true, attributeFilter: ["hidden"] });
  revisar();
})();

/* ---------- Código de prueba ---------- */
$("#lgCodigo").onclick = () => {
  let sx = "m";
  const m = modal({ titulo: "Código de prueba", sub: "Crea tu cuenta con el código que te dieron", color: "#39ff9f", cuerpo: `
    <label class="campo"><span>Código</span><input id="cdCod" maxlength="12" autocapitalize="characters" placeholder="Ej. PRUEBA-7K2Q"></label>
    <label class="campo"><span>Elige tu usuario</span><input id="cdUser" maxlength="20" autocapitalize="none" placeholder="4 a 20 letras o números"></label>
    <label class="campo"><span>Elige tu PIN</span><input id="cdPin" type="password" inputmode="numeric" maxlength="6" placeholder="4 a 6 números"></label>
    <div class="seg" id="cdSx"><button class="on" data-sx="m">Hombre</button><button data-sx="f">Mujer</button></div><p class="msg-error" id="cdMsg"></p>`,
    pie: `<button class="btn b-ok full" id="cdOk"><span>Crear mi cuenta</span></button>` });
  $("#cdSx", m).onclick = e => { const b = e.target.closest("[data-sx]"); if (!b) return; sx = b.dataset.sx; $$("#cdSx button", m).forEach(x => x.classList.toggle("on", x === b)); };
  m.addEventListener("input", e => { const t = e.target; if (t.id === "cdCod") t.value = t.value.toUpperCase().replace(/[^A-Z0-9-]/g, ""); if (t.id === "cdUser") t.value = t.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""); if (t.id === "cdPin") t.value = t.value.replace(/\D/g, "").slice(0, 6); });
  $("#cdOk", m).onclick = async () => {
    const C = $("#cdCod", m).value.trim(), u = $("#cdUser", m).value.trim(), pin = $("#cdPin", m).value, msg = $("#cdMsg", m), b = $("#cdOk", m);
    const err = t => { msg.className = "msg-error"; msg.textContent = t; b.disabled = false; };
    if (!/^[A-Z0-9-]{4,12}$/.test(C)) return err("Escribe el código tal como te lo dieron.");
    if (!/^[a-z0-9_-]{4,20}$/.test(u) || RESERVADOS.includes(u)) return err("El usuario debe tener de 4 a 20 letras o números, sin espacios ni tildes.");
    if (!/^\d{4,6}$/.test(pin)) return err("El PIN debe tener de 4 a 6 números.");
    b.disabled = true; msg.className = "msg-error msg-ok"; msg.textContent = "Revisando el código…";
    try {
      const cod = await db("GET", "acceso/codigos/" + C); if (!cod || !cod.activo) return err("Ese código no existe o ya no está activo.");
      if (cod.max && Object.keys(cod.usados || {}).length >= cod.max) return err("Ese código ya se usó todas las veces permitidas.");
      if (await db("GET", "acceso/cuentas/" + u)) return err("Ese usuario ya existe. Elige otro.");
      const h = await sha256(`laprevia|${u}|${pin}`), p = {}; p["cuentas/" + u] = { h, sx, dias: cod.dias, creado: TS, juegos: "todos", pausa: false, codigo: C }; p[`codigos/${C}/usados/${u}`] = true;
      await db("PATCH", "acceso", p); msg.textContent = `Cuenta creada: ${u}. Tienes ${diasTxt(cod.dias)} de prueba. Entrando…`;
      setTimeout(() => { m.cerrar(); $("#lgUser").value = u; $("#lgPin").value = pin; $("#lgForm").requestSubmit(); }, 900);
    } catch (x) { err("No se pudo crear la cuenta: revisa tu internet."); }
  };
};

/* ---------- Quiero jugar (pedir una cuenta) y pedir más tiempo ---------- */
/* Seguridad: el QR solo se acepta como imagen incrustada (data:image/…); cualquier otra cosa se ignora. */
const qrValido = q => typeof q === "string" && q.length < 2e6 && /^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=]+$/i.test(q);
async function datosPago() { if (EN_PLAY) return {}; try { return (await db("GET", "acceso/pagos")) || {}; } catch (e) { return {}; } }
function bloquePago(pg, dias) {
  const pr = (pg.precios || {})[dias];
  return `${qrValido(pg.qr) ? `<div class="panel" style="text-align:center;margin:10px 0"><b>Paga con este QR${pr ? `: Bs ${esc(pr)}` : ""}</b><img class="qr-img" src="${esc(pg.qr)}" alt="QR para pagar"><p class="info">${esc(pg.nota || "Escanea el QR desde la app de tu banco.")}</p></div>` : ""}`;
}
function planesHTML(pg, sel, attr) { return `<div class="lista-sel" style="margin:6px 0 12px">${PLANES.map(([v, t]) => `<button type="button" class="${sel === v ? "on" : ""}" data-${attr}="${v}">${t}${(pg.precios || {})[v] ? ` · Bs ${esc(pg.precios[v])}` : ""}</button>`).join("")}</div>`; }
$("#lgQuiero").onclick = async () => {
  let sx = "m", dias = 30, pg = {};
  const m = modal({ titulo: "Quiero jugar", sub: "Pide tu cuenta y el administrador la activa", color: "#ffc233", cuerpo: `<div id="qjB"></div>`, pie: `<button class="btn b-sig full" id="qjOk"><span>Enviar pedido</span></button>` });
  const pintar = () => { $("#qjB", m).innerHTML = `
    <label class="campo"><span>Elige tu usuario</span><input id="qjU" maxlength="20" autocapitalize="none" placeholder="4 a 20 letras o números" value="${esc(($("#qjU", m) || {}).value || "")}"></label>
    <label class="campo"><span>Elige tu PIN</span><input id="qjP" type="password" inputmode="numeric" maxlength="6" placeholder="4 a 6 números" value="${esc(($("#qjP", m) || {}).value || "")}"></label>
    <div class="seg" id="qjSx" style="margin-bottom:10px"><button class="${sx === "m" ? "on" : ""}" data-sx="m">Hombre</button><button class="${sx === "f" ? "on" : ""}" data-sx="f">Mujer</button></div>
    <span class="chip">Tiempo</span>${planesHTML(pg, dias, "qd")}${bloquePago(pg, dias)}
    <label class="campo"><span>Tu WhatsApp o un mensaje (opcional)</span><input id="qjM" maxlength="140" placeholder="Ej. 70000000 · ya pagué" value="${esc(($("#qjM", m) || {}).value || "")}"></label>
    ${pg.wa ? `<a class="btn b-ok sm full" target="_blank" rel="noopener" id="qjWa" href="#"><span>Mandar la captura por WhatsApp</span></a>` : ""}<p class="msg-error" id="qjMsg"></p>`;
    const wa = $("#qjWa", m); if (wa) wa.href = `https://wa.me/${String(pg.wa).replace(/\D/g, "")}?text=${encodeURIComponent(`Hola, pedí una cuenta «${($("#qjU", m).value || "").trim()}» de Oh... Cañamos...! por ${diasTxt(dias)}. Te envío la captura de mi pago.`)}`; };
  m.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.sx) { sx = b.dataset.sx; pintar(); } if (b.dataset.qd) { dias = +b.dataset.qd; pintar(); } });
  m.addEventListener("input", e => { const t = e.target; if (t.id === "qjU") t.value = t.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""); if (t.id === "qjP") t.value = t.value.replace(/\D/g, "").slice(0, 6); });
  pintar(); pg = await datosPago(); pintar();
  $("#qjOk", m).onclick = async () => {
    const u = $("#qjU", m).value.trim(), pin = $("#qjP", m).value, msg = $("#qjMsg", m);
    if (!/^[a-z0-9_-]{4,20}$/.test(u) || RESERVADOS.includes(u)) { msg.textContent = "El usuario debe tener de 4 a 20 letras o números."; return; }
    if (!/^\d{4,6}$/.test(pin)) { msg.textContent = "El PIN debe tener de 4 a 6 números."; return; }
    try { if (await db("GET", "acceso/cuentas/" + u)) { msg.textContent = "Ese usuario ya existe. Elige otro."; return; }
      const h = await sha256(`laprevia|${u}|${pin}`); await db("PUT", "acceso/solicitudes/" + u, { h, sx, dias, msg: ($("#qjM", m).value || "").trim().slice(0, 140), ts: TS });
      msg.className = "msg-error msg-ok"; msg.textContent = "Pedido enviado. Cuando el administrador lo apruebe, entra con tu usuario y PIN."; $("#qjOk", m).disabled = true;
    } catch (x) { msg.textContent = "No se pudo enviar: revisa tu internet."; }
  };
};
async function pedirTiempo(u, h, tipo = "tiempo") {
  const c = ls.get("c2_cuenta", null); u = u || (c && c.u) || (CUENTA && CUENTA.u); h = h != null ? h : (c && c.h) || ""; let dias = 30, pg = {};
  const m = modal({ titulo: tipo === "borrar" ? "Borrar mi cuenta" : "Pedir más tiempo", sub: "Cuenta: " + u, color: "#ffc233", cuerpo: `<div id="ptB"></div>`, pie: `<button class="btn ${tipo === "borrar" ? "b-no" : "b-sig"} full" id="ptOk"><span>Enviar pedido</span></button>` });
  const pintar = () => { $("#ptB", m).innerHTML = tipo === "borrar" ? `<p class="info" style="text-align:left">Se enviará un pedido para borrar la cuenta <b>${esc(u)}</b> y sus estadísticas.</p><label class="campo"><span>Motivo (opcional)</span><input id="ptM" maxlength="140"></label><p class="msg-error" id="ptMsg"></p>`
    : `${CUENTA && CUENTA.creada ? `<p class="info">Ahora: ${esc(cuentaRestante())}</p>` : ""}${planesHTML(pg, dias, "pd")}${bloquePago(pg, dias)}<label class="campo"><span>Mensaje para el admin (opcional)</span><input id="ptM" maxlength="140" placeholder="Ej. ya pagué por QR"></label>
      ${pg.wa ? `<a class="btn b-ok sm full" target="_blank" rel="noopener" href="https://wa.me/${esc(String(pg.wa).replace(/\D/g, ""))}?text=${encodeURIComponent(`Hola, soy ${u} de Oh... Cañamos...! Pedí ${diasTxt(dias)} de acceso. Te envío la captura de mi pago.`)}"><span>Mandar la captura por WhatsApp</span></a>` : ""}<p class="msg-error" id="ptMsg"></p>`; };
  m.addEventListener("click", e => { const b = e.target.closest("[data-pd]"); if (b) { dias = +b.dataset.pd; pintar(); } });
  pintar(); if (tipo !== "borrar") { pg = await datosPago(); pintar(); }
  $("#ptOk", m).onclick = async () => { const msg = $("#ptMsg", m); try { await db("PUT", "acceso/pedidos/" + u, { tipo, dias: tipo === "borrar" ? 0 : dias, msg: ($("#ptM", m).value || "").slice(0, 140), ts: TS, h }); msg.className = "msg-error msg-ok"; msg.textContent = "Pedido enviado. Cuando el administrador lo apruebe, tu tiempo se actualiza solo."; $("#ptOk", m).disabled = true; } catch (x) { msg.textContent = "No se pudo enviar: revisa tu internet."; } };
}

/* ---------- Estadísticas, anuncios y cierre a distancia ---------- */
const _visto = {};
function usuarioStat() { return ((CUENTA && CUENTA.u) || "").toLowerCase().replace(/[^a-z0-9_-]/g, ""); }
function estad(tipo, k) {
  const u = usuarioStat(); if (!u) return;
  if (tipo === "entrada") { try { if (sessionStorage.getItem("c2_statin")) return; sessionStorage.setItem("c2_statin", "1"); } catch (e) {} db("PATCH", "acceso/stats/" + u, { entradas: INC, ultimo: TS }).catch(() => {}); return; }
  if (tipo === "juego") { if (!JUEGOS.some(j => j.id === k) || (_visto[k] && Date.now() - _visto[k] < 60000)) return; _visto[k] = Date.now(); const p = { ultimo: TS }; p["juegos/" + k] = INC; p["horas/h" + new Date().getHours()] = INC; db("PATCH", "acceso/stats/" + u, p).catch(() => {}); }
}
async function revisarCierre() {
  try { const u = usuarioStat(); if (!u || (CUENTA && CUENTA.admin)) return; const t = +(await db("GET", "acceso/cerrar/" + u)) || 0, base = ls.get("c2_cerr_" + u, null);
    if (base === null) { ls.set("c2_cerr_" + u, t); return; } if (t > +base) { ls.set("c2_cerr_" + u, t); expulsar("El administrador cerró tu sesión en este celular. Vuelve a entrar."); }
    if (CUENTA && CUENTA.creada) { const c = await db("GET", "acceso/cuentas/" + u); if (!c) { expulsar("Tu cuenta ya no existe. Habla con el administrador."); return; } const loc = ls.get("c2_cuenta", {}); ls.set("c2_cuenta", Object.assign(loc, { dias: c.dias, inicio: c.inicio, juegos: c.juegos || "todos" })); if (c.pausa) expulsar("Tu cuenta está pausada."); else if (c.inicio && Date.now() >= finDe(c)) { expulsar("Tu acceso terminó. Puedes pedir más tiempo."); botonPedir(u); } }
  } catch (e) {}
}
async function revisarAnuncio() {
  try { const a = await db("GET", "acceso/anuncio"); if (!a || !a.activo || !a.t) return; const vistos = ls.get("c2_anuncios", []); if (vistos.includes(a.id)) return;
    modal({ titulo: "Anuncio", color: "#ffc233", cuerpo: `<p style="font-size:17px;line-height:1.5">${esc(a.t).replace(/\n/g, "<br>")}</p>`, pie: `<button class="btn b-sig full" data-cerrar><span>¡Entendido!</span></button>`, alCerrar: () => { vistos.push(a.id); ls.set("c2_anuncios", vistos.slice(-30)); } });
  } catch (e) {}
}
setInterval(() => { if (CUENTA) revisarCierre(); }, 300000);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && CUENTA) { revisarCierre(); revisarAnuncio(); } });

/* =====================================================================
   PANEL DE ADMINISTRADOR (solo zeus, con correo y contraseña de Firebase)
   ===================================================================== */
const ADM = { tok: null, exp: 0, tab: "cuentas", cuentas: null, nueva: { dias: 30, sx: "m", juegos: "todos" }, ult: 0, anim: true };
/* Seguridad del panel: se bloquea solo tras 10 minutos sin tocarlo y el pase dura como máximo 8 horas. */
const ADM_INACTIVO = 10 * 60000, ADM_MAX = 8 * 36e5;
/* Intentos fallidos del panel: cada 3 errores la espera crece (1, 5, 15 y 60 minutos). */
const _adF = () => ls.get("c2_admf", { n: 0, hasta: 0 });
function _adFallo() { const f = _adF(); f.n = (f.n || 0) + 1; if (f.n % 3 === 0) f.hasta = Date.now() + [1, 5, 15, 60][Math.min(3, f.n / 3 - 1)] * 60000; ls.set("c2_admf", f); return f; }
const _adEspera = () => Math.max(0, (_adF().hasta || 0) - Date.now());
const fbKey = () => FIREBASE_API_KEY || ls.get("c2_fbkey", null) || (() => { try { return localStorage.getItem("lp_fbkey") || ""; } catch (e) { return ""; } })();
/* El pase de administrador vive solo en esta pestaña (sessionStorage): al cerrarla hay que volver a entrar. */
const admSes = () => { try { return JSON.parse(sessionStorage.getItem("c2_fbadm") || "null"); } catch (e) { return null; } };
const admGuardar = v => { try { if (v) sessionStorage.setItem("c2_fbadm", JSON.stringify(v)); else sessionStorage.removeItem("c2_fbadm"); } catch (e) {} };
ls.del("c2_fbadm"); try { localStorage.removeItem("lp_fbadm"); } catch (e) {}
async function admToken() {
  const s = admSes(); if (s && (!s.t || Date.now() - s.t > ADM_MAX)) { ADM.tok = null; ADM.exp = 0; admGuardar(null); ADM.aviso = "El pase de administrador venció. Vuelve a entrar."; return null; }
  if (ADM.tok && Date.now() < ADM.exp - 60000) return ADM.tok; if (!s || !s.r || !fbKey()) return null;
  try { const r = await fetch("https://securetoken.googleapis.com/v1/token?key=" + encodeURIComponent(fbKey()), { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(s.r) });
    const j = await r.json().catch(() => ({})); if (!r.ok || !j.id_token) return null; ADM.tok = j.id_token; ADM.exp = Date.now() + (+j.expires_in || 3600) * 1000; admGuardar({ r: j.refresh_token || s.r, email: s.email, t: s.t }); return ADM.tok; } catch (e) { return null; }
}
/* La clave web se pide UNA sola vez: ya guardada, el campo no aparece y nunca se muestra su valor. */
const CAMPO_KEY = `<label class="campo"><span>Clave web de Firebase (empieza con AIza · solo se pide una vez)</span><input id="adK" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="AIza…"></label>`;
const fbKeyBorrar = () => { ls.del("c2_fbkey"); try { localStorage.removeItem("lp_fbkey"); } catch (e) {} };
const errClave = t => Object.assign(new Error(t), { clave: true });
async function admEntrar(email, pass, key) {
  if (key && !/^AIza[\w-]{20,}$/.test(key)) throw errClave("La clave web de Firebase empieza con AIza. Revísala.");
  if (key) ls.set("c2_fbkey", key);
  if (!fbKey()) throw errClave("Escribe la clave web de Firebase (solo se pide una vez).");
  const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + encodeURIComponent(fbKey()), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: pass, returnSecureToken: true }) });
  const j = await r.json().catch(() => ({})); if (!r.ok || !j.idToken) { const m = (j.error && j.error.message) || "";
    if (/API key/i.test(m) && !FIREBASE_API_KEY) { fbKeyBorrar(); throw errClave("La clave web de Firebase no es válida. Escríbela de nuevo."); }
    if (/INVALID|PASSWORD|EMAIL/.test(m)) _adFallo();
    throw new Error(/TOO_MANY/.test(m) ? "Firebase bloqueó los intentos por un rato. Espera unos minutos." : /INVALID|PASSWORD|EMAIL/.test(m) ? "Correo o contraseña incorrectos." : /API key/i.test(m) ? "La clave web de Firebase no es válida." : /OPERATION_NOT_ALLOWED/.test(m) ? "Falta activar Correo electrónico/contraseña en Firebase." : "No se pudo entrar (" + (m || r.status) + ")."); }
  ls.del("c2_admf"); ADM.tok = j.idToken; ADM.exp = Date.now() + (+j.expiresIn || 3600) * 1000; ADM.ult = Date.now(); ADM.anim = true; admGuardar({ r: j.refreshToken, email: j.email || email, t: Date.now() });
}
/* Cierra el pase de administrador (salir, inactividad o pase vencido). */
function admBloquear(aviso) { ADM.tok = null; ADM.exp = 0; admGuardar(null); ADM.aviso = aviso || ""; ADM.anim = true; if (ADM.m && ADM.m.isConnected) admPintar(); }
function admReloj() {
  clearInterval(ADM.reloj);
  ADM.reloj = setInterval(() => {
    if (!ADM.m || !ADM.m.isConnected) { clearInterval(ADM.reloj); return; }
    const r = $("#admReloj", ADM.m); if (!r || !ADM.tok) return;
    const q = ADM_INACTIVO - (Date.now() - ADM.ult);
    if (q <= 0) { admBloquear("El modo admin se cerró por inactividad."); return; }
    const t = Math.ceil(q / 1000); r.textContent = `Bloqueo en ${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  }, 1000);
}
/* Confirmación escrita para lo que no se puede deshacer. */
function confirmarEscrito(titulo, texto, palabra, si) {
  const m = modal({ titulo, color: "#8c2f3d", cuerpo: `<p class="info" style="text-align:left">${esc(texto)}</p><label class="campo"><span>Escribe «${esc(palabra)}» para confirmar</span><input id="ceT" autocomplete="off" autocapitalize="none" spellcheck="false"></label>`,
    pie: `<div class="fila-btn dos"><button class="btn b-vidrio" data-cerrar><span>Cancelar</span></button><button class="btn b-no" id="ceSi" disabled><span>Borrar</span></button></div>` });
  const i = $("#ceT", m), b = $("#ceSi", m);
  i.oninput = () => { b.disabled = i.value.trim().toLowerCase() !== String(palabra).toLowerCase(); };
  b.onclick = () => { if (b.disabled) return; m.cerrar(); Promise.resolve().then(si).catch(x => toast("Firebase rechazó el cambio: " + x.message)); };
  setTimeout(() => { try { i.focus(); } catch (e) {} }, 250);
}
/* El PIN de una cuenta nueva queda oculto: se muestra solo si el admin lo pide. */
function admMostrarPin(u, pin, dias) {
  const oculto = "•".repeat(pin.length);
  const m = modal({ titulo: "Cuenta creada", sub: u + " · " + diasTxt(dias), color: "#d8b26e", cuerpo: `<p class="info">Entrega el PIN solo a su dueño. Después no se vuelve a mostrar.</p><div class="adm-pin"><b id="apV">${oculto}</b></div>`,
    pie: `<div class="fila-btn dos"><button class="btn b-vidrio" id="apVer"><span>Mostrar PIN</span></button><button class="btn b-sig" id="apCp"><span>Copiar datos</span></button></div>` });
  let ver = false;
  $("#apVer", m).onclick = e => { ver = !ver; $("#apV", m).textContent = ver ? pin : oculto; e.currentTarget.querySelector("span").textContent = ver ? "Ocultar PIN" : "Mostrar PIN"; };
  $("#apCp", m).onclick = async () => { try { await navigator.clipboard.writeText(`Usuario: ${u}\nPIN: ${pin}`); toast("Datos copiados"); } catch (x) { toast("No se pudo copiar"); } };
}
/* Animación del panel: números con odómetro, aparición escalonada y barras que crecen. */
function admAnimar(T, anim) {
  $$(".adm-stat, .adm-card, .adm-top, .adm-cats > *", T).forEach((e, i) => e.style.setProperty("--i", i));
  $$(".adm-stat b[data-n]", T).forEach(b => { if (anim) FX.odo(b, b.dataset.n, 0); else b.textContent = b.dataset.n; });
}
async function adb(metodo, ruta, cuerpo) { const t = await admToken(); if (!t) throw new Error("Vuelve a entrar como administrador."); return db(metodo, ruta, cuerpo, t); }
/* ===== Panel de administrador a pantalla completa: navegación lateral (PC) o barra superior (celular) ===== */
const ADM_SEC = [
  ["cuentas", "Cuentas", "users", "Crea, renueva, pausa o borra las cuentas de los jugadores."],
  ["pedidos", "Pedidos", "bell", "Cuentas nuevas y pedidos de más tiempo que esperan tu respuesta."],
  ["juegos", "Juegos", "layers", "Toca un juego para ocultarlo a todos los jugadores (tú lo sigues viendo)."],
  ["anuncio", "Anuncio", "message-circle", "Un mensaje que todos ven una vez al entrar."],
  ["codigos", "Códigos", "gift", "Códigos de prueba que cualquiera puede canjear."],
  ["cobro", "Cobro", "scroll", "QR, precios y WhatsApp que ven los jugadores al pedir tiempo (no aparece en Google Play)."],
  ["stats", "Uso", "gauge", "Quién entra, cuántas veces y qué juegos se juegan más."]
];
const admStat = (n, t, col) => `<div class="adm-stat" style="--sc:${col}"><b data-n="${+n || 0}">${+n || 0}</b><small>${t}</small></div>`;
function abrirAdmin() {
  if (!(CUENTA && CUENTA.admin)) return;
  const m = modal({ titulo: "Administrador", sub: "Panel de control de Oh... Cañamos...!", color: "#ffc233", full: true, cuerpo: `<div id="admB"><p class="info">Cargando…</p></div>` });
  ADM.m = m; ADM.anim = true;
  if (ADM.ult && Date.now() - ADM.ult > ADM_INACTIVO && admSes()) { ADM.tok = null; ADM.exp = 0; admGuardar(null); ADM.aviso = "El modo admin se cerró por inactividad."; }
  ADM.ult = Date.now();
  const toca = () => { ADM.ult = Date.now(); }; m.addEventListener("pointerdown", toca, true); m.addEventListener("keydown", toca, true);
  admPintar(); admReloj();
}
async function admContar(B) {
  try { const [ps, ss] = await Promise.all([adb("GET", "acceso/pedidos"), adb("GET", "acceso/solicitudes")]);
    const n = Object.keys(ps || {}).length + Object.keys(ss || {}).length, b = $("#admBdg", B); if (b) { b.textContent = n; b.hidden = !n; } } catch (e) {}
}
async function admPintar() {
  const B = $("#admB", ADM.m); if (!B) return; const tok = await admToken();
  const anim = ADM.anim; ADM.anim = false;
  if (!tok) {
    B.innerHTML = `<div class="adm-main"><div class="adm-login vidrio"><div class="adm-login-ic"></div><h2>Entrar como administrador</h2>
      <p class="info">Usa el correo y la contraseña de <b>Firebase Authentication</b> (ver la guía del administrador).</p>
      <label class="campo"><span>Correo</span><input id="adE" type="email" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc((admSes() || {}).email || "")}"></label><label class="campo"><span>Contraseña</span><input id="adP" type="password" autocomplete="current-password"></label>
      ${FIREBASE_API_KEY || fbKey() ? "" : CAMPO_KEY}<p class="msg-error" id="adMsg"></p>
      <button class="btn b-sig full magnetic" id="adIn"><span>Entrar como administrador</span></button><p class="adm-nota">El pase vale solo en esta pestaña, se bloquea tras 10 minutos sin uso y dura como máximo 8 horas.</p></div></div>`;
    const caja = $(".adm-login", B); $$(".adm-login > *", B).forEach((e, i) => e.style.setProperty("--i", i)); if (anim) caja.classList.add("anim");
    if (ADM.aviso) { $("#adMsg", B).textContent = ADM.aviso; ADM.aviso = ""; }
    const sacudir = () => { caja.classList.remove("sacude"); void caja.offsetWidth; caja.classList.add("sacude"); };
    $("#adIn", B).onclick = async () => { const msg = $("#adMsg", B), btn = $("#adIn", B);
      if (_adEspera()) { msg.textContent = `Demasiados intentos. Espera ${_lgTexto(_adEspera())}.`; sacudir(); return; }
      msg.textContent = "Entrando…"; btn.disabled = true;
      try { await admEntrar($("#adE", B).value.trim(), $("#adP", B).value, $("#adK", B) ? $("#adK", B).value.trim() : ""); admPintar(); }
      catch (e) { msg.textContent = e.message; sacudir(); $("#adP", B).value = ""; if (e.clave && !$("#adK", B)) { msg.insertAdjacentHTML("beforebegin", CAMPO_KEY); $("#adK", B).focus(); } }
      finally { btn.disabled = false; } };
    $("#adP", B).addEventListener("keydown", e => { if (e.key === "Enter") $("#adIn", B).click(); });
    return;
  }
  const sec = ADM_SEC.find(s => s[0] === ADM.tab) || ADM_SEC[0]; ADM.tab = sec[0];
  const correo = (admSes() || {}).email || "";
  B.innerHTML = `<div class="adm${anim ? " anim" : ""}"><nav class="adm-nav" aria-label="Secciones">${ADM_SEC.map(([k, t]) => `<button class="${ADM.tab === k ? "on" : ""}" data-tab="${k}"><span>${t}</span>${k === "pedidos" ? `<em class="bdg" id="admBdg" hidden></em>` : ""}</button>`).join("")}
      <button class="adm-salir" id="adOut"><span>Salir del modo admin</span></button></nav>
    <div class="adm-main"><div class="adm-in"><div class="adm-seg"><span>Pase seguro${correo ? ` · <b>${esc(correo)}</b>` : ""}</span><span>Solo esta pestaña</span><span class="adm-reloj" id="admReloj">Bloqueo en 10:00</span></div>
      <div class="adm-cab"><div><h2 id="admTit">${sec[1]}</h2><p>${sec[3]}</p></div></div><div id="admT"><p class="info">Cargando…</p></div></div></div></div>`;
  if (anim) FX.splitText($("#admTit", B), sec[1]);
  B.onclick = e => { const t = e.target.closest("[data-tab]"); if (t) { ADM.tab = t.dataset.tab; ADM.anim = true; admPintar(); } };
  $("#adOut", B).onclick = () => admBloquear("");
  admContar(B);
  try { await ({ cuentas: admCuentas, pedidos: admPedidos, juegos: admJuegos, anuncio: admAnuncio, codigos: admCodigos, cobro: admCobro, stats: admStats })[ADM.tab]($("#admT", B)); admAnimar($("#admT", B), anim); }
  catch (e) { $("#admT", B).innerHTML = `<p class="msg-error">${esc(/40[13]/.test(e.message) ? "Firebase rechazó el pedido: revisa las reglas y el correo del administrador." : e.message)}</p>`; }
}
function estadoCuenta(c) { if (c.pausa) return `<span class="pill esp">Pausada</span>`; if (!c.inicio) return `<span class="pill">Sin estrenar · ${diasTxt(c.dias)}</span>`; const ms = finDe(c) - Date.now(); return ms <= 0 ? `<span class="pill mal">Vencida</span>` : `<span class="pill ok">${ms < 864e5 ? Math.ceil(ms / 36e5) + " h" : Math.ceil(ms / 864e5) + " días"}</span>`; }
async function admCuentas(T) {
  const cs = (await adb("GET", "acceso/cuentas")) || {}; const N = ADM.nueva, ahora = Date.now();
  const lista = Object.entries(cs).sort((a, b) => (b[1].creado || 0) - (a[1].creado || 0)), n = { act: 0, sin: 0, venc: 0, pau: 0 };
  lista.forEach(([, c]) => { if (c.pausa) n.pau++; else if (!c.inicio) n.sin++; else if (finDe(c) <= ahora) n.venc++; else n.act++; });
  T.innerHTML = `<div class="adm-stats">${admStat(lista.length, "Cuentas", "#7c5cff")}${admStat(n.act, "Activas", "#20c77f")}${admStat(n.sin, "Sin estrenar", "#18a8d8")}${admStat(n.venc, "Vencidas", "#ff3d5a")}${admStat(n.pau, "Pausadas", "#e0a316")}</div>
    <div class="adm-grid"><div class="panel"><h3>Crear cuenta</h3>
      <label class="campo"><span>Usuario</span><input id="ncU" maxlength="20" autocapitalize="none" placeholder="4 a 20 letras o números"></label>
      <label class="campo"><span>PIN</span><input id="ncP" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password" placeholder="4 a 6 números"></label>
      <div class="seg" id="ncSx" style="margin-bottom:10px"><button class="${N.sx === "m" ? "on" : ""}" data-nsx="m">Hombre</button><button class="${N.sx === "f" ? "on" : ""}" data-nsx="f">Mujer</button></div>
      ${planesHTML({}, N.dias, "nd")}<button class="btn b-ok full" id="ncOk"><span>Crear</span></button><p class="msg-error" id="ncMsg"></p></div>
    <div><div class="adm-buscar"><input id="acBus" type="search" placeholder="Buscar usuario…" autocomplete="off" autocapitalize="none" spellcheck="false"></div>
      <div class="adm-cards" id="acLista">${lista.map(([u, c]) => `<div class="adm-card" data-u="${esc(u)}"><div class="ac-top"><span class="adm-ini" style="--ac:${c.sx === "f" ? "#e040b8" : "#1c9ad6"}">${esc(u.slice(0, 1))}</span>
        <div><b>${esc(u)}</b><small>${c.sx === "f" ? "Mujer" : "Hombre"}${c.inicio ? " · vence " + esc(fechaCorta(finDe(c))) : ""}${c.juegos && c.juegos !== "todos" ? " · " + Object.keys(c.juegos).length + " juegos" : ""}</small></div>${estadoCuenta(c)}</div>
        <div class="fila-btn"><button class="btn b-sig sm" data-ren="${esc(u)}">+30 d</button><button class="btn b-vidrio sm" data-pau="${esc(u)}">${c.pausa ? "Activar" : "Pausar"}</button><button class="btn b-vidrio sm" data-cer="${esc(u)}" title="Cerrar su sesión"><span>Cerrar sesión</span></button><button class="btn b-no sm" data-bor="${esc(u)}" title="Borrar cuenta" aria-label="Borrar ${esc(u)}"><span>Borrar</span></button></div></div>`).join("") || `<div class="adm-vacio">Todavía no hay cuentas.</div>`}</div>
      <p class="adm-vacio" id="acNada" hidden>Ningún usuario coincide con la búsqueda.</p></div></div>`;
  const bus = $("#acBus", T);
  bus.oninput = () => { const q = bus.value.trim().toLowerCase(); let v = 0; $$("#acLista .adm-card", T).forEach(c => { c.hidden = !!q && !c.dataset.u.includes(q); if (!c.hidden) v++; }); $("#acNada", T).hidden = !(q && !v); };
  T.onclick = async e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.nsx) { N.sx = b.dataset.nsx; $$("[data-nsx]", T).forEach(x => x.classList.toggle("on", x === b)); return; } if (b.dataset.nd) { N.dias = +b.dataset.nd; $$("[data-nd]", T).forEach(x => x.classList.toggle("on", x === b)); return; }
    try {
      if (b.id === "ncOk") { const u = $("#ncU", T).value.trim().toLowerCase(), pin = $("#ncP", T).value.trim(), msg = $("#ncMsg", T);
        if (!/^[a-z0-9_-]{4,20}$/.test(u) || RESERVADOS.includes(u)) { msg.textContent = "Usuario no válido."; return; } if (!/^\d{4,6}$/.test(pin)) { msg.textContent = "El PIN debe tener de 4 a 6 números."; return; } if (cs[u]) { msg.textContent = "Ese usuario ya existe."; return; }
        const h = await sha256(`laprevia|${u}|${pin}`); await adb("PUT", "acceso/cuentas/" + u, { h, sx: N.sx, dias: N.dias, creado: TS, juegos: "todos", pausa: false }); admPintar(); admMostrarPin(u, pin, N.dias); }
      if (b.dataset.ren) { const u = b.dataset.ren, c = cs[u], q = {}; if (!c.inicio || Date.now() >= finDe(c)) { q["cuentas/" + u + "/inicio"] = Date.now(); q["cuentas/" + u + "/dias"] = 30; } else q["cuentas/" + u + "/dias"] = (+c.dias || 0) + 30; q["cuentas/" + u + "/pausa"] = false; await adb("PATCH", "acceso", q); toast(`${u}: +30 días`); admPintar(); }
      if (b.dataset.pau) { const u = b.dataset.pau; await adb("PATCH", "acceso/cuentas/" + u, { pausa: !cs[u].pausa }); admPintar(); }
      if (b.dataset.cer) { const u = b.dataset.cer; confirmar("¿Cerrar la sesión de " + u + "?", "Tendrá que volver a entrar con su usuario y PIN.", () => adb("PUT", "acceso/cerrar/" + u, TS).then(() => toast("Se cerrará su sesión en unos minutos.")).catch(x => toast("Firebase rechazó el cambio: " + x.message)), "Cerrar sesión", "#8c2f3d"); }
      if (b.dataset.bor) { const u = b.dataset.bor; confirmarEscrito("¿Borrar " + u + "?", "Se borra la cuenta y sus estadísticas. No se puede deshacer.", u, async () => { const q = {}; q["cuentas/" + u] = null; q["stats/" + u] = null; q["pedidos/" + u] = null; q["cerrar/" + u] = TS; await adb("PATCH", "acceso", q); toast(u + " borrado"); admPintar(); }); }
    } catch (x) { toast("Firebase rechazó el cambio: " + x.message); }
  };
}
async function admPedidos(T) {
  const [ps, ss, cs] = await Promise.all([adb("GET", "acceso/pedidos"), adb("GET", "acceso/solicitudes"), adb("GET", "acceso/cuentas")]);
  const tarjeta = (tipo, u, p) => { const qu = tipo === "sol" ? ["Cuenta nueva", "", "#20c77f"] : p.tipo === "borrar" ? ["Borrar cuenta", "", "#ff3d5a"] : ["Más tiempo", "", "#e0a316"];
    return `<div class="adm-card"><div class="ac-top"><span class="adm-ini" style="--ac:${qu[2]}">${esc(u.slice(0, 1))}</span><div><b>${esc(u)}</b><small>${qu[0]}${p.dias ? " · " + diasTxt(p.dias) : ""}${p.ts ? " · " + fechaCorta(p.ts) : ""}</small></div></div>
      ${p.msg ? `<p class="adm-msg">«${esc(p.msg)}»</p>` : ""}<div class="fila-btn dos"><button class="btn b-ok sm" data-ok="${tipo}:${esc(u)}"><span>Aprobar</span></button><button class="btn b-no sm" data-no="${tipo}:${esc(u)}"><span>Rechazar</span></button></div></div>`; };
  const filas = Object.entries(ss || {}).map(([u, p]) => tarjeta("sol", u, p)).concat(Object.entries(ps || {}).map(([u, p]) => tarjeta("ped", u, p)));
  T.innerHTML = filas.length ? `<div class="adm-cards">${filas.join("")}</div>` : `<div class="adm-vacio"><p>No hay pedidos pendientes.</p></div>`;
  T.onclick = async e => {
    const b = e.target.closest("[data-ok],[data-no]"); if (!b) return; const [tipo, u] = (b.dataset.ok || b.dataset.no).split(":"); const ok = !!b.dataset.ok; const q = {};
    const hacer = async () => { try {
      if (tipo === "sol") { const s = ss[u]; if (ok) { if (cs && cs[u]) { toast("Ese usuario ya existe."); return; } q["cuentas/" + u] = { h: s.h, sx: s.sx === "f" ? "f" : "m", dias: Math.max(1, Math.min(365, +s.dias || 30)), creado: TS, juegos: "todos", pausa: false }; } q["solicitudes/" + u] = null; }
      else { const p = ps[u], c = (cs || {})[u]; if (ok && c) { if (p.tipo === "borrar") { q["cuentas/" + u] = null; q["stats/" + u] = null; q["cerrar/" + u] = TS; } else if (!c.inicio || Date.now() >= finDe(c)) { q["cuentas/" + u + "/inicio"] = Date.now(); q["cuentas/" + u + "/dias"] = +p.dias || 30; q["cuentas/" + u + "/pausa"] = false; } else { q["cuentas/" + u + "/dias"] = (+c.dias || 0) + (+p.dias || 30); q["cuentas/" + u + "/pausa"] = false; } } q["pedidos/" + u] = null; }
      await adb("PATCH", "acceso", q); toast(ok ? "Aprobado" : "Rechazado"); admPintar();
    } catch (x) { toast("Firebase rechazó el cambio: " + x.message); } };
    /* Aprobar el borrado de una cuenta pide escribir su nombre. */
    if (ok && tipo === "ped" && ps && ps[u] && ps[u].tipo === "borrar") confirmarEscrito("¿Borrar " + u + "?", "Aprobar este pedido borra la cuenta y sus estadísticas. No se puede deshacer.", u, hacer); else hacer();
  };
}
async function admJuegos(T) {
  const oc = (await adb("GET", "acceso/ocultos")) || {}, nOc = JUEGOS.filter(j => oc[j.id]).length;
  T.innerHTML = `<div class="adm-stats">${admStat(JUEGOS.length, "Juegos", "#7c5cff")}${admStat(JUEGOS.length - nOc, "Visibles", "#20c77f")}${admStat(nOc, "Ocultos", "#ff3d5a")}</div>
    <div class="adm-cats">${CATEGORIAS.map(c => `<div class="panel" style="--c:${c.color}"><h3>${esc(c.nombre)}</h3><div class="lista-sel" style="justify-content:flex-start">${JUEGOS.filter(j => j.cat === c.id).map(j => `<button class="${oc[j.id] ? "" : "on"}" data-oc="${j.id}">${oc[j.id] ? "Oculto · " : ""}${esc(j.nombre)}</button>`).join("")}</div></div>`).join("")}</div>`;
  T.onclick = async e => { const b = e.target.closest("[data-oc]"); if (!b) return; const k = b.dataset.oc; try { if (oc[k]) await adb("DELETE", "acceso/ocultos/" + k); else await adb("PUT", "acceso/ocultos/" + k, true); await cargarOcultos(); admPintar(); } catch (x) { toast("Firebase rechazó el cambio."); } };
}
async function admAnuncio(T) {
  const a = await adb("GET", "acceso/anuncio"), txt = a && a.activo ? a.t : "", prev = t => esc(t).replace(/\n/g, "<br>") || `<span class="info">Escribe un mensaje para verlo aquí.</span>`;
  T.innerHTML = `<div class="adm-grid"><div class="panel"><h3>Mensaje</h3><label class="campo"><span>Texto (hasta 400 letras)</span><textarea id="anT" maxlength="400" style="min-height:160px">${esc(txt)}</textarea></label>
      <div class="fila-btn dos"><button class="btn b-sig" id="anOk"><span>Publicar</span></button><button class="btn b-vidrio" id="anNo" ${a && a.activo ? "" : "disabled"}><span>Quitar</span></button></div></div>
    <div class="panel"><h3>Así lo verán</h3><p style="margin:0 0 10px">${a && a.activo ? `<span class="pill ok">Publicado</span>` : `<span class="pill">Sin anuncio publicado</span>`}</p><div class="adm-prev" id="anPrev">${prev(txt)}</div></div></div>`;
  $("#anT", T).oninput = e => { $("#anPrev", T).innerHTML = prev(e.target.value); };
  $("#anOk", T).onclick = async () => { const tx = $("#anT", T).value.trim(); if (!tx) return; try { await adb("PUT", "acceso/anuncio", { id: Date.now().toString(36), t: tx.slice(0, 400), ts: TS, activo: true }); toast("Anuncio publicado"); admPintar(); } catch (x) { toast("Firebase rechazó el cambio: " + x.message); } };
  $("#anNo", T).onclick = async () => { try { await adb("PATCH", "acceso/anuncio", { activo: false }); toast("Anuncio quitado"); admPintar(); } catch (x) { toast("Firebase rechazó el cambio: " + x.message); } };
}
async function admCodigos(T) {
  const cs = (await adb("GET", "acceso/codigos")) || {}; ADM.cDias = ADM.cDias || 1; const lista = Object.entries(cs);
  T.innerHTML = `<div class="adm-grid"><div class="panel"><h3>Nuevo código de prueba</h3>${planesHTML({}, ADM.cDias, "cd")}<label class="campo"><span>¿Cuántas personas pueden usarlo? (0 = sin límite)</span><input id="cdMax" inputmode="numeric" value="10"></label><button class="btn b-ok full" id="cdNew"><span>Crear código</span></button></div>
    <div class="adm-cards">${lista.map(([k, c]) => `<div class="adm-card"><div class="ac-top"><span class="adm-ini" style="--ac:${c.activo ? "#20c77f" : "#8a93a3"}" title="${esc(diasTxt(c.dias))}">${+c.dias || 0}d</span><div><b class="adm-cod">${esc(k)}</b><small>${diasTxt(c.dias)} · ${Object.keys(c.usados || {}).length}/${c.max || "∞"} usados</small></div>${c.activo ? `<span class="pill ok">Activo</span>` : `<span class="pill">Apagado</span>`}</div>
      <div class="fila-btn"><button class="btn b-vidrio sm" data-cp="${esc(k)}"><span>Copiar</span></button><button class="btn b-vidrio sm" data-tg="${esc(k)}">${c.activo ? "Apagar" : "Encender"}</button><button class="btn b-no sm" data-del="${esc(k)}" aria-label="Borrar ${esc(k)}"><span>Borrar</span></button></div></div>`).join("") || `<div class="adm-vacio">Todavía no hay códigos.</div>`}</div></div>`;
  T.onclick = async e => { const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.cd) { ADM.cDias = +b.dataset.cd; $$("[data-cd]", T).forEach(x => x.classList.toggle("on", x === b)); return; }
    if (b.dataset.cp) { try { await navigator.clipboard.writeText(b.dataset.cp); toast("Código copiado: " + b.dataset.cp); } catch (x) { toast(b.dataset.cp, 6000); } return; }
    try { if (b.id === "cdNew") { const ch = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; const k = "PRUEBA-" + [...Array(4)].map(() => ch[rnd(ch.length)]).join(""); const mx = Math.max(0, Math.min(999, +$("#cdMax", T).value || 0)); await adb("PUT", "acceso/codigos/" + k, { dias: ADM.cDias, max: mx, activo: true, ts: TS }); toast("Código creado: " + k, 8000); admPintar(); }
      if (b.dataset.tg) { await adb("PATCH", "acceso/codigos/" + b.dataset.tg, { activo: !cs[b.dataset.tg].activo }); admPintar(); }
      if (b.dataset.del) { const k = b.dataset.del; confirmarEscrito("¿Borrar el código?", "Las cuentas ya creadas con él siguen funcionando.", k, async () => { await adb("DELETE", "acceso/codigos/" + k); toast("Código borrado"); admPintar(); }); } } catch (x) { toast("Firebase rechazó el cambio."); } };
}
async function admCobro(T) {
  const pg = (await adb("GET", "acceso/pagos")) || {}; ADM.qr = qrValido(pg.qr) ? pg.qr : "";
  T.innerHTML = `<div class="adm-grid"><div class="panel" style="text-align:center"><h3 style="text-align:left">QR de pago</h3>${ADM.qr ? `<img class="qr-img" id="cbImg" src="${esc(ADM.qr)}" alt="QR">` : `<p class="adm-vacio" id="cbSin">Sin QR</p>`}
      <label class="btn b-vidrio sm full" style="margin-top:8px"><span>Subir imagen del QR</span><input type="file" accept="image/*" id="cbQr" hidden></label></div>
    <div class="panel"><h3>Precios y contacto</h3><div class="adm-precios">${PLANES.map(([v, t]) => `<label class="campo"><span>${t} (Bs)</span><input data-pr="${v}" inputmode="decimal" value="${esc((pg.precios || {})[v] || "")}"></label>`).join("")}</div>
      <label class="campo"><span>WhatsApp del admin (con código de país)</span><input id="cbWa" inputmode="tel" value="${esc(pg.wa || "")}" placeholder="591 70000000"></label>
      <label class="campo"><span>Nota</span><input id="cbNota" maxlength="160" value="${esc(pg.nota || "")}"></label><button class="btn b-sig full" id="cbOk"><span>Guardar</span></button></div></div>`;
  $("#cbQr", T).onchange = e => { const f = e.target.files[0]; if (!f) return; if (!/^image\/(png|jpe?g|webp|gif)$/.test(f.type) || f.size > 8e6) { toast("Elige una imagen PNG, JPG o WEBP de menos de 8 MB."); return; } const img = new Image(), rd = new FileReader(); rd.onload = () => { img.onload = () => { const c = document.createElement("canvas"), s = Math.min(1, 480 / Math.max(img.width, img.height)); c.width = img.width * s; c.height = img.height * s; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); ADM.qr = c.toDataURL("image/jpeg", .85); toast("QR listo: toca Guardar");
    let i = $("#cbImg", T); if (!i) { const sin = $("#cbSin", T); i = document.createElement("img"); i.className = "qr-img"; i.id = "cbImg"; i.alt = "QR"; if (sin) sin.replaceWith(i); } i.src = ADM.qr; }; img.src = rd.result; }; rd.readAsDataURL(f); };
  $("#cbOk", T).onclick = async () => { const precios = {}; $$("[data-pr]", T).forEach(i => { const v = i.value.trim(); if (v) precios[i.dataset.pr] = v.slice(0, 10); }); try { await adb("PUT", "acceso/pagos", { qr: ADM.qr, precios, wa: $("#cbWa", T).value.replace(/[^\d]/g, "").slice(0, 15), nota: ($("#cbNota", T).value || "").trim().slice(0, 160) }); toast("Datos de cobro guardados"); } catch (x) { toast("Firebase rechazó el cambio."); } };
}
async function admStats(T) {
  const st = (await adb("GET", "acceso/stats")) || {}; const tot = {}; Object.values(st).forEach(s => Object.entries(s.juegos || {}).forEach(([k, n]) => tot[k] = (tot[k] || 0) + n));
  const top = Object.entries(tot).sort((a, b) => b[1] - a[1]).slice(0, 10), max = top.length ? top[0][1] : 1;
  const usuarios = Object.entries(st), entradas = usuarios.reduce((s, [, x]) => s + (+x.entradas || 0), 0), partidas = Object.values(tot).reduce((s, n) => s + n, 0);
  T.innerHTML = `<div class="adm-stats">${admStat(usuarios.length, "Usuarios", "#7c5cff")}${admStat(entradas, "Entradas", "#18a8d8")}${admStat(partidas, "Partidas", "#20c77f")}${admStat(Object.keys(tot).length, "Juegos usados", "#e0a316")}</div>
    <div class="adm-grid"><div class="panel"><h3>Juegos más jugados</h3>${top.map(([k, n]) => `<div class="adm-top"><div><span>${esc(infoJuego(k).nombre)}</span><b>${n}</b></div><div class="adm-barra"><i style="--w:${Math.max(.04, n / max).toFixed(3)}"></i></div></div>`).join("") || `<p class="info">Sin datos todavía.</p>`}</div>
    <div class="panel"><h3>Jugadores</h3><table class="tabla"><tr><th>Usuario</th><th>Entradas</th><th>Última vez</th></tr>${usuarios.sort((a, b) => (b[1].ultimo || 0) - (a[1].ultimo || 0)).map(([u, s]) => `<tr><td><b>${esc(u)}</b></td><td>${s.entradas || 0}</td><td><small>${s.ultimo ? fechaCorta(s.ultimo) : "—"}</small></td></tr>`).join("") || `<tr><td colspan="3" class="info">Sin datos todavía.</td></tr>`}</table></div></div>`;
}
