/* =====================================================================
   JUGAR A DISTANCIA (en tiempo real con Firebase Realtime Database)
   El juego corre en el celular del ANFITRIÓN. Los demás ven una copia
   exacta de su pantalla y, cuando les toca, sus toques viajan al anfitrión.
   Estructura en Firebase: rooms/<CÓDIGO>/{meta, members, snap, actions}
   ===================================================================== */
"use strict";
const CODIGO_CH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const NET = {
  sala: null, anfitrion: false, hostId: null, compartida: false, miembros: {}, fuentes: [], latido: 0, rev: 0, tPub: 0, enviando: false, pendiente: false, vistos: new Set(),
  yo: (() => { let d = ls.get("c2_dev", null); if (!d || !/^[A-Z0-9]{10}$/.test(d)) { d = [...Array(10)].map(() => CODIGO_CH[rnd(CODIGO_CH.length)]).join(""); ls.set("c2_dev", d); } return d; })(),
  esAnfitrion() { return !!this.sala && this.anfitrion; },
  esInvitado() { return !!this.sala && !this.anfitrion; }
};
window.NET = NET;
const aDistancia = () => !!NET.sala;
function netNombre() { const u = (window.CUENTA && CUENTA.u) || "Jugador"; return u[0].toUpperCase() + u.slice(1); }
function netUrl(p) { return dbBase().replace(/\/+$/, "") + "/" + p + ".json"; }
/* Escucha un nodo con streaming (EventSource) y mantiene una copia local */
function escuchar(ruta, alCambiar) {
  let datos = null; const es = new EventSource(netUrl(ruta));
  const aplicar = (path, d, parche) => {
    if (path === "/") { datos = parche ? Object.assign(datos && typeof datos === "object" ? datos : {}, d) : d; }
    else { const ks = path.split("/").filter(Boolean); if (!datos || typeof datos !== "object") datos = {}; let o = datos; for (let i = 0; i < ks.length - 1; i++) { if (!o[ks[i]] || typeof o[ks[i]] !== "object") o[ks[i]] = {}; o = o[ks[i]]; } const k = ks[ks.length - 1];
      if (parche && d && typeof d === "object") o[k] = Object.assign(o[k] && typeof o[k] === "object" ? o[k] : {}, d); else if (d === null) delete o[k]; else o[k] = d; }
    alCambiar(datos);
  };
  es.addEventListener("put", e => { try { const j = JSON.parse(e.data); aplicar(j.path, j.data, false); } catch (x) {} });
  es.addEventListener("patch", e => { try { const j = JSON.parse(e.data); aplicar(j.path, j.data, true); } catch (x) {} });
  es.onerror = () => { if (NET.sala) estadoRed("Reconectando…"); };
  es.onopen = () => estadoRed("");
  NET.fuentes.push(es); return es;
}
function estadoRed(t) { const e = $("#netEstado"); if (e) e.textContent = t; }

async function crearSala() {
  if (!window.EventSource) { toast("Este navegador no permite jugar a distancia."); return; }
  let code = null;
  try { for (let i = 0; i < 8 && !code; i++) { const c = [...Array(4)].map(() => CODIGO_CH[rnd(CODIGO_CH.length)]).join(""); if (!(await db("GET", `rooms/${c}/meta`))) code = c; }
    if (!code) throw new Error("sin código");
    await db("PUT", `rooms/${code}`, { meta: { host: NET.yo, hostName: netNombre(), created: TS, compartida: false }, members: { [NET.yo]: { n: netNombre(), s: (CUENTA && CUENTA.sx) || "", j: TS, seen: TS } }, snap: { view: "lobby", rev: 0 } });
  } catch (e) { toast("No hay conexión. Revisa tu internet."); return; }
  /* El anfitrión también juega: si no está en la lista, se agrega. */
  let mio = S.jug.find(j => j.dev === NET.yo) || S.jug.find(j => j.n.toLowerCase() === netNombre().toLowerCase());
  if (!mio) { mio = nuevoJug(netNombre(), (CUENTA && CUENTA.sx) || "m"); S.jug.unshift(mio); }
  mio.dev = NET.yo; guardar();
  entrarSala(code, true); toast(`Partida creada: ${code}. Comparte el código.`);
}
async function unirse(code) {
  code = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); if (code.length !== 4) { toast("El código tiene 4 letras o números."); return; }
  try { const meta = await db("GET", `rooms/${code}/meta`); if (!meta) { toast("No existe una partida con el código " + code + "."); ls.del("c2_sala"); return; }
    if (meta.host === NET.yo) { NET.compartida = !!meta.compartida; entrarSala(code, true); return; }
    await db("PATCH", `rooms/${code}/members/${NET.yo}`, { n: netNombre(), s: (CUENTA && CUENTA.sx) || "", seen: TS, j: TS });
    entrarSala(code, false); toast("Te uniste a la partida " + code + ". El anfitrión elige el juego.");
  } catch (e) { toast("No hay conexión. Revisa tu internet."); }
}
function entrarSala(code, anfitrion) {
  cerrarFuentes(); NET.sala = code; NET.anfitrion = anfitrion; NET.vistos = new Set(); ls.set("c2_sala", { code, anfitrion });
  escuchar(`rooms/${code}/meta`, d => { if (!d) { if (NET.sala) { salirSala(true); evento("Partida cerrada", "El anfitrión cerró la sala.", "#ff3d5a"); } return; }
    NET.hostId = d.host; if (!NET.anfitrion) { const antes = NET.compartida; NET.compartida = !!d.compartida; if (antes !== NET.compartida) { toast(NET.compartida ? "El anfitrión activó la sala compartida: ya puedes elegir juego y mover por los demás." : "El anfitrión desactivó la sala compartida."); } } pintarSala(); });
  escuchar(`rooms/${code}/members`, d => { NET.miembros = d || {}; if (NET.anfitrion) sincronizarJugadores(); pintarSala(); });
  if (anfitrion) { escuchar(`rooms/${code}/actions`, recibirAcciones); NET.publicar(true); }
  else { escuchar(`rooms/${code}/snap`, aplicarCopia); if (M.id) cerrarJuego(); }
  clearInterval(NET.latido); NET.latido = setInterval(() => { if (NET.sala) db("PATCH", `rooms/${NET.sala}/members/${NET.yo}`, { seen: TS }).catch(() => {}); }, 6000);
  pintarMesa(); pintarSala();
}
function cerrarFuentes() { NET.fuentes.forEach(f => { try { f.close(); } catch (e) {} }); NET.fuentes = []; }
function salirSala(remoto) {
  const code = NET.sala; if (!code) return;
  if (!remoto) { if (NET.anfitrion) db("DELETE", `rooms/${code}`).catch(() => {}); else db("DELETE", `rooms/${code}/members/${NET.yo}`).catch(() => {}); }
  cerrarFuentes(); clearInterval(NET.latido); const eraInv = !NET.anfitrion; NET.sala = null; NET.anfitrion = false; ls.del("c2_sala");
  if (eraInv && M.id) cerrarJuego(); S.jug.forEach(j => { delete j.dev; }); guardar(); pintarMesa(); pintarSala();
}
NET.salir = salirSala;
NET.reanudar = () => { const s = ls.get("c2_sala", null); if (s && s.code && !NET.sala) unirse(s.code); };
NET.expulsar = dev => { if (NET.esAnfitrion() && dev !== NET.yo) db("DELETE", `rooms/${NET.sala}/members/${dev}`).catch(() => {}); };
/* Anfitrión: sala compartida = todos los conectados pueden elegir juego, salir y mover por los demás */
NET.fijarCompartida = function (on) {
  if (!this.esAnfitrion()) return; this.compartida = !!on;
  db("PATCH", `rooms/${this.sala}/meta`, { compartida: this.compartida }).catch(() => toast("No hay conexión. Revisa tu internet."));
  toast(this.compartida ? "Sala compartida: todos pueden elegir juego y mover por los demás." : "Sala normal: solo el anfitrión elige el juego.");
  this.publicar(true); pintarSala();
};

/* Anfitrión: cada miembro nuevo se vuelve jugador */
function sincronizarJugadores() {
  let cambio = false;
  Object.entries(NET.miembros).forEach(([id, m]) => {
    if (!m || !m.n) return; let j = S.jug.find(x => x.dev === id);
    if (!j) { const n = S.jug.some(x => x.n.toLowerCase() === m.n.toLowerCase()) ? m.n + " " + (nJug() + 1) : m.n; j = nuevoJug(n, m.s || ""); j.dev = id; S.jug.push(j); cambio = true; toast(`${j.n} se unió a distancia`); sfx("ok"); }
  });
  if (cambio) { guardar(); pintarMesa(); if (M.id) dibujar(); else NET.publicar(); }
}
const conectado = id => { const m = NET.miembros[id]; return !!m && (!m.seen || Date.now() - m.seen < 25000); };

/* Anfitrión: publica la pantalla */
NET.publicar = function (ya) {
  if (!this.esAnfitrion()) return; clearTimeout(this.tPub);
  this.tPub = setTimeout(() => this._enviarCopia(), ya ? 0 : 90);
};
NET._enviarCopia = async function () {
  if (!this.esAnfitrion()) return; if (this.enviando) { this.pendiente = true; return; } this.enviando = true;
  const jt = turnoJ();
  const snap = M.id ? { view: "juego", id: M.id, rev: ++this.rev, html: $("#escena") ? $("#escena").innerHTML : "", niv: $("#jNiveles") ? $("#jNiveles").innerHTML : "", turno: $("#jTurno") ? $("#jTurno").innerHTML : "", pie: $("#jPie") ? $("#jPie").innerHTML : "", waska: $("#jWaska") ? $("#jWaska").innerHTML : "",
    frase: M.frase || "", sec: M.secretos || {}, jug: S.jug.map(j => ({ id: j.id, n: j.n, dev: j.dev || "", av: j.av || "", col: j.col || "" })), devTurno: (M.def && M.def.sinTurno) ? "" : (jt.dev || ""), libres: (M.def && M.def.libres) || [], todos: !!(M.def && M.def.todos), comp: !!this.compartida, ts: Date.now() }
    : { view: "lobby", rev: ++this.rev, jug: S.jug.map(j => ({ id: j.id, n: j.n, dev: j.dev || "" })), ts: Date.now() };
  try { await db("PUT", `rooms/${this.sala}/snap`, snap); estadoRed(""); } catch (e) { estadoRed("Sin conexión"); }
  this.enviando = false; if (this.pendiente) { this.pendiente = false; this._enviarCopia(); }
};
NET.misSecretos = function (sec) { const mio = S.jug.find(j => j.dev === this.yo); const r = {}; if (mio && sec[mio.id] != null) r[mio.id] = sec[mio.id]; return r; };

/* Invitado: aplica la copia */
let _copia = null;
function aplicarCopia(s) {
  if (!s || !NET.esInvitado()) return; _copia = s;
  if (s.view !== "juego" || !s.id) { if (M.id) { cerrarJuego(); toast("El anfitrión está eligiendo otro juego…"); } return; }
  if (M.id !== s.id) { abrirJuego(s.id, { mirror: true }); }
  const fr = $("#jFrase"); if (fr && s.frase) fr.textContent = "«" + s.frase + "»";
  pintarEscena(limpiarHTML(s.html), { niveles: limpiarHTML(s.niv), turno: limpiarHTML(s.turno), pie: limpiarHTML(s.pie), waska: limpiarHTML(s.waska) });
  const mio = (s.jug || []).find(j => j.dev === NET.yo); const propios = {}; if (mio && s.sec && s.sec[mio.id] != null) propios[mio.id] = limpiarHTML(s.sec[mio.id]);
  llenarSecretos($("#escena"), propios);
  const miTurno = !s.devTurno || s.devTurno === NET.yo || s.todos || s.comp;
  $("#juego").classList.toggle("no-es-mi-turno", !miTurno);
}
NET.enviar = function (act, v) {
  if (!this.esInvitado()) return; const s = _copia || {};
  const libre = s.comp || (act[0] === "$" ? ["$sorbo", "$juego", "$salir", "$azar"].includes(act) : (s.todos || (s.libres || []).includes(act)));
  if (!libre && s.devTurno && s.devTurno !== this.yo) { const j = (s.jug || []).find(x => x.dev === s.devTurno); toast(`Ahora le toca a ${j ? j.n : "otro jugador"}. Espera tu turno.`); return; }
  sfx("click"); db("POST", `rooms/${this.sala}/actions`, { from: this.yo, path: act + "|" + (v == null ? "" : v), tag: "BUTTON", label: String(act).slice(0, 60), rev: s.rev || 0, ts: TS }).catch(() => toast("No se pudo enviar: revisa tu internet."));
};
/* Anfitrión: recibe los toques de los demás */
let _ocupado = false;
function recibirAcciones(d) {
  if (!d || _ocupado) return; _ocupado = true;
  try {
    const porDev = {};
    Object.entries(d).sort((a, b) => (a[1].ts || 0) - (b[1].ts || 0)).slice(0, 80).forEach(([k, a]) => {
      if (NET.vistos.has(k)) return; NET.vistos.add(k); db("DELETE", `rooms/${NET.sala}/actions/${k}`).catch(() => {});
      /* Seguridad: solo toques bien formados, de jugadores de la mesa, y no demasiados seguidos */
      if (!a || typeof a.path !== "string" || typeof a.from !== "string" || a.path.length > 24000) return;
      const i = a.path.indexOf("|"); if (i < 1) return; const act = a.path.slice(0, i); if (!/^\$?[A-Za-z0-9_]{1,40}$/.test(act)) return;
      let v = a.path.slice(i + 1) || undefined; if (v && act !== "trazo") v = v.slice(0, 600).replace(/</g, "‹").replace(/>/g, "›");
      porDev[a.from] = (porDev[a.from] || 0) + 1; if (porDev[a.from] > 25) return;
      const j = S.jug.find(x => x.dev === a.from); if (!j) return;
      if (act[0] === "$") {
        if (act === "$sorbo" || act === "$nivel") motor(act.slice(1), v);
        /* Sala compartida: cualquier conectado puede salir, elegir juego o sortear */
        else if (NET.compartida && act === "$salir") cerrarJuego();
        else if (NET.compartida && act === "$juego" && /^[a-z0-9]{1,40}$/.test(v || "")) abrirJuego(v);
        else if (NET.compartida && act === "$azar") sorprendeme(/^[a-z0-9]{1,30}$/.test(v || "") ? v : undefined);
        return;
      }
      if (!M.id || !M.def) return;
      const libre = NET.compartida || M.def.todos || (M.def.libres || []).includes(act);
      if (!libre && !M.def.sinTurno && turnoJ() !== j) return;
      ejecutar(act, v, j.id);
    });
  } finally { _ocupado = false; }
}

/* ---------- Panel «Jugar a distancia» ---------- */
let _salaModal = null;
function abrirDistancia() {
  _salaModal = modal({ titulo: "Jugar a distancia", sub: fraseDe(FRASES.titulos.distancia), color: "#39ff9f", cuerpo: `<div id="salaB"></div>`, alCerrar: () => { _salaModal = null; } });
  pintarSala();
}
function pintarSala() {
  if (!_salaModal) return; const B = $("#salaB", _salaModal); if (!B) return;
  if (!NET.sala) {
    B.innerHTML = `<img src="img/extra/distancia.webp" alt="" style="width:100%;aspect-ratio:16/8;object-fit:cover;border-radius:18px;margin-bottom:14px">
      <p class="info" style="text-align:left">Cada uno juega desde su celular, en tiempo real. Uno crea la partida (el anfitrión) y los demás se unen con el código. Los retos que piden contacto se cambian por retos para videollamada.</p>
      <button class="btn b-ok xl full" id="salaCrear">${ico("wifi")}<span>Crear partida</span></button>
      <div style="display:flex;gap:10px;margin-top:14px"><input id="salaCod" maxlength="4" placeholder="CÓDIGO" autocapitalize="characters" style="flex:1;min-width:0;min-height:56px;border-radius:16px;border:1px solid var(--line2);background:var(--glass2);color:var(--tx);text-align:center;font:900 24px var(--f-tit);letter-spacing:6px">
      <button class="btn b-cyan" id="salaUnir">${ico("send")}<span>Unirme</span></button></div>`;
    $("#salaCrear", B).onclick = crearSala; $("#salaUnir", B).onclick = () => unirse($("#salaCod", B).value);
    $("#salaCod", B).oninput = e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4); };
    return;
  }
  const ms = Object.entries(NET.miembros || {});
  B.innerHTML = `<div style="text-align:center"><small class="chip">${NET.anfitrion ? "Eres el anfitrión" : "Estás en la partida"}</small>
      <div style="font:900 56px var(--f-tit);letter-spacing:10px;margin:12px 0;text-shadow:0 0 24px var(--lime)">${esc(NET.sala)}</div><p class="info" id="netEstado"></p></div>
    <div class="jug-lista">${ms.map(([id, m]) => `<div class="jug-item">${avatarHTML(Object.assign({ n: m.n || "?" }, (NET.anfitrion ? S.jug : ((_copia && _copia.jug) || [])).find(j => j.dev === id) || {}, { col: conectado(id) ? "#39ff9f" : "#555" }))}<b>${esc(m.n || "")}${id === NET.hostId ? " · anfitrión" : ""}${id === NET.yo ? " · tú" : ""}</b><span class="pill ${conectado(id) ? "ok" : ""}">${conectado(id) ? "En línea" : "Desconectado"}</span></div>`).join("")}</div>
    ${NET.anfitrion ? `<button class="btn ${NET.compartida ? "b-ok" : "b-vidrio"} full" id="salaComp" style="margin-top:12px">${ico("users")}<span>Sala compartida: ${NET.compartida ? "Sí" : "No"}</span></button>` : (NET.compartida ? `<p class="chip" style="margin:12px auto 0;display:table">Sala compartida activa</p>` : "")}
    <div class="fila-btn dos"><button class="btn b-ok" id="salaInvitar">${ico("share-2")}<span>Invitar</span></button>
      <button class="btn b-no" id="salaSalir">${ico("log-out")}<span>${NET.anfitrion ? "Cerrar sala" : "Salir"}</span></button></div>
    <p class="info" style="margin-top:12px">${NET.anfitrion ? `Elige un juego en el inicio: todos lo verán en su celular. ${NET.compartida ? "Sala compartida: cualquiera puede tocar, salir o elegir otro juego." : "Cada uno toca solo en su turno."}` : (NET.compartida ? "Sala compartida: puedes elegir juego, salir y mover por los demás." : "El anfitrión elige el juego. Cuando sea tu turno, tus botones se activan.")}</p>`;
  $("#salaSalir", B).onclick = () => { salirSala(false); toast("Saliste de la partida"); };
  const sc = $("#salaComp", B); if (sc) sc.onclick = () => NET.fijarCompartida(!NET.compartida);
  $("#salaInvitar", B).onclick = () => { const u = urlWeb(); compartirTexto(`¡Juguemos Oh... Cañamos...! ${u ? "Entra a " + u + " (o abre la app)" : "Abre la app Oh... Cañamos...!"}, toca ☰ → Jugar a distancia y únete con el código ${NET.sala}`); };
}
window.abrirDistancia = abrirDistancia;
/* Mientras eres invitado, el inicio no abre juegos por su cuenta */
document.addEventListener("click", e => {
  if (!NET.esInvitado()) return;
  const t = e.target.closest(".game-tile,#heroJugar,#heroAzar,#azarCat"); if (!t) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (!NET.compartida) { toast("En la partida a distancia, el anfitrión elige el juego."); return; }
  /* Sala compartida: el juego que elige el invitado lo abre el anfitrión */
  if (t.classList.contains("game-tile")) NET.enviar("$juego", t.dataset.juego);
  else if (t.id === "heroJugar") { if (H.dest) NET.enviar("$juego", H.dest); }
  else NET.enviar("$azar", t.id === "azarCat" && H.cat ? H.cat : "");
}, true);
window.addEventListener("pagehide", () => { if (NET.sala) db("PATCH", `rooms/${NET.sala}/members/${NET.yo}`, { seen: TS }).catch(() => {}); });
