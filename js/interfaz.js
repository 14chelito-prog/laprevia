/* =====================================================================
   INTERFAZ · inicio con la mesa giratoria (01 · CARRUSEL GUIADO POR SCROLL),
   panel de información, «La carta» de juegos, favoritos, menú ☰ y ventanas.
   Solo presentación: los juegos, cartas, reglas y datos no cambian.
   ===================================================================== */
"use strict";

/* ---------- Ventanas (modales) ---------- */
function modal(o) {
  const capa = document.createElement("div"); capa.className = "capa";
  capa.innerHTML = `<div class="velo" data-cerrar></div><div class="modal${o.full ? " full" : ""}"><div class="modal-box" style="--mc:${o.color || "#d8b26e"}" role="dialog" aria-modal="true">
    <div class="modal-cab"><div style="flex:1;min-width:0"><h3>${esc(o.titulo || "")}</h3>${o.sub ? `<p>${esc(o.sub)}</p>` : ""}</div><button class="top-btn" data-cerrar aria-label="Cerrar">Cerrar</button></div>
    <div class="modal-cuerpo">${o.cuerpo || ""}</div>${o.pie ? `<div class="modal-pie">${o.pie}</div>` : ""}</div></div>`;
  $("#capas").appendChild(capa);
  const cerrar = () => { capa.remove(); if (o.alCerrar) o.alCerrar(); };
  capa.addEventListener("click", e => { if (e.target.closest("[data-cerrar]")) cerrar(); });
  capa.cerrar = cerrar; if (o.alAbrir) o.alAbrir(capa); return capa;
}
function confirmar(titulo, texto, si, siTxt = "Sí", color) {
  const m = modal({ titulo, cuerpo: `<p class="info" style="text-align:left">${texto}</p>`, color, pie: `<div class="fila-btn dos"><button class="btn b-vidrio" data-cerrar><span>Cancelar</span></button><button class="btn b-sig" id="mdSi"><span>${esc(siTxt)}</span></button></div>` });
  $("#mdSi", m).onclick = () => { m.cerrar(); si(); };
}
function pedir18(si) {
  const m = modal({ titulo: "Solo mayores de 18", color: "#d47aa6", cuerpo: `<div class="aviso-18"><b>+18</b><p>Este contenido es para adultos. Confirma que todos en la mesa son mayores de edad y que juegan porque quieren. Cualquier reto se cumple solo si la otra persona acepta.</p></div>`,
    pie: `<div class="fila-btn dos"><button class="btn b-vidrio" data-cerrar><span>Mejor no</span></button><button class="btn b-sig" id="md18"><span>Somos +18</span></button></div>` });
  $("#md18", m).onclick = () => { S.adulto = true; guardar(); m.cerrar(); si && si(); };
}

/* ---------- Jugadores ---------- */
let _jugSexo = "";
function abrirJugadores(alCerrar) {
  const m = modal({ titulo: "La mesa de hoy", sub: fraseDe(FRASES.titulos.jugadores), color: "#86c4c9", cuerpo: `<div id="jugCuerpo"></div>`, alCerrar: () => { pintarMesa(); if (M.id) dibujar(); alCerrar && alCerrar(); },
    pie: `<button class="btn b-sig full" data-cerrar><span>Listo</span></button>` });
  const pintar = () => {
    const red = window.NET && NET.sala;
    $("#jugCuerpo", m).innerHTML = `
      <div class="seg" style="margin-bottom:14px">${[["amigos", "Con amigos"], ["pareja", "En pareja"]].map(([v, l]) => `<button class="${S.modo === v ? "on" : ""}" data-modo="${v}">${l}</button>`).join("")}</div>
      <div class="jug-lista">${S.jug.map((j, i) => `<div class="jug-item"><button class="av-btn" data-av="${i}" aria-label="Cambiar el personaje de ${esc(j.n)}" title="Cambiar personaje">${avatarHTML(j, "grande")}<i></i></button><b>${esc(j.n)}${j.dev ? ` <small style="color:var(--lime)">· a distancia</small>` : ""}${j.rol === "conductor" ? ` <small style="color:var(--gold)">· conductor</small>` : ""}</b>
        <button class="sx ${j.sx}" data-sx="${i}" title="Cambiar">${j.sx === "m" ? "Hombre" : j.sx === "f" ? "Mujer" : "¿?"}</button>
        <button class="sx ${j.rol === "conductor" ? "m" : ""}" data-rol="${i}" title="Conductor designado: sus castigos son ejercicios">Conduce</button>
        <button class="del" data-del="${i}" aria-label="Quitar a ${esc(j.n)}">Quitar</button></div>`).join("") || `<p class="info">Todavía no hay nadie. Agrega a los valientes de la noche.</p>`}</div>
      <form class="jug-add" id="jugForm"><input id="jugNom" maxlength="18" placeholder="Nombre" autocomplete="off">
        <div class="sexo-sel"><button type="button" class="m ${_jugSexo === "m" ? "on" : ""}" data-ns="m">H</button><button type="button" class="f ${_jugSexo === "f" ? "on" : ""}" data-ns="f">M</button></div>
        <button class="btn b-sig icono" type="submit" aria-label="Agregar">Agregar</button></form>
      <p class="info" style="margin-top:10px;font-size:13px">H = hombre · M = mujer (sirve para que los retos salgan bien dirigidos). «Conduce» = conductor designado: en vez de tomar, hace ejercicios.</p>
      ${nJug() ? `<div class="fila-btn dos" style="margin-top:12px"><button class="btn b-vidrio sm" id="jugCero"><span>Reiniciar sorbos</span></button><button class="btn b-vidrio sm" id="jugMezcla"><span>Mezclar orden</span></button></div>` : ""}
      ${red ? `<p class="info" style="margin-top:8px">Los que se unen a distancia aparecen aquí solos.</p>` : ""}`;
    const f = $("#jugForm", m);
    f.onsubmit = e => { e.preventDefault(); const n = $("#jugNom", m).value.trim(); if (!n) { toast("Escribe un nombre"); return; } if (!_jugSexo) { toast("Elige H (hombre) o M (mujer)"); $(".sexo-sel", m).classList.add("sacude"); setTimeout(() => $(".sexo-sel", m) && $(".sexo-sel", m).classList.remove("sacude"), 500); return; }
      if (S.jug.some(j => j.n.toLowerCase() === n.toLowerCase())) { toast("Ya hay alguien con ese nombre"); return; }
      const nj = nuevoJug(n, _jugSexo); S.jug.push(nj); _jugSexo = ""; guardar(); sfx("ok"); pintar(); toast(`${nj.n} baila de ${AV_NOMBRE[nj.av]}. Toca su foto para cambiarla.`); setTimeout(() => { const i = $("#jugNom", m); i && i.focus(); }, 30); };
  };
  m.addEventListener("click", e => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.av) { elegirAvatar(S.jug[+t.dataset.av], pintar); }
    else if (t.dataset.modo) { S.modo = t.dataset.modo; guardar(); pintar(); }
    else if (t.dataset.ns) { _jugSexo = t.dataset.ns; $$(".sexo-sel button", m).forEach(b => b.classList.toggle("on", b.dataset.ns === _jugSexo)); const i = $("#jugNom", m); if (i && !i.value.trim()) i.focus(); }
    else if (t.dataset.sx) { const j = S.jug[+t.dataset.sx]; j.sx = j.sx === "m" ? "f" : "m"; guardar(); pintar(); }
    else if (t.dataset.rol) { const j = S.jug[+t.dataset.rol]; j.rol = j.rol === "conductor" ? "" : "conductor"; guardar(); pintar(); toast(j.rol ? `${j.n} es conductor designado: sus castigos son ejercicios` : `${j.n} ya no es conductor`); }
    else if (t.dataset.del) { const j = S.jug[+t.dataset.del]; S.jug.splice(+t.dataset.del, 1); if (S.turno >= nJug()) S.turno = 0; guardar(); if (j && j.dev && window.NET) NET.expulsar(j.dev); pintar(); }
    else if (t.id === "jugCero") { S.jug.forEach(j => Object.assign(j, { sorbos: 0, pts: 0, ok: 0, no: 0, com: 2 })); guardar(); toast("Marcador en cero"); pintar(); }
    else if (t.id === "jugMezcla") { S.jug = mezclar(S.jug); S.turno = 0; guardar(); pintar(); }
  });
  pintar(); setTimeout(() => { const i = $("#jugNom", m); if (i && !nJug()) i.focus(); }, 60);
}

/* ---------- Elegir personaje (avatar) ---------- */
function elegirAvatar(j, listo) {
  if (!j) return;
  const quien = a => S.jug.find(x => x !== j && x.av === a);
  const m = modal({ titulo: "Elige tu personaje", sub: `Para ${j.n}`, color: j.col || "#d8b26e",
    cuerpo: `<div class="av-grid">${AVATARES.map(([k, nom]) => { const otro = quien(k); return `<button class="av-op ${j.av === k ? "on" : ""} ${otro ? "usado" : ""}" data-avk="${k}"><img src="img/avatares/${k}.webp" alt=""><span>${esc(nom)}</span>${otro ? `<small>${esc(otro.n)}</small>` : ""}</button>`; }).join("")}</div>
      <p class="info" style="margin-top:12px;font-size:13px">Si eliges uno que ya tiene otro jugador, se intercambian.</p>` });
  m.addEventListener("click", e => {
    const b = e.target.closest("[data-avk]"); if (!b) return; const k = b.dataset.avk, otro = quien(k);
    if (otro) otro.av = j.av; j.av = k; guardar(); sfx("ok"); m.cerrar(); listo && listo(); pintarMesa(); if (M.id) dibujar();
    toast(`${j.n} baila de ${AV_NOMBRE[k]}`);
  });
}

/* ---------- Nivel ---------- */
function cambiarNivel(v, listo) {
  const ok = () => { S.nivel = v; guardar(); pintarMesa(); if (M.id) dibujar(); toast("Nivel: " + NIV_NOMBRE[v]); listo && listo(); };
  if (v === "hot" && !S.adulto) pedir18(ok); else ok();
}
function abrirNivel() {
  const m = modal({ titulo: "Nivel de la noche", sub: "Cambia cuándo quieras, también dentro del juego", color: "#e0a06a",
    cuerpo: `<div class="seg" style="margin-bottom:12px">${NIVELES.map(([v, l]) => `<button class="niv-${v} ${nivelActual() === v ? "on" : ""}" data-n="${v}">${l}</button>`).join("")}</div>
      <p class="info">Suave para empezar · Picante con coqueteo · Extremo con secretos y prendas · Hot +18 solo adultos.</p>` });
  m.addEventListener("click", e => { const b = e.target.closest("[data-n]"); if (!b) return; cambiarNivel(b.dataset.n, () => m.cerrar()); });
}

/* ---------- Cómo se juega ---------- */
function mostrarReglas(id) {
  const d = JUEGO[id], info = infoJuego(id);
  modal({ titulo: info.nombre, sub: "Cómo se juega", color: colorCat(info.cat),
    cuerpo: `<img src="${imgJuego(id)}" alt="" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:16px;margin-bottom:14px">
      <p style="margin:0 0 10px;font-weight:600">${esc(info.desc || "")}</p>
      <ul style="color:var(--tx2);padding-left:20px">${((d && d.reglas) || ["Sigan las instrucciones de la pantalla."]).map(r => `<li style="margin:7px 0">${r}</li>`).join("")}</ul>
      <p class="info" style="margin-top:12px">Jugadores: ${info.para === "pareja" ? "2 (pareja)" : (info.min || 1) + " o más"}${info.nivel ? " · Usa los niveles Suave, Picante, Extremo y Hot +18" : ""}.</p>` });
}

/* =====================================================================
   INICIO
   ===================================================================== */
const H = { cat: null, dest: null, vista: "cats", azar: null };
function juegosDe(cat) { return JUEGOS.filter(j => j.cat === cat && !(window.esOculto && esOculto(j.id))); }

/* Datos cortos para los chips del panel (solo se muestran, no cambian ningún juego) */
const DURACION = { confesiones: 25, retos: 20, azar: 20, barajas: 30, rapidos: 10, adivina: 15, pareja: 30 };
const INTENS_CAT = { confesiones: 3, retos: 4, azar: 3, barajas: 3, rapidos: 2, adivina: 1, pareja: 2 };
const INTENS_NIV = { suave: 2, picante: 3, extremo: 4, hot: 5 };
function intensidad(j) { if (j.solo18) return 5; if (j.nivel) return INTENS_NIV[nivelActual()] || 2; return INTENS_CAT[j.cat] || 2; }
const jugTxt = j => j.para === "pareja" ? "Pareja" : (j.min || 1) + "+";
const nPalabras = t => String(t || "").trim().split(/\s+/).filter(Boolean).length;
/* Frase de máximo 8 palabras: de las frases del juego; si ninguna es tan corta, la descripción o una de su categoría */
function fraseCorta(lista, def = "") { const l = (lista || []).filter(t => nPalabras(t) <= 8); return l.length ? fraseDe(l) : def; }
function fraseJuegoCorta(j) {
  const f = fraseCorta(FRASES.juegos[j.id]); if (f) return f;
  if (nPalabras(j.desc) <= 8) return j.desc || "";
  return fraseCorta(FRASES.categorias[j.cat]);
}

/* ---------- Favoritos ---------- */
const FAV = new Set((ls.get("c2_favs", []) || []).filter(id => typeof id === "string" && JUEGOS.some(j => j.id === id)));
const guardarFav = () => ls.set("c2_favs", [...FAV]);
/* 06 · FLY TO CART (adaptado): la miniatura vuela en arco hasta «Favoritos» en la barra de arriba */
function alternarFav(id, desde) {
  if (FAV.has(id)) { FAV.delete(id); guardarFav(); toast("Quitado de favoritos"); pintarMesa(); return; }
  FAV.add(id); guardarFav(); sfx("ok"); vibrar(12);
  const destino = $("#cntFav") || $("#btnFav"), origen = desde && desde.getBoundingClientRect();
  const n = document.createElement("div"); n.className = "fav-vuela"; n.style.setProperty("--img", urlImg(imgMini("img/juegos/" + id + ".webp")).replace(/"/g, "'"));
  const listo = () => { FX.rebote($("#btnFav")); pintarMesa(); };
  if (origen && origen.width && destino) FX.volar(n, origen, destino, { dur: 850, arco: .38, giro: 16, desvanece: true, z: 120 }).then(listo); else listo();
}
function abrirFavoritos() {
  const ids = [...FAV].filter(id => JUEGOS.some(j => j.id === id));
  const m = modal({ titulo: "Favoritos", sub: ids.length ? "Tus juegos guardados" : "", color: "#d8b26e",
    cuerpo: ids.length ? `<div class="fav-lista">${ids.map(id => { const j = infoJuego(id); return `<div class="fav-it"><img src="${imgMini("img/juegos/" + id + ".webp")}" alt=""><b>${esc(j.nombre)}</b><button type="button" data-fq="${id}">Quitar</button><button class="btn b-play sm" type="button" data-fj="${id}">Jugar</button></div>`; }).join("")}</div>`
      : `<p class="info">Todavía no guardas ninguno. En el inicio, toca «Guardar» al lado de «Jugar».</p>` });
  m.addEventListener("click", e => {
    const q = e.target.closest("[data-fq]"), jj = e.target.closest("[data-fj]");
    if (q) { FAV.delete(q.dataset.fq); guardarFav(); q.closest(".fav-it").remove(); pintarMesa(); }
    else if (jj) { m.cerrar(); abrirDesdeInicio(jj.dataset.fj); }
  });
}

/* Abre un juego desde el inicio (a distancia, el invitado se lo pide al anfitrión) */
function abrirDesdeInicio(id) {
  if (window.NET && NET.esInvitado()) { if (NET.compartida) NET.enviar("$juego", id); else toast("En la partida a distancia, el anfitrión elige el juego."); return; }
  H.dest = id; abrirJuego(id);
}

/* =====================================================================
   01 · CARRUSEL GUIADO POR SCROLL
   Las categorías están sobre una mesa redonda vista desde arriba. El scroll gira la mesa:
   la activa queda adelante, grande; las demás se ven más chicas y tenues.
   La sección es alta y el escenario es position: sticky; el ángulo sale del scroll y
   se aplica con transform: rotate() dentro de requestAnimationFrame.
   En el celular también se gira deslizando el dedo; los puntos indican dónde estás.
   ===================================================================== */
const RD = { lista: [], n: 0, nodos: [], paso: 400, top: 0, pv: 0, act: -1, raf: 0, geo: null, t0: 0, fondo: 0, dorso: "", sucio: false, medida: "" };
function rdVisible() { const a = $("#app"); return !!a && !a.hidden && !document.body.classList.contains("en-juego"); }
function rdLista() {
  if (H.vista === "juegos") {
    const c = CATEGORIAS.find(x => x.id === H.cat);
    return juegosDe(H.cat).map(j => ({ tipo: "juego", id: j.id, nombre: j.nombre, color: c ? c.color : "#d8b26e", img: imgMini("img/juegos/" + j.id + ".webp"), sub: j.para === "pareja" ? "Pareja" : (j.min || 1) + "+ jugadores" }));
  }
  return CATEGORIAS.filter(c => juegosDe(c.id).length).map(c => ({ tipo: "cat", id: c.id, nombre: c.nombre, color: c.color, img: imgMini("img/categorias/" + c.id + ".webp"), sub: juegosDe(c.id).length + " juegos" }));
}
function rdPintar(entra = true) {
  const eje = $("#rdEje"); if (!eje) return;
  if (!rdVisible()) { RD.sucio = true; return; }
  RD.sucio = false; RD.lista = rdLista(); RD.n = RD.lista.length;
  $$(".rd-it", eje).forEach(n => n.remove());
  eje.insertAdjacentHTML("beforeend", RD.lista.map((it, i) => `<button class="rd-it" type="button" data-i="${i}" role="tab" aria-selected="false" aria-label="${esc(it.nombre)}" style="--c:${it.color};--img:${urlImg(it.img).replace(/"/g, "'")}"><span class="rd-foto"><span class="rd-velo"></span><span class="rd-linea"></span></span><span class="rd-nom">${esc(it.nombre)}<small>${esc(it.sub)}</small></span></button>`).join(""));
  RD.nodos = $$(".rd-it", eje);
  $("#rdPuntos").innerHTML = RD.lista.map((it, i) => `<button type="button" data-p="${i}" role="tab" aria-label="${esc(it.nombre)}"></button>`).join("");
  $("#rdVolver").hidden = $("#rdAtras").hidden = H.vista !== "juegos";
  RD.medida = ""; rdMedir(); RD.act = -1;
  RD.pv = rdProgreso(); RD.t0 = entra && !FX.RM() ? performance.now() : 0;
  rdPedir();
}
function rdMedir() {
  const lado = $("#rdLado"), st = $("#rdStage"), rd = $("#rueda"); if (!lado || !st || !rdVisible()) return;
  const W = lado.clientWidth, Hh = lado.clientHeight, vh = st.clientHeight, desk = innerWidth >= 900;
  const clave = [W, Hh, vh, RD.n].join("x");
  if (clave !== RD.medida) {
    RD.medida = clave;
    const n = Math.max(1, RD.n), step = Math.min(60, Math.max(30, 360 / n));
    let iw, R, cx, cy;
    if (desk) { iw = Math.max(210, Math.min(360, W * .32)); R = Math.min(Hh * .42, W * .5); cx = Math.max(iw * .3, W - R - iw * .62 - 24); cy = Hh / 2; }
    else { iw = Math.max(150, Math.min(250, W * .5)); R = Math.min(W * .62, (Hh - 64) * .62); cx = W / 2; cy = Hh - 48 - iw * .36 - R; }
    RD.geo = { iw, R, cx, cy, step, base: desk ? 0 : 90, dir: desk ? 1 : -1, desk };
    lado.style.setProperty("--iw", iw.toFixed(1) + "px"); lado.style.setProperty("--r", R.toFixed(1) + "px");
    lado.style.setProperty("--cx", cx.toFixed(1) + "px"); lado.style.setProperty("--cy", cy.toFixed(1) + "px");
    let fx = cx, fy, fh;
    if (desk) { fy = cy + R * .52; fh = Math.min(R * 1.18, fy - 40); }
    else { fy = cy + R - iw * .36 + iw * .08; fh = Math.min(330, R * 1.1, fy - 70); }
    lado.style.setProperty("--fx", fx.toFixed(1) + "px"); lado.style.setProperty("--fy", fy.toFixed(1) + "px"); lado.style.setProperty("--fh", Math.max(0, fh).toFixed(1) + "px");
    $("#rdMazo").style.display = fh >= 110 ? "" : "none";
    RD.paso = Math.round(vh * (desk ? .5 : .42));
    rd.style.height = (vh + (n - 1) * RD.paso) + "px";
    $("#rdPasos").innerHTML = Array.from({ length: n }, (_, i) => `<i style="top:${i * RD.paso}px"></i>`).join("");
    $("#rdGuia").textContent = desk ? "Baja para girar la mesa" : "Desliza para girar la mesa";
  }
  RD.top = rd.getBoundingClientRect().top + scrollY;
}
function rdProgreso() { return RD.n ? Math.min(RD.n - 1, Math.max(0, (scrollY - RD.top) / RD.paso)) : 0; }
function rdPedir() { if (!RD.raf) RD.raf = requestAnimationFrame(rdCuadro); }
function rdCuadro(ahora) {
  RD.raf = 0; const g = RD.geo; if (!g || !RD.n || !rdVisible()) return;
  const p = rdProgreso(), rm = FX.RM();
  RD.pv = rm ? Math.round(p) : RD.pv + (p - RD.pv) * .2; if (Math.abs(p - RD.pv) < .002) RD.pv = p;
  let sigue = RD.pv !== p;
  const disco = $("#rdEje .rd-disco"); if (disco && !rm) disco.style.transform = `rotate(${(-g.dir * RD.pv * g.step).toFixed(2)}deg)`;
  RD.nodos.forEach((el, i) => {
    const rel = i - RD.pv, d = Math.abs(rel);
    let e = 1; if (RD.t0) { e = Math.min(1, Math.max(0, (ahora - RD.t0 - i * 45) / 520)); e = 1 - Math.pow(1 - e, 3); if (e < 1) sigue = true; }
    const ang = rm ? g.base : g.base + g.dir * rel * g.step;
    const s = rm ? 1 : (.56 + .44 * Math.max(0, 1 - d)) * (.86 + .14 * e);
    let o = rm ? (d < .5 ? 1 : 0) : d <= 1.2 ? 1 : Math.max(0, 1 - (d - 1.2) * .9);
    o *= e;
    el.style.transform = `rotate(${ang.toFixed(2)}deg) translateX(${g.R.toFixed(1)}px) rotate(${(-ang).toFixed(2)}deg) scale(${s.toFixed(3)})`;
    el.style.opacity = o.toFixed(3);
    el.style.setProperty("--velo", Math.min(.62, d * .55).toFixed(3));
    el.style.setProperty("--nom", Math.max(0, 1 - d * .8).toFixed(3));
    el.style.zIndex = String(100 - Math.round(d * 10));
    el.style.pointerEvents = o > .2 ? "" : "none";
  });
  if (RD.t0 && !sigue) RD.t0 = 0;
  const a = Math.round(RD.pv); if (a !== RD.act) rdActivo(a);
  if (sigue) RD.raf = requestAnimationFrame(rdCuadro);
}
/* Cambió la carta de adelante: panel, puntos, fondo y mazo */
function rdActivo(i) {
  const antes = RD.act; RD.act = i; const it = RD.lista[i]; if (!it) return;
  RD.nodos.forEach((n, k) => { const on = k === i; n.classList.toggle("on", on); n.setAttribute("aria-selected", on); n.tabIndex = on ? 0 : -1; n.style.setProperty("--lin", on ? 1 : 0); });
  $$("#rdPuntos button").forEach((b, k) => b.classList.toggle("on", k === i));
  if (it.tipo === "cat") H.cat = it.id; else H.dest = it.id;
  rdFondo(); rdPanel(it, true);
  if (antes !== -1 && antes !== i) $("#rdGuia").classList.add("fuera");
}
/* La imagen de fondo cambia al azar cada vez que la mesa gira (cartas personalizadas de img/carnaval) */
function rdFondo() {
  const capas = $$("#rdFondo i"); if (capas.length < 2) return;
  const k = FX.dorsoAzar(RD.dorso); RD.dorso = k; const url = urlImg(FX.dorsoUrl(k)).replace(/"/g, "'");
  const sig = capas[RD.fondo = 1 - RD.fondo], vieja = capas[1 - RD.fondo];
  const img = new Image(); img.onload = img.onerror = () => { sig.style.setProperty("--img", url); sig.classList.add("on"); vieja.classList.remove("on"); }; img.src = FX.dorsoUrl(k);
  rdFigura(k);
}
/* Personaje recortado (img/personajes): se cruza con el anterior con una entrada corta */
const FIGURAS = FX.DORSOS.filter(d => d !== "condor_foto");
function rdFigura(k) {
  const mz = $("#rdMazo"); if (!mz) return;
  if (!FIGURAS.includes(k)) k = FIGURAS[rnd(FIGURAS.length)];
  const [a, b] = mz.children, vieja = a.classList.contains("on") ? a : b, nueva = vieja === a ? b : a;
  nueva.onload = () => {
    nueva.classList.add("entra"); void nueva.offsetWidth;
    nueva.classList.remove("entra"); nueva.classList.add("on"); vieja.classList.remove("on");
  };
  const src = `img/personajes/${k}.webp`;
  if (nueva.getAttribute("src") === src && nueva.complete) nueva.onload(); else nueva.src = src;
}
/* Panel: solo nombre, frase corta, chips con datos (03 · ODÓMETRO) y «Jugar» */
function rdPanel(it, anim = true) {
  if (!it) return;
  const P = $("#rdPanel"); P.style.setProperty("--c", it.color);
  const i = RD.lista.indexOf(it), n = RD.n;
  let sup, frase, chips;
  if (it.tipo === "cat") {
    const js = juegosDe(it.id);
    sup = `Categoría ${i + 1} de ${n}`;
    frase = fraseCorta(FRASES.categorias[it.id]);
    const minJ = js.length ? Math.min(...js.map(j => j.para === "pareja" ? 2 : (j.min || 1))) : 1;
    const inten = js.length ? Math.round(js.reduce((s, j) => s + intensidad(j), 0) / js.length) : 1;
    chips = [["Juegos", js.length, ""], ["Jugadores", minJ, "+"], ["Intensidad", inten, "/5"], ["Minutos", DURACION[it.id] || 20, ""]];
  } else {
    const j = infoJuego(it.id), c = CATEGORIAS.find(x => x.id === j.cat), bloq = window.puedeJugar && !puedeJugar(j.id);
    const azar = H.azar === j.id;
    sup = azar ? "¡Te tocó!" : `${c ? c.nombre : ""} · ${i + 1} de ${n}${bloq ? " · Bloqueado" : ""}`;
    frase = azar ? fraseCorta(FRASES.aleatorio, fraseJuegoCorta(j)) : fraseJuegoCorta(j);
    const cr = cartasRestantes(j.id);
    chips = [["Jugadores", j.para === "pareja" ? 2 : (j.min || 1), j.para === "pareja" ? "" : "+"], ["Intensidad", intensidad(j), "/5"], cr ? ["Cartas", cr, ""] : null, ["Minutos", DURACION[j.cat] || 20, ""]].filter(Boolean);
  }
  const ps = $("#pnSup"), pf = $("#pnFrase"), box = $("#pnChips");
  if (anim || ps.textContent !== sup) { ps.textContent = sup; }
  if (anim) { pf.textContent = frase; FX.splitText($("#pnTit"), it.nombre); [ps, pf, box].forEach(x => { x.classList.remove("cambia"); void x.offsetWidth; x.classList.add("cambia"); }); }
  else if ($("#pnTit").dataset.st !== it.nombre) FX.splitText($("#pnTit"), it.nombre, true);
  const prev = {}; $$(".pn-chip", box).forEach(c => { const s = c.querySelector("b > span"); prev[c.dataset.k] = s && s.dataset.odo; });
  box.innerHTML = chips.map(([k, v, suf]) => `<span class="pn-chip" data-k="${k}" data-v="${v}"><small>${k}</small><b><span></span>${suf ? `<i>${suf}</i>` : ""}</b></span>`).join("");
  $$(".pn-chip", box).forEach(c => FX.odo(c.querySelector("b > span"), c.dataset.v, prev[c.dataset.k] != null ? prev[c.dataset.k] : 0));
  const fav = $("#pnFav"), esJuego = it.tipo === "juego";
  fav.hidden = !esJuego; if (esJuego) { const on = FAV.has(it.id); fav.textContent = on ? "Guardado" : "Guardar"; fav.classList.toggle("on", on); }
  $("#pnJugar").setAttribute("aria-label", (esJuego ? "Jugar " : "Ver los juegos de ") + it.nombre);
}
function rdIr(i, suave = true) {
  if (i < 0 || i >= RD.n) return; rdMedir();
  window.scrollTo({ top: RD.top + i * RD.paso, behavior: suave && !FX.RM() ? "smooth" : "auto" });
}
/* Entrar a una categoría: la mesa se llena con sus juegos (segunda rueda) */
function rdVista(idx, o = {}) {
  H.vista = o.vista || H.vista; RD.act = -1;
  rdPintar(true); if (!RD.n) return;
  const ir = Math.max(0, Math.min(RD.n - 1, idx));
  if (o.girar && !FX.RM()) { window.scrollTo(0, RD.top); RD.pv = 0; rdPedir(); setTimeout(() => rdIr(ir), 260); }
  else { window.scrollTo(0, RD.top + ir * RD.paso); RD.pv = ir; rdPedir(); }
}
function verJuegos(cat, idx = 0, o = {}) {
  if (!CATEGORIAS.some(c => c.id === cat)) return;
  H.cat = cat; S.cat = cat; guardar(); if (!o.azar) H.azar = null;
  rdVista(idx, { vista: "juegos", girar: o.girar });
}
function verCategorias() {
  H.vista = "cats"; H.azar = null;
  const i = Math.max(0, CATEGORIAS.filter(c => juegosDe(c.id).length).findIndex(c => c.id === H.cat));
  rdVista(i, { vista: "cats" });
}

/* Nombres que usa el resto del juego (cuentas.js, distancia.js, nucleo.js) */
function pintarCategorias() { if (H.vista === "cats") rdPintar(false); pintarCarta(); }
function pintarJuegos() { if (H.vista === "juegos") rdPintar(false); pintarCarta(); }
function destacar(id, motivo) {
  const j = JUEGOS.find(x => x.id === id); if (!j) return; H.dest = id; if (motivo === "azar") H.azar = id;
  const idx = juegosDe(j.cat).findIndex(x => x.id === id); if (idx < 0) return;
  if (H.vista === "juegos" && H.cat === j.cat) { if (RD.act === idx && RD.lista[idx]) rdPanel(RD.lista[idx], true); else rdIr(idx); }
  else verJuegos(j.cat, idx, { azar: motivo === "azar" });
}
function elegirCat(id) { verJuegos(id, 0); }
function pintarMesa() {
  const cnt = $("#cntJug"); if (cnt) FX.odo(cnt, nJug());
  const cf = $("#cntFav"); if (cf) FX.odo(cf, FAV.size);
  const pr = $("#puntoRed"); if (pr) pr.hidden = !(window.NET && NET.sala);
  if (RD.act >= 0 && RD.lista[RD.act] && rdVisible()) rdPanel(RD.lista[RD.act], false);
}
/* Al volver de un juego: si algo cambió mientras tanto, la mesa se vuelve a armar */
function rdVolvio() { if (RD.sucio) rdPintar(false); else { RD.medida = ""; rdMedir(); rdPedir(); } }

/* «Sorpréndeme»: la mesa gira sola y se detiene en un juego al azar */
let _azarOcupado = false;
function sorprendeme(soloCat) {
  if (window.NET && NET.esInvitado()) { if (NET.compartida) NET.enviar("$azar", soloCat || ""); else toast("En la partida a distancia, el anfitrión elige el juego."); return; }
  if (_azarOcupado) return;
  const cats = CATEGORIAS.filter(c => juegosDe(c.id).length), cat = soloCat ? CATEGORIAS.find(c => c.id === soloCat) : elegir(cats);
  if (!cat || !juegosDe(cat.id).length) return;
  _azarOcupado = true; sfx("giro");
  const js = juegosDe(cat.id), j = elegir(js), idx = js.indexOf(j);
  H.azar = j.id; H.dest = j.id;
  setTimeout(() => {
    if (!rdVisible()) { H.cat = cat.id; S.cat = cat.id; H.vista = "juegos"; RD.sucio = true; _azarOcupado = false; return; }
    verJuegos(cat.id, idx, { girar: true, azar: true });
    setTimeout(() => { _azarOcupado = false; sfx("win"); vibrar(20); if (RD.lista[RD.act] && RD.lista[RD.act].id === j.id) rdPanel(RD.lista[RD.act], true); }, FX.RM() ? 50 : 1400);
  }, 40);
}

/* ---------- La carta: todos los juegos, como el menú de un café ---------- */
function pintarCarta() {
  const L = $("#lcLista"); if (!L) return;
  $("#lcSub").textContent = fraseDe(FRASES.titulos.categorias.filter(t => t !== "Categorías"));
  L.innerHTML = CATEGORIAS.map(c => {
    const js = juegosDe(c.id); if (!js.length) return "";
    return `<section class="lc-cat" style="--c:${c.color}"><h3><button type="button" data-lccat="${c.id}">${esc(c.nombre)}</button><small>${js.length} juegos</small></h3>${js.map(j => {
      const bloq = window.puedeJugar && !puedeJugar(j.id);
      return `<button class="lc-it${bloq ? " bloq" : ""}" type="button" data-juego="${j.id}" data-reveal="${imgMini("img/juegos/" + j.id + ".webp")}" data-reveal-txt="${esc(fraseJuegoCorta(j))}"><b>${esc(j.nombre)}</b><i></i><span>${jugTxt(j)}${j.solo18 ? "<em>+18</em>" : ""}${bloq ? "<em>Bloqueado</em>" : ""}</span></button>`;
    }).join("")}</section>`;
  }).join("");
}
/* Frases del inicio: cambian solas, con tiempo para leerlas completas */
let _citaT = 0;
function citaRotar() {
  clearTimeout(_citaT); const el = $("#lcCita"); if (!el) return;
  const L = [...(FRASES.inicio || []), ...(FRASES.mesa || [])];
  const paso = () => {
    if (document.hidden || M.id || !rdVisible()) { _citaT = setTimeout(paso, 3000); return; }
    const t = window.NAVIDAD ? NAVIDAD.frase(fraseDe(L)) : fraseDe(L); FX.splitText(el, t); _citaT = setTimeout(paso, tiempoLectura(t));
  };
  paso();
}
function pintarInicio() {
  H.cat = CATEGORIAS.some(c => c.id === S.cat) ? S.cat : CATEGORIAS[0].id; H.vista = "cats"; H.azar = null;
  document.documentElement.classList.add("rd-snap");
  rdPintar(true); pintarCarta(); pintarMesa(); citaRotar();
}

/* Toques en el inicio */
document.addEventListener("click", e => {
  const it = e.target.closest(".rd-it");
  if (it) { const i = +it.dataset.i; sfx("click"); if (i === RD.act) $("#pnJugar").click(); else rdIr(i); return; }
  const p = e.target.closest("#rdPuntos [data-p]"); if (p) { rdIr(+p.dataset.p); return; }
  const lc = e.target.closest(".lc-it"); if (lc) { sfx("click"); abrirDesdeInicio(lc.dataset.juego); return; }
  const lh = e.target.closest("[data-lccat]"); if (lh) { sfx("click"); verJuegos(lh.dataset.lccat, 0); return; }
});
addEventListener("scroll", rdPedir, { passive: true });
{ let t = 0; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { if (rdVisible()) { rdMedir(); RD.pv = rdProgreso(); rdPedir(); } }, 120); }); }
function iniciarRueda() {
  const st = $("#rdStage"); if (!st) return;
  $("#pnJugar").onclick = () => { const it = RD.lista[RD.act]; if (!it) return; sfx("click"); if (it.tipo === "cat") verJuegos(it.id, 0); else abrirDesdeInicio(it.id); };
  $("#pnFav").onclick = () => { const it = RD.lista[RD.act]; if (!it || it.tipo !== "juego") return; alternarFav(it.id, $(".rd-it.on .rd-foto")); rdPanel(it, false); };
  $("#rdVolver").onclick = $("#rdAtras").onclick = () => { sfx("click"); verCategorias(); };
  $("#lcArriba").onclick = () => window.scrollTo({ top: 0, behavior: FX.RM() ? "auto" : "smooth" });
  /* Deslizar el dedo hacia los lados gira la mesa */
  let sx = 0, sy = 0, pid = null;
  st.addEventListener("pointerdown", e => { if (e.pointerType === "mouse") return; sx = e.clientX; sy = e.clientY; pid = e.pointerId; }, { passive: true });
  st.addEventListener("pointerup", e => {
    if (e.pointerId !== pid) return; pid = null;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) { const a = RD.act + (dx < 0 ? 1 : -1); if (a >= 0 && a < RD.n) { rdIr(a); vibrar(8); } }
  }, { passive: true });
  st.addEventListener("pointercancel", () => { pid = null; }, { passive: true });
  /* Teclado: flechas */
  st.addEventListener("keydown", e => {
    if (!/^Arrow(Left|Right|Up|Down)$/.test(e.key) || e.target.closest("input,textarea")) return;
    const a = RD.act + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1);
    if (a >= 0 && a < RD.n) { e.preventDefault(); rdIr(a); setTimeout(() => RD.nodos[a] && RD.nodos[a].focus({ preventScroll: true }), 60); }
  });
}

/* =====================================================================
   MENÚ ☰ — corto: lo de la mesa, lo extra y la cuenta. Los ajustes van en su propia ventana.
   ===================================================================== */
function abrirMenu() {
  const usuario = window.CUENTA ? CUENTA.u : ""; const nv = (FRASES.nivelesCuenta || []).filter(n => S.xp >= n.desde).pop();
  const capa = document.createElement("div"); capa.className = "capa";
  let d = 0; const D = () => `style="--d:${d++}"`;
  const mi = (id, txt, extra = "") => `<button class="mi" data-m="${id}"><span>${txt}</span>${extra}</button>`;
  capa.innerHTML = `<div class="velo" data-cm></div><nav id="menu" aria-label="Menú">
    <div class="menu-cab" ${D()}><div class="logo">Oh... <b>Cañamos</b>...!</div><button class="top-btn" data-cm aria-label="Cerrar el menú">Cerrar</button></div>
    <div class="menu-user" ${D()}><div style="flex:1;min-width:0"><b>${esc(usuario || "Invitado")}</b><small>${esc(nv ? nv.nombre : "")}${window.cuentaRestante ? " · " + esc(cuentaRestante()) : ""}</small></div></div>
    ${yaInstalada() ? "" : `<button class="mi mi-instalar" data-m="instalar" ${D()}><span>Instalar el juego<small>Tenlo en tu celular como app</small></span></button>`}
    <div class="menu-seg" ${D()}><small>Modo</small><div class="seg">${[["amigos", "Con amigos"], ["pareja", "En pareja"]].map(([v, l]) => `<button class="${S.modo === v ? "on" : ""}" data-mm="${v}">${l}</button>`).join("")}</div></div>
    <div class="menu-seg" ${D()}><small>Nivel</small><div class="seg">${NIVELES.map(([v, l]) => `<button class="niv-${v} ${nivelActual() === v ? "on" : ""}" data-mn="${v}">${l}</button>`).join("")}</div></div>
    <div class="menu-grupo" ${D()}>
      ${mi("jugadores", "Jugadores", `<em>${nJug()}</em>`)}
      ${mi("distancia", "Jugar a distancia", window.NET && NET.sala ? `<em>Sala ${esc(NET.sala)}</em>` : "")}
      ${mi("azar", "Sorpréndeme")}
      ${mi("mis", "Mis cartas", `<em>${(S.custom || []).length}</em>`)}
      ${mi("ranking", "Ranking de la noche")}
      ${mi("ajustes", "Ajustes")}
      ${window.CUENTA && CUENTA.creada ? mi("tiempo", "Pedir más tiempo") : ""}
      ${window.CUENTA && CUENTA.admin ? mi("admin", "Panel de administrador") : ""}
    </div>
    <div class="menu-pie" ${D()}><button type="button" data-m="privacidad">Privacidad</button><button type="button" data-m="salir">Cerrar sesión</button></div></nav>`;
  $("#capas").appendChild(capa); const cerrar = () => capa.remove(); capa.cerrar = cerrar;
  capa.addEventListener("click", e => {
    if (e.target.closest("[data-cm]")) { cerrar(); return; }
    const mm = e.target.closest("[data-mm]"); if (mm) { S.modo = mm.dataset.mm; guardar(); $$("[data-mm]", capa).forEach(b => b.classList.toggle("on", b === mm)); pintarMesa(); if (M.id) dibujar(); toast(S.modo === "pareja" ? "Modo pareja" : "Modo amigos"); return; }
    const mn = e.target.closest("[data-mn]"); if (mn) { cambiarNivel(mn.dataset.mn, () => $$("[data-mn]", capa).forEach(b => b.classList.toggle("on", b.dataset.mn === nivelActual()))); return; }
    const b = e.target.closest("[data-m]"); if (!b) return; const m = b.dataset.m;
    cerrar();
    ({ jugadores: () => abrirJugadores(), distancia: () => window.abrirDistancia && abrirDistancia(),
      azar: () => { if (M.id && !(window.NET && NET.esInvitado())) cerrarJuego(); sorprendeme(); },
      ranking: () => abrirJuego("ranking"), mis: () => abrirJuego("mis"), ajustes: abrirAjustes,
      tiempo: () => window.pedirTiempo && pedirTiempo(), admin: () => window.abrirAdmin && abrirAdmin(), instalar: abrirInstalar,
      privacidad: () => window.open("privacidad.html", "_blank", "noopener"), salir: () => window.cerrarSesion && cerrarSesion() }[m] || (() => {}))();
  });
}
/* Ajustes: interruptores (sonido, vibración, voz, jerga, Waska, sin alcohol, modo Android, tema azul marino y modo navideño) */
function abrirAjustes() {
  const T = [["sonido", "Sonidos"], ["vibra", "Vibración"], ["voz", "Leer cartas en voz alta"], ["jerga", "Jerga boliviana"], ["waska", "Alertas Waska (reglas sorpresa)"], ["sinalc", "Modo sin alcohol"], ["android", "Modo Android (más fluido)"], ["marino", "Tema azul marino"], ["navidad", "Modo navideño"]];
  const on = k => k === "sinalc" ? !!S.sinAlcohol : k === "navidad" ? !!(window.NAVIDAD && NAVIDAD.activo()) : !!S.opt[k];
  const m = modal({ titulo: "Ajustes", sub: fraseDe(FRASES.titulos.ajustes.filter(t => t !== "Ajustes")), color: "#d8b26e",
    cuerpo: `<div class="menu-grupo" style="margin:0">${T.map(([k, l]) => `<button class="mi" data-o="${k}" role="switch" aria-checked="${on(k)}"><span>${l}</span><i class="tg ${on(k) ? "on" : ""}"></i></button>`).join("")}</div>
      <p class="info" style="margin-top:14px;font-size:12.5px">Versión 2 · Toma con responsabilidad y nunca manejes si tomaste.</p>` });
  m.addEventListener("click", e => {
    const b = e.target.closest("[data-o]"); if (!b) return; const k = b.dataset.o;
    if (k === "sinalc") S.sinAlcohol = !S.sinAlcohol; else if (k === "navidad") S.opt.navidad = !on("navidad"); else S.opt[k] = !S.opt[k]; guardar();
    b.querySelector(".tg").classList.toggle("on", on(k)); b.setAttribute("aria-checked", on(k));
    if (k === "sonido") sfx("ok");
    if (k === "marino") aplicarTema();
    if (k === "navidad" && window.NAVIDAD) { NAVIDAD.aplicar(); toast(S.opt.navidad ? "¡Modo navideño encendido! Jo, jo, jo." : "Modo navideño apagado."); }
    if (k === "android") { aplicarAndroid(); toast(S.opt.android ? "Modo Android: menos efectos, más fluidez." : "Efectos completos activados."); }
    if (M.id) dibujar();
  });
}

/* ---------- Burbujas del fondo (ya no se usan; se deja por compatibilidad) ---------- */
function burbujas() {}

/* ---------- Descargar o instalar el juego ---------- */
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); window._instalar = async () => { try { e.prompt(); const r = await e.userChoice; if (r && r.outcome === "accepted") toast("¡Listo! Búscalo en tu pantalla de inicio."); } catch (x) {} window._instalar = null; }; });
window.addEventListener("appinstalled", () => { window._instalar = null; toast("¡Juego instalado! Búscalo en tu pantalla de inicio.", 3200); });
function yaInstalada() {
  try { return EN_APK || navigator.standalone === true || matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches; } catch (e) { return false; }
}
function abrirInstalar() {
  const ua = navigator.userAgent || "", ios = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1), android = /android/i.test(ua);
  const dentroApp = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|TikTok|Messenger|; wv\)/i.test(ua), enMarco = (() => { try { return window.top !== window; } catch (e) { return true; } })();
  const safari = ios && /safari/i.test(ua) && !/crios|fxios|edgios|opt\//i.test(ua);
  const D = typeof DESCARGAS !== "undefined" ? DESCARGAS : {}, paso = (n, t) => `<li><b>${n}</b><span>${t}</span></li>`;
  let como = "";
  if (window._instalar) como = `<p class="info" style="margin-bottom:12px">Tu celular permite instalarlo con un toque. Queda en tu pantalla de inicio y abre sin internet.</p>
      <button class="btn b-sig xl full" id="insYa"><span>Instalar ahora</span></button>`;
  else if (enMarco) como = `<p class="info">Estás viendo una vista previa. Para instalarlo, abre tu página del juego (la de Vercel) directamente en Chrome o Safari y vuelve a esta opción.</p>`;
  else if (dentroApp) como = `<ol class="ins-pasos">${paso("1", `Estás dentro de WhatsApp, Facebook o Instagram, y desde ahí no se puede instalar.`)}${paso("2", `Toca el menú de los tres puntos (arriba a la derecha) y elige <b>«Abrir en Chrome»</b> (en iPhone, <b>«Abrir en Safari»</b>).`)}${paso("3", `Ahí vuelve a ☰ → <b>Instalar el juego</b>.`)}</ol>`;
  else if (ios && !safari) como = `<ol class="ins-pasos">${paso("1", `En iPhone se instala desde <b>Safari</b>. Copia el enlace con el botón de abajo y ábrelo en Safari.`)}${paso("2", `En Safari toca <b>Compartir</b> → <b>«Agregar a inicio»</b> → <b>Agregar</b>.`)}</ol>`;
  else if (ios) como = `<ol class="ins-pasos">${paso("1", `Toca <b>Compartir</b> (abajo en la barra de Safari).`)}${paso("2", `Baja y elige <b>«Agregar a inicio»</b>.`)}${paso("3", `Toca <b>Agregar</b>. Cañamos aparece en tu pantalla de inicio.`)}</ol>`;
  else if (android) como = `<ol class="ins-pasos">${paso("1", `Abre esta página en <b>Chrome</b>.`)}${paso("2", `Toca el menú de los tres puntos, arriba a la derecha.`)}${paso("3", `Elige <b>«Instalar aplicación»</b> o <b>«Agregar a la pantalla principal»</b> → <b>Instalar</b>.`)}</ol>`;
  else como = `<ol class="ins-pasos">${paso("1", `Abre la página en <b>Chrome</b> o <b>Edge</b>.`)}${paso("2", `Toca <b>Instalar</b> a la derecha de la barra de direcciones (o el menú de tres puntos → <b>Instalar Oh... Cañamos...!</b>).`)}</ol>`;
  const extra = (android || !ios) && (D.apk || D.play) ? `<div class="ins-sep"><span>o descarga la app para Android</span></div><div class="fila-btn col">
      ${D.play ? `<a class="btn b-sig full" href="${esc(D.play)}" target="_blank" rel="noopener"><span>Descargar en Google Play</span></a>` : ""}
      ${D.apk ? `<a class="btn b-vidrio full" href="${esc(D.apk)}" target="_blank" rel="noopener"><span>Descargar el APK</span></a><p class="info" style="font-size:12.5px">Si Android pregunta, permite instalar apps de esta fuente. Si ya tienes la versión de Play Store, no instales el APK encima.</p>` : ""}</div>` : "";
  const m = modal({ titulo: "Instalar el juego", sub: "Ábrelo como app, en pantalla completa y sin internet", color: "#00e5ff",
    cuerpo: `<div class="ins-app"><img src="icons/icono-192.png" alt="" width="64" height="64"><div><b>Oh... Cañamos...!</b><small>El juego de la previa · gratis · 5 MB</small></div></div>${D.web ? `<div class="ins-qr"><img src="img/qr-inicio.svg" alt="Código QR de la página del juego" width="112" height="112"><span><b>Que lo escaneen tus amigos</b><small>Con la cámara del celular abren la página del juego.</small></span></div>` : ""}${como}${extra}`,
    pie: `<div class="fila-btn dos"><button class="btn b-vidrio" id="insCopiar"><span>Copiar enlace</span></button><button class="btn b-sig" id="insCompartir"><span>Compartir</span></button></div>` });
  const enlace = location.href.split("#")[0].split("?")[0];
  const ya = $("#insYa", m); if (ya) ya.onclick = async () => { m.cerrar(); if (window._instalar) await window._instalar(); };
  $("#insCopiar", m).onclick = () => copiarTexto(enlace, "Enlace copiado. Pégalo en Chrome o Safari.");
  $("#insCompartir", m).onclick = () => compartirTexto("Juguemos la previa con Oh... Cañamos...! " + enlace);
}

/* ---------- Modo Android: menos efectos para que Android vaya fluido ---------- */
function aplicarAndroid() { document.documentElement.classList.toggle("android", !!S.opt.android); }
/* Tema oscuro elegante (por defecto) o azul marino (plata y plomo con filos de neón): clase html.marino */
function aplicarTema() {
  /* Quien tenía el antiguo «Tema claro» pasa al azul marino */
  if (S.opt && "claro" in S.opt) { if (S.opt.claro) S.opt.marino = true; delete S.opt.claro; }
  const c = !!(S.opt && S.opt.marino), m = document.querySelector('meta[name="theme-color"]');
  document.documentElement.classList.toggle("marino", c); document.documentElement.classList.remove("claro", "oscuro");
  if (m) m.content = c ? "#1a2946" : "#0e0c0b";
  try { localStorage.setItem("c2_tema", c ? "marino" : "oscuro"); } catch (e) {}
}
