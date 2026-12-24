/* =====================================================================
   LUDO CHUPÍSTICO · «Oh... Cañamos...!»
   El clásico tablero en cruz de 15 × 15 con 4 colores, adaptado para la previa:
   comer fichas cuesta sorbos, las casillas R traen un reto y las S un brindis de a dos.
   Con más de 4 jugadores se juega en equipos (los del mismo color se turnan el dado).
   Todo el dibujo sale del HTML (también a distancia); las fichas se animan en despues().
   ===================================================================== */
"use strict";

/* La vuelta: 52 casillas en el sentido del reloj, empezando en la salida del rojo */
const LD_PISTA = (() => {
  const p = [], add = (r, c) => p.push([r, c]);
  for (let c = 1; c <= 5; c++) add(6, c);
  for (let r = 5; r >= 0; r--) add(r, 6);
  add(0, 7);
  for (let r = 0; r <= 5; r++) add(r, 8);
  for (let c = 9; c <= 14; c++) add(6, c);
  add(7, 14);
  for (let c = 14; c >= 9; c--) add(8, c);
  for (let r = 9; r <= 14; r++) add(r, 8);
  add(14, 7);
  for (let r = 14; r >= 9; r--) add(r, 6);
  for (let c = 5; c >= 0; c--) add(8, c);
  add(7, 0); add(6, 0);
  return p;
})();
/* Cada color: salida en la vuelta, casa (esquina), pasillo final y triángulo del centro */
const LD_COL = {
  rojo:     { n: "Rojo",     c: "#d8494b", o: "#9b2a2d", ini: 0,  casa: [0, 0], pasillo: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],      meta: [65, 75] },
  verde:    { n: "Verde",    c: "#35a272", o: "#1e6e4b", ini: 13, casa: [0, 9], pasillo: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],      meta: [75, 65] },
  amarillo: { n: "Amarillo", c: "#e6b230", o: "#a87a12", ini: 26, casa: [9, 9], pasillo: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]], meta: [85, 75] },
  azul:     { n: "Azul",     c: "#3b7bd6", o: "#22519a", ini: 39, casa: [9, 0], pasillo: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]], meta: [75, 85] }
};
const LD_ORDEN = ["rojo", "verde", "amarillo", "azul"];
const LD_SEGURAS = [0, 13, 26, 39, 8, 21, 34, 47];   // salidas y rombos: ahí nadie te come
const LD_RETO = [4, 17, 30, 43];                     // casillas R
const LD_SALUD = [11, 24, 37, 50];                   // casillas S: brindis con quien elijas
const LD_FIN = 56;                                   // 0–50 vuelta · 51–55 pasillo · 56 centro
const LD_HUECOS = [[19, 19], [41, 19], [19, 41], [41, 41]];

/* Colores en juego: 2 jugadores se enfrentan en esquinas opuestas; con 4 o más están los cuatro */
const ldColores = () => nJug() <= 2 ? ["rojo", "amarillo"] : nJug() === 3 ? ["rojo", "verde", "amarillo"] : LD_ORDEN.slice();
const ldColorDe = i => { const cs = ldColores(); return cs[i % cs.length]; };
const ldMiembros = k => S.jug.filter((j, i) => ldColorDe(i) === k);
const ldNombres = k => { const m = ldMiembros(k).map(j => j.n); return m.length > 1 ? m.slice(0, -1).join(", ") + " y " + m[m.length - 1] : m[0] || LD_COL[k].n; };
const ldAbs = (k, p) => (LD_COL[k].ini + p) % 52;

function ldNueva(modo) {
  const rapida = modo !== "clasica", n = rapida ? 2 : 4, f = {};
  LD_ORDEN.forEach(k => { f[k] = Array.from({ length: n }, (_, i) => rapida && i === 0 ? 0 : -1); });
  return { modo: rapida ? "rapida" : "clasica", f, tc: null, mi: {}, dado: null, nt: 0, seises: 0, fase: "tirar", puede: [], msg: null, reto: null, fin: null, anim: null, na: 0 };
}
/* Ajusta el turno al color que toca (si cambió la mesa, se acomoda solo) */
function ldTurno(st) {
  const cs = ldColores();
  if (!st.tc || !cs.includes(st.tc)) { st.tc = ldColorDe(idxTurno()); }
  const m = ldMiembros(st.tc); if (!m.length) return;
  if (!m.includes(turnoJ())) ponerTurno(S.jug.indexOf(m[(st.mi[st.tc] || 0) % m.length]));
}
function ldPasar(st) {
  const cs = ldColores(); let i = cs.indexOf(st.tc);
  for (let v = 0; v < cs.length; v++) {           // salta a los colores que ya terminaron
    i = (i + 1) % cs.length; const k = cs[i];
    if (!st.f[k].every(p => p === LD_FIN)) { st.tc = k; break; }
  }
  const m = ldMiembros(st.tc); st.mi[st.tc] = ((st.mi[st.tc] == null ? -1 : st.mi[st.tc]) + 1) % Math.max(1, m.length);
  if (m.length) ponerTurno(S.jug.indexOf(m[st.mi[st.tc]]));
  st.seises = 0; st.fase = "tirar"; st.puede = [];
}
const ldSale = (st, d) => d === 6 || (st.modo === "rapida" && d === 1);
function ldMovibles(st, k, d) {
  return st.f[k].map((p, i) => (p < 0 ? ldSale(st, d) : p < LD_FIN && p + d <= LD_FIN) ? i : -1).filter(i => i >= 0);
}

/* Posición en el dibujo (unidades del SVG: cada casilla mide 10) */
function ldPunto(k, p, i) {
  const C = LD_COL[k];
  if (p < 0) { const [r, c] = C.casa, [dx, dy] = LD_HUECOS[i % 4]; return [c * 10 + dx, r * 10 + dy]; }
  if (p >= LD_FIN) return C.meta.slice();
  const [r, c] = p <= 50 ? LD_PISTA[ldAbs(k, p)] : C.pasillo[p - 51];
  return [c * 10 + 5, r * 10 + 5];
}
/* El camino casilla por casilla (para que la ficha salte de una en una) */
function ldCamino(k, de, a, i) {
  const pts = [ldPunto(k, de, i)];
  if (de < 0) { pts.push(ldPunto(k, 0, i)); return pts; }
  for (let p = de + 1; p <= a; p++) pts.push(ldPunto(k, p, i));
  return pts;
}

/* ---------- Dibujo del tablero ---------- */
function ldTablero(st) {
  const cs = ldColores(), celda = (r, c, rel, extra = "") => `<rect x="${c * 10 + .35}" y="${r * 10 + .35}" width="9.3" height="9.3" rx="1.6" fill="${rel}" ${extra}/>`;
  let s = `<rect x="0" y="0" width="150" height="150" rx="7" fill="#f6efe3"/>`;
  /* Casas */
  LD_ORDEN.forEach(k => {
    const C = LD_COL[k], [r, c] = C.casa, x = c * 10, y = r * 10, on = cs.includes(k);
    s += `<g class="ld-casa ${on ? "" : "apagada"}"><rect x="${x + 1}" y="${y + 1}" width="58" height="58" rx="6" fill="${C.c}"/>
      <rect x="${x + 8}" y="${y + 8}" width="44" height="44" rx="5" fill="#fbf7ef"/>
      ${LD_HUECOS.map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="6.4" fill="none" stroke="${C.c}" stroke-width="1.1" opacity=".55"/>`).join("")}</g>`;
  });
  /* Vuelta, salidas y casillas especiales */
  LD_PISTA.forEach(([r, c], i) => {
    const sal = LD_ORDEN.find(k => LD_COL[k].ini === i);
    if (sal) { s += celda(r, c, LD_COL[sal].c); return; }
    if (LD_RETO.includes(i)) s += celda(r, c, "#8c2f3d") + `<text x="${c * 10 + 5}" y="${r * 10 + 7.1}" class="ld-letra" fill="#fff">R</text>`;
    else if (LD_SALUD.includes(i)) s += celda(r, c, "#d8b26e") + `<text x="${c * 10 + 5}" y="${r * 10 + 7.1}" class="ld-letra" fill="#3a2a12">S</text>`;
    else s += celda(r, c, "#fffdf8", `stroke="#e3d8c6" stroke-width=".5"`);
    if (LD_SEGURAS.includes(i)) s += `<path d="M${c * 10 + 5} ${r * 10 + 1.9}l3.1 3.1-3.1 3.1-3.1-3.1z" fill="none" stroke="#a89884" stroke-width=".8"/>`;
  });
  /* Pasillos finales */
  LD_ORDEN.forEach(k => { const C = LD_COL[k]; C.pasillo.forEach(([r, c]) => { s += celda(r, c, C.c, `opacity="${cs.includes(k) ? .88 : .3}"`); }); });
  /* Centro */
  s += `<polygon points="60,60 60,90 75,75" fill="${LD_COL.rojo.c}"/><polygon points="60,60 90,60 75,75" fill="${LD_COL.verde.c}"/>
    <polygon points="90,60 90,90 75,75" fill="${LD_COL.amarillo.c}"/><polygon points="60,90 90,90 75,75" fill="${LD_COL.azul.c}"/>
    <rect x="60" y="60" width="30" height="30" fill="none" stroke="#fffdf8" stroke-width=".8"/>`;

  /* Fichas: las que comparten casilla se acomodan juntas */
  const fichas = [], porLugar = {};
  cs.forEach(k => st.f[k].forEach((p, i) => { const pt = ldPunto(k, p, i), clave = pt.join(","); (porLugar[clave] = porLugar[clave] || []).push(fichas.length); fichas.push({ k, i, p, pt }); }));
  const ACOMODO = { 1: [[0, 0]], 2: [[-2.3, 0], [2.3, 0]], 3: [[-2.3, 1.4], [2.3, 1.4], [0, -2]], 4: [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]] };
  Object.values(porLugar).forEach(lista => { const n = Math.min(4, lista.length), sc = n === 1 ? 1 : n === 2 ? .78 : .64; lista.forEach((ix, j) => { const [dx, dy] = (ACOMODO[n] || ACOMODO[4])[j % 4]; fichas[ix].tr = [fichas[ix].pt[0] + dx, fichas[ix].pt[1] + dy, fichas[ix].p >= LD_FIN ? sc * .7 : sc]; }); });
  const mios = st.fase === "mover" ? st.puede : [];
  const orden = fichas.slice().sort((a, b) => (a.k === st.tc) - (b.k === st.tc));   // las del turno, encima
  s += orden.map(f => {
    const C = LD_COL[f.k], mueve = f.k === st.tc && mios.includes(f.i), [x, y, sc] = f.tr;
    return `<g class="ld-f ${mueve ? "puede" : ""}" data-f="${f.k}-${f.i}" style="transform:translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${sc})" ${mueve ? `data-act="mover" data-v="${f.i}" role="button" aria-label="Mover ficha ${f.i + 1}"` : ""}>
      ${mueve ? `<circle r="7" fill="transparent"/><circle class="ld-aro" r="5.9" fill="none" stroke="${C.c}" stroke-width="1.1"/>` : ""}
      <ellipse cx=".5" cy="1.7" rx="4.2" ry="2.8" fill="rgba(0,0,0,.28)"/>
      <circle r="4.35" fill="url(#ld-g-${f.k})" stroke="${C.o}" stroke-width=".6"/>
      <circle r="2.8" fill="none" stroke="rgba(255,255,255,.85)" stroke-width=".7"/>
      <text y="1.45" class="ld-num">${f.i + 1}</text></g>`;
  }).join("");

  const grads = LD_ORDEN.map(k => `<radialGradient id="ld-g-${k}" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".28" stop-color="${LD_COL[k].c}"/><stop offset="1" stop-color="${LD_COL[k].o}"/></radialGradient>`).join("");
  const anim = st.anim ? ` data-anim="${esc(JSON.stringify(st.anim))}"` : "";
  return `<svg class="ld-svg" viewBox="0 0 150 150" role="img" aria-label="Tablero de Ludo"${anim}><defs>${grads}</defs>${s}</svg>`;
}

function ldMover(st, i) {
  const k = st.tc, d = st.dado, j = turnoJ(), de = st.f[k][i], a = de < 0 ? 0 : de + d;
  st.f[k][i] = a; st.na++;
  st.anim = { f: `${k}-${i}`, pts: ldCamino(k, de, a, i).map(p => p.map(v => +v.toFixed(2))), id: st.na, comidas: [] };
  let otraVez = d === 6, txt = de < 0 ? `${j.n} saca la ficha ${i + 1}.` : `${j.n} avanza la ficha ${i + 1}.`, tipo = "mov";
  if (a <= 50) {
    const abs = ldAbs(k, a);
    if (!LD_SEGURAS.includes(abs)) {
      const comidos = [];
      ldColores().forEach(o => { if (o === k) return; st.f[o].forEach((p, x) => { if (p >= 0 && p <= 50 && ldAbs(o, p) === abs) { const desde = ldPunto(o, p, x); st.f[o][x] = -1; comidos.push(o); st.anim.comidas.push({ f: `${o}-${x}`, de: desde.map(v => +v.toFixed(2)) }); } }); });
      if (comidos.length) {
        const cols = [...new Set(comidos)]; cols.forEach(o => ldMiembros(o).forEach(m => sumarSorbos(m, 2)));
        const quienes = cols.map(ldNombres).join(" y "), varios = cols.reduce((n, o) => n + ldMiembros(o).length, 0) > 1;
        txt = llenar(`¡${LD_COL[k].n} se come a ${cols.map(o => LD_COL[o].n).join(" y ")}! ${quienes} ${varios ? "toman" : "toma"} 2 sorbos y ${j.n} tira otra vez.`, { yo: j });
        tipo = "come"; otraVez = true; sfx("no"); vibrar([60, 40, 90]);
      }
    }
    if (tipo !== "come" && LD_SALUD.includes(abs)) { sumarSorbos(j, 1); txt = llenar(`Casilla S: ¡salud! ${j.n} brinda con quien quiera y los dos toman 1 sorbo.`, { yo: j }); tipo = "salud"; sfx("ok"); }
    if (tipo !== "come" && LD_RETO.includes(abs)) {
      const nv = nivelActual(); st.reto = { txt: llenar(sacarVR("r", nv, grupo()), { yo: j }), nivel: nv, j: j.id, otraVez, n: st.na };
      st.fase = "reto"; st.msg = { tipo: "reto", txt: `${j.n} cae en una casilla R: reto.` }; sfx("carta"); return;
    }
  }
  if (a === LD_FIN) {
    tipo = "meta"; sfx("win");
    if (st.f[k].every(p => p === LD_FIN)) {
      const resto = ldColores().filter(o => o !== k && !st.f[o].every(p => p === LD_FIN));
      const ultimo = resto.slice().sort((x, y) => st.f[x].reduce((s, p) => s + Math.max(0, p), 0) - st.f[y].reduce((s, p) => s + Math.max(0, p), 0))[0];
      resto.forEach(o => ldMiembros(o).forEach(m => sumarSorbos(m, o === ultimo ? castigoSorbos() : 1)));
      st.fin = k; st.fase = "fin"; particulas("fuegos");
      st.msg = { tipo: "fin", txt: llenar(`¡Gana el ${LD_COL[k].n.toLowerCase()}! ${ldNombres(k)} ${ldMiembros(k).length > 1 ? "llegan" : "llega"} con todas sus fichas. Los demás toman 1 sorbo${ultimo ? ` y ${ldNombres(ultimo)}, que quedó último, ${castigoTexto()}` : ""}.`) };
      return;
    }
    txt = llenar(`La ficha ${i + 1} de ${j.n} llega al centro: reparte 2 sorbos.`, { yo: j });
  }
  st.msg = { tipo, txt: otraVez && tipo !== "come" ? txt + " Sacó 6: tira otra vez." : txt };
  if (otraVez) { st.fase = "tirar"; st.puede = []; } else ldPasar(st);
}

registrar("ludo", {
  reglas: [
    "Cada color tiene sus fichas en su casa. Sácalas con un 6 (en la partida rápida, con 1 o 6) y llévalas por toda la vuelta hasta el centro.",
    "Si caes donde está una ficha de otro color, la mandas a su casa: ese color toma 2 sorbos y tú tiras otra vez. En las salidas y en los rombos nadie te come.",
    "Casilla <b>R</b>: un reto (lo cumples o tomas). Casilla <b>S</b>: ¡salud!, brindas con quien quieras y los dos toman 1 sorbo.",
    "Con 6 vuelves a tirar, pero tres 6 seguidos te dejan sin turno y con 2 sorbos.",
    "Cada ficha que llega al centro reparte 2 sorbos. Gana el primer color con todas sus fichas en el centro; el último paga el castigo.",
    "Con más de 4 jugadores se juega en equipos: los del mismo color se turnan el dado."
  ],
  inicio() { const st = ldNueva("rapida"); st.tc = ldColores()[0]; st.mi[st.tc] = 0; const m = ldMiembros(st.tc); if (m.length) ponerTurno(S.jug.indexOf(m[0])); return st; },
  vista(st) {
    ldTurno(st);
    const k = st.tc, C = LD_COL[k] || LD_COL.rojo, j = turnoJ(), cs = ldColores();
    const dado = st.dado ? `<div class="dado ld-dado anim" data-clave="ld-dado-${st.nt}" data-v="${st.dado}">${"<i></i>".repeat(9)}</div>` : `<div class="dado ld-dado vacio" data-v="0">${"<i></i>".repeat(9)}</div>`;
    const equipos = `<div class="ld-equipos">${cs.map(o => `<span class="${o === k && !st.fin ? "on" : ""}" style="--lc:${LD_COL[o].c}"><i></i><b>${LD_COL[o].n}</b><small>${esc(ldNombres(o))}</small><em>${st.f[o].filter(p => p === LD_FIN).length}/${st.f[o].length}</em></span>`).join("")}</div>`;
    const modo = st.nt === 0 && !st.fin ? `<div class="seg ld-modo" role="tablist">${[["rapida", "Rápida · 2 fichas"], ["clasica", "Clásica · 4 fichas"]].map(([v, l]) => `<button class="${st.modo === v ? "on" : ""}" data-act="modo" data-v="${v}">${l}</button>`).join("")}</div>
      <p class="info ld-nota">${st.modo === "rapida" ? "Empiezas con una ficha afuera y sales con 1 o 6." : "Todas las fichas empiezan en casa y solo salen con 6."}</p>` : "";
    /* A la derecha del turno: el botón para tirar (con el dado adentro) o el dado quieto mientras se elige */
    let mando = `<div class="ld-dado-box">${dado}</div>`, acciones = "";
    if (st.fase === "fin") mando = `<button class="btn b-sig ld-tirar" type="button" data-act="nueva"><span>Nueva partida</span></button>`;
    else if (st.fase === "tirar") mando = `<button class="btn b-reto ld-tirar" type="button" data-act="tirar" aria-label="Tirar el dado">${dado}<span>Tirar</span></button>`;
    else if (st.fase === "mover") acciones = `<p class="ld-pide">Toca una ficha que brilla o elige aquí:</p><div class="fila-btn ld-elige">${st.puede.map(i => btn("mover", st.f[k][i] < 0 ? `Sacar la ${i + 1}` : `Ficha ${i + 1}`, "b-vidrio", null, { v: i })).join("")}</div>`;
    const msg = st.msg ? `<p class="ld-msg anim t-${st.msg.tipo}" data-clave="ld-msg-${st.nt}-${st.na}">${esc(st.msg.txt)}</p>` : `<p class="ld-msg">Empieza el ${C.n.toLowerCase()}: tira el dado.</p>`;
    const reto = st.fase === "reto" && st.reto ? carta({ tipo: "Casilla R · Reto", txt: st.reto.txt, sub: "Si no cumples: " + castigoTexto(st.reto.nivel), color: "t-reto", nivel: st.reto.nivel, quien: (jugPorId(st.reto.j) || j).n, clave: "ld-reto-" + st.reto.n }) +
      `<div class="fila-btn dos">${btn("ok", "Cumplió", "b-sig xl")}${btn("no", "No cumplió", "b-reto xl")}</div>` : "";
    const leyenda = `<div class="ld-leyenda"><span><i class="r">R</i>Reto</span><span><i class="s">S</i>Salud: brinda con alguien</span><span><i class="g"></i>Segura</span></div>`;
    return `<div class="ld" style="--lc:${C.c};--lco:${C.o}">
      <div class="ld-tablero">${ldTablero(st)}</div>
      <div class="ld-panel">
        <div class="ld-mando"><div class="ld-turno">${avatarHTML(st.fin ? (ldMiembros(st.fin)[0] || j) : j)}<div><small>${st.fin ? "Ganó el " + LD_COL[st.fin].n.toLowerCase() : "Turno del " + C.n.toLowerCase()}</small><b>${esc(st.fin ? ldNombres(st.fin) : j.n)}</b></div></div>${mando}</div>
        ${acciones}${msg}${reto}${modo}${equipos}<div class="ld-nivel">${barraNiveles()}</div>${leyenda}
      </div></div>`;
  },
  despues(raiz) {
    /* Reto nuevo: que se vean la carta y sus botones; al resolverlo, de vuelta al tablero */
    const quieto = window.FX && FX.RM(), cartaR = raiz.querySelector(".ld .carta");
    if (cartaR && cartaR.classList.contains("anim")) requestAnimationFrame(() => { const f = cartaR.nextElementSibling || cartaR; f.scrollIntoView({ block: "nearest", behavior: quieto ? "auto" : "smooth" }); });
    else if (!cartaR && ldHabiaReto) { const cu = raiz.closest(".j-cuerpo"); if (cu) cu.scrollTo({ top: 0, behavior: quieto ? "auto" : "smooth" }); }
    ldHabiaReto = !!cartaR;
    const svg = raiz.querySelector(".ld-svg"); if (!svg || !svg.dataset.anim) return;
    let a = null; try { a = JSON.parse(svg.dataset.anim); } catch (e) { return; }
    if (!a || a.id === ldAnimado) return; ldAnimado = a.id;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !svg.animate) return;
    const tr = (x, y, s = 1) => `translate(${x}px,${y}px) scale(${s})`;
    const g = svg.querySelector(`[data-f="${a.f}"]`);
    if (g && a.pts && a.pts.length > 1) {
      const fin = g.style.transform, n = a.pts.length - 1, paso = Math.min(130, 700 / n), kf = [];
      a.pts.forEach((p, i) => { kf.push({ transform: tr(p[0], p[1]), offset: i / n }); if (i < n) { const q = a.pts[i + 1]; kf.push({ transform: tr((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 2.2, 1.12), offset: (i + .5) / n }); } });
      kf[kf.length - 1] = { transform: fin, offset: 1 };
      g.animate(kf, { duration: paso * n, delay: 380, easing: "linear", fill: "backwards" });
    }
    (a.comidas || []).forEach((c, i) => {
      const h = svg.querySelector(`[data-f="${c.f}"]`); if (!h) return;
      h.animate([{ transform: tr(c.de[0], c.de[1]), opacity: 1 }, { transform: tr(c.de[0], c.de[1] - 6, 1.25), opacity: 1, offset: .35 }, { transform: h.style.transform, opacity: 1 }],
        { duration: 520, delay: 380 + Math.min(130, 700 / Math.max(1, (a.pts || []).length - 1)) * Math.max(0, (a.pts || []).length - 1) + i * 80, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
    });
  },
  acc: {
    modo(st, v) { if (st.nt > 0) return false; const tc = st.tc, mi = st.mi; Object.assign(st, ldNueva(v === "clasica" ? "clasica" : "rapida"), { tc, mi }); },
    nueva(st) { Object.assign(st, ldNueva(st.modo)); st.tc = ldColores()[0]; st.mi = { [st.tc]: 0 }; const m = ldMiembros(st.tc); if (m.length) ponerTurno(S.jug.indexOf(m[0])); },
    tirar(st) {
      if (st.fase !== "tirar" || st.fin) return false;
      const k = st.tc, j = turnoJ(), d = 1 + rnd(6); st.dado = d; st.nt++; st.anim = null; sfx("dado"); vibrar(30);
      if (d === 6 && ++st.seises >= 3) { sumarSorbos(j, 2); st.msg = { tipo: "come", txt: llenar(`¡Tres 6 seguidos! ${j.n} pierde el turno y toma 2 sorbos.`, { yo: j }) }; ldPasar(st); return; }
      if (d !== 6) st.seises = 0;
      const mv = ldMovibles(st, k, d);
      if (!mv.length) { st.msg = { tipo: "nada", txt: st.f[k].some(p => p >= 0 && p < LD_FIN) ? `${j.n} sacó ${d} y no puede mover. Pasa el turno.` : `${j.n} sacó ${d}: necesita ${st.modo === "rapida" ? "1 o 6" : "un 6"} para salir.` }; if (d === 6) { st.fase = "tirar"; } else ldPasar(st); return; }
      /* Si todas las opciones dan lo mismo (o hay una sola), la ficha se mueve sola */
      const distintas = [...new Set(mv.map(i => st.f[k][i]))];
      if (mv.length === 1 || distintas.length === 1) { ldMover(st, mv[0]); return; }
      st.fase = "mover"; st.puede = mv; st.msg = { tipo: "mov", txt: `${j.n} sacó ${d}. Elige qué ficha mover.` };
    },
    mover(st, v) { const i = +v; if (st.fase !== "mover" || !st.puede.includes(i)) return false; ldMover(st, i); },
    ok(st) { if (st.fase !== "reto" || !st.reto) return false; const j = jugPorId(st.reto.j) || turnoJ(), otra = st.reto.otraVez; resultado(st, true, { j, siguiente: false }); st.msg = { tipo: "mov", txt: `${j.n} cumplió el reto.${otra ? " Sacó 6: tira otra vez." : ""}` }; st.reto = null; if (otra) st.fase = "tirar"; else ldPasar(st); },
    no(st) { if (st.fase !== "reto" || !st.reto) return false; const j = jugPorId(st.reto.j) || turnoJ(), otra = st.reto.otraVez; resultado(st, false, { j, nivel: st.reto.nivel, siguiente: false }); st.msg = { tipo: "come", txt: llenar(`${j.n} no cumplió y ${castigoTexto(st.reto.nivel)}.`, { yo: j }) }; st.reto = null; if (otra) st.fase = "tirar"; else ldPasar(st); }
  }
});
let ldAnimado = null, ldHabiaReto = false;
