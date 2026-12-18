/* =====================================================================
   JUEGOS · 4. BARAJAS Y CLÁSICOS
   Reyes · Pirámide · Mayor o menor · Strip poker · Lotería Carnavalera ·
   Juegos clásicos
   ===================================================================== */
"use strict";

/* ─── Reyes (Kings Cup) ─── */
registrar("reyes", {
  reglas: ["Pongan un vaso vacío al centro. Por turnos saquen una carta y cumplan su regla.", "Cada Rey (K) echa un poco de su bebida al vaso del centro.", "Quien saque el cuarto Rey se toma el vaso del centro: 1 seco."],
  inicio: () => ({ mazo: nuevaBaraja(), c: null, reyes: 0 }),
  vista(st) {
    const R = CARTAS.reyes.cartas;
    const cab = `<div class="marcador"><span>Quedan <b>${st.mazo.length}</b> cartas</span><span>Reyes: <b>${st.reyes}/4</b></span></div>`;
    if (!st.c) return cab + `<div class="naipes">${naipeHTML(null, { cls: "grande" })}</div>` + `<div class="fila-btn">${btn("sacar", "Sacar carta · " + esc(turnoJ().n), "b-sig xl full", "layers")}</div>`;
    const r = R[String(st.c.v)] || { nombre: RANGOS[st.c.v], regla: "" };
    return cab + `<div class="naipes">${naipeHTML(st.c, { cls: "grande", anim: true })}</div>` + carta({ tipo: r.nombre, txt: llenar(r.regla), color: st.c.v === 13 ? "t-oro" : "t-vio", quien: "Sacó " + st.c.quien, sub: st.c.v === 13 ? (st.reyes >= 4 ? "¡Cuarto Rey! Se toma el vaso del centro: 1 seco." : `Rey ${st.reyes} de 4: echa bebida al vaso del centro.`) : "", clave: "k" + st.mazo.length }) +
      `<div class="fila-btn">${st.mazo.length ? btn("sacar", "Sacar carta · " + esc(turnoJ().n), "b-sig xl full", "layers") : btn("barajar", "Barajar de nuevo", "b-vidrio xl full", "shuffle")}</div>`;
  },
  acc: {
    sacar(st) { if (!st.mazo.length) return false; const c = st.mazo.pop(); c.quien = turnoJ().n; st.c = c; if (c.v === 13) { st.reyes++; if (st.reyes >= 4) { sumarSorbos(turnoJ(), 4); sfx("bum"); temblor(); } else sfx("win"); } else sfx("carta"); siguienteTurno(); },
    barajar(st) { Object.assign(st, { mazo: nuevaBaraja(), c: null, reyes: 0 }); }
  }
});

/* ─── Pirámide ─── */
registrar("piramide", {
  reglas: ["Cada jugador tiene 4 cartas que mira en secreto.", "Se dan vuelta las cartas de la pirámide de abajo hacia arriba. Fila 1 vale 1 sorbo; la de arriba, 4.", "Si dices que tienes una carta igual, mandas a tomar a alguien. ¡Puedes mentir! Si te dudan y mentías, tomas el doble; si era verdad, toma el doble el que dudó."],
  sinTurno: true,
  inicio() { const m = nuevaBaraja(), st = { manos: {}, pir: [], i: 0, quien: null, a: null, dudo: null }; S.jug.forEach(j => st.manos[j.id] = [m.pop(), m.pop(), m.pop(), m.pop()]); for (let k = 0; k < 10; k++) st.pir.push(m.pop()); return st; },
  vista(st) {
    S.jug.forEach(j => { if (!st.manos[j.id]) st.manos[j.id] = [0, 0, 0, 0].map(() => ({ v: 1 + rnd(13), p: rnd(4) })); });
    const filas = [[0, 1, 2, 3], [4, 5, 6], [7, 8], [9]], fila = st.i <= 4 ? 1 : st.i <= 7 ? 2 : st.i <= 9 ? 3 : 4, act = st.pir[st.i - 1];
    const pir = `<div style="display:grid;gap:8px">${filas.slice().reverse().map(f => `<div class="naipes" style="gap:8px">${f.map(k => naipeHTML(k < st.i ? st.pir[k] : null, { cls: k === st.i - 1 ? "sel" : "", anim: k === st.i - 1 })).join("")}</div>`).join("")}</div>`;
    const manos = S.jug.map(j => secreto(j, `<div class="naipes">${st.manos[j.id].map(c => naipeHTML(c)).join("")}</div><p class="info">Memorízalas: no las vuelvas a mirar.</p>`, "Ver mis 4 cartas")).join("");
    if (st.i >= 10) return pir + carta({ tipo: "Fin de la pirámide", txt: "Muestren sus cartas: el que mintió más veces toma 1 seco.", color: "t-oro", clave: "pfin" }) + `<div class="fila-btn">${btn("nueva", "Nueva pirámide", "b-sig xl full", "rotate-ccw")}</div>`;
    let acc = btn("voltear", st.i ? "Voltear siguiente" : "Voltear la primera", "b-sig xl full", "layers");
    if (act && !st.a) acc = `<p class="info">¿Alguien tiene un <b>${RANGOS[act.v]}</b>? Vale ${fila} ${fila === 1 ? "sorbo" : "sorbos"}.</p><div class="lista-sel">${S.jug.map(j => `<button data-act="tengo" data-v="${j.id}">${esc(j.n)} la tiene</button>`).join("")}</div>` + `<div class="fila-btn" style="margin-top:10px">${btn("voltear", "Nadie: voltear siguiente", "b-sig full", "layers")}</div>`;
    if (st.a && !st.a.a) { const q = jugPorId(st.a.de); acc = `<p class="info"><b>${esc(q.n)}</b> dice que tiene un ${RANGOS[act.v]}: ¿a quién manda a tomar ${fila}?</p><div class="lista-sel">${S.jug.filter(j => j.id !== q.id).map(j => `<button data-act="manda" data-v="${j.id}">${esc(j.n)}</button>`).join("")}</div>`; }
    if (st.a && st.a.a) { const q = jugPorId(st.a.de), v = jugPorId(st.a.a); acc = carta({ tipo: `${q.n} manda a ${v.n}`, txt: `${v.n}: toma ${sorbosTxt(fila)} o di «¡Dudo!»`, color: "t-reto", clave: "pm" + st.i + st.a.a }) + `<div class="fila-btn dos">${btn("acepta", "Lo toma", "b-ok", "beer")}${btn("duda", "¡Dudo!", "b-no", "eye")}</div>`; }
    if (st.dudo) acc = carta({ tipo: "Duda", txt: st.dudo, color: "t-oro", clave: "pd" + st.i }) + `<div class="fila-btn">${btn("voltear", "Voltear siguiente", "b-sig xl full", "layers")}</div>`;
    return pir + acc + manos;
  },
  acc: {
    voltear(st) { if (st.i >= 10) return false; st.i++; st.a = null; st.dudo = null; sfx("carta"); },
    tengo(st, id) { st.a = { de: id }; }, manda(st, id) { st.a.a = id; },
    acepta(st) { const f = st.i <= 4 ? 1 : st.i <= 7 ? 2 : st.i <= 9 ? 3 : 4; sumarSorbos(jugPorId(st.a.a), f); st.a = null; toast("¡Salud!"); },
    duda(st) { const f = st.i <= 4 ? 1 : st.i <= 7 ? 2 : st.i <= 9 ? 3 : 4, q = jugPorId(st.a.de), v = jugPorId(st.a.a), act = st.pir[st.i - 1]; const tiene = st.manos[q.id].some(c => c.v === act.v);
      if (tiene) { sumarSorbos(v, f * 2); st.dudo = `${q.n} SÍ tenía un ${RANGOS[act.v]}: ${v.n} toma el doble (${sorbosTxt(f * 2)}).`; sfx("no"); } else { sumarSorbos(q, f * 2); st.dudo = `${q.n} mentía: toma el doble (${sorbosTxt(f * 2)}).`; sfx("win"); } st.a = null; temblor(); },
    nueva(st) { Object.assign(st, JUEGO.piramide.inicio()); }
  }
});

/* ─── Mayor o menor ─── */
registrar("mayor", {
  reglas: ["¿La próxima carta será mayor o menor?", "Acierta tres seguidas y repartes 3 sorbos.", "Si fallas, tomas 1 más un sorbo por cada acierto que llevabas. El As vale 1 y el Rey 13. Si sale igual, se repite."],
  inicio: () => { const m = nuevaBaraja(); return { mazo: m, c: m.pop(), prev: null, racha: 0, msg: null }; },
  vista(st) {
    return `<div class="naipes">${st.prev ? naipeHTML(st.prev, { cls: "", }) : ""}${naipeHTML(st.c, { cls: "grande", anim: true })}</div>` +
      (st.msg ? carta(Object.assign({ clave: "my" + st.mazo.length }, st.msg)) : vacia("¿Mayor o menor?", `${turnoJ().n}, adivina la próxima carta`)) +
      `<div class="marcador"><span>Racha: <b>${st.racha}</b></span><span>Quedan: <b>${st.mazo.length}</b></span></div>
       <div class="fila-btn dos">${btn("adiv", "Mayor", "b-ok xl", "plus", { v: "1" })}${btn("adiv", "Menor", "b-reto xl", "minus", { v: "-1" })}</div>`;
  },
  acc: { adiv(st, v) { if (!st.mazo.length) { st.mazo = nuevaBaraja(); } const n = st.mazo.pop(), d = Math.sign(n.v - st.c.v), j = turnoJ(); st.prev = st.c; st.c = n;
    if (d === 0) { st.msg = { tipo: "Empate", txt: "Salió igual: intenta otra vez.", color: "t-vio" }; return; }
    if (d === +v) { st.racha++; sfx("ok"); if (st.racha >= 3) { st.msg = { tipo: "¡Tres seguidas!", txt: `${j.n} reparte 3 sorbos.`, color: "t-oro" }; st.racha = 0; particulas("confeti", 80); siguienteTurno(); } else st.msg = { tipo: "¡Bien!", txt: `Llevas ${st.racha}. Sigue: ¿mayor o menor?`, color: "t-lima" }; }
    else { const s = 1 + st.racha; sumarSorbos(j, s); st.msg = { tipo: "Fallaste", txt: `${j.n} toma ${sorbosTxt(s)}.`, color: "t-rojo" }; st.racha = 0; sfx("no"); temblor(); siguienteTurno(); } } }
});

/* ─── Strip poker ─── */
const MANOS = ["Carta alta", "Par", "Doble par", "Trío", "Escalera", "Color", "Full", "Póker", "Escalera de color"];
function evaluarMano(c) {
  const v = c.map(x => x.v === 1 ? 14 : x.v).sort((a, b) => b - a), cnt = {}; v.forEach(x => cnt[x] = (cnt[x] || 0) + 1);
  const g = Object.entries(cnt).map(([k, n]) => [n, +k]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const color = c.every(x => x.p === c[0].p), u = [...new Set(v)]; let esc_ = u.length === 5 && v[0] - v[4] === 4; if (u.join() === "14,5,4,3,2") esc_ = true;
  const r = esc_ && color ? 8 : g[0][0] === 4 ? 7 : g[0][0] === 3 && g[1][0] === 2 ? 6 : color ? 5 : esc_ ? 4 : g[0][0] === 3 ? 3 : g[0][0] === 2 && g[1][0] === 2 ? 2 : g[0][0] === 2 ? 1 : 0;
  return [r, ...g.map(x => x[1])];
}
const cmpMano = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; };
registrar("strip", {
  reglas: ["Póker de 5 cartas con un cambio. Cada uno mira sus cartas en secreto, marca las que quiere cambiar y confirma.", "Cuando todos cambiaron, se muestran las manos: la peor se quita una prenda (o toma 3 sorbos en modo sorbos).", "Ganar con trío o mejor recupera una prenda."],
  sinTurno: true, todos: true,
  inicio: () => ({ modo: null, mazo: [], manos: {}, marc: {}, listo: {}, res: null, prendas: {} }),
  vista(st) {
    if (!st.modo) return vacia("Mala mano, menos ropa", "Elige cómo se paga la peor mano", "Strip poker") + `<div class="fila-btn dos">${btn("modo", "Con prendas (+18)", "b-rosa xl", "flame", { v: "strip" })}${btn("modo", "Con sorbos", "b-sig xl", "beer", { v: "sorbos" })}</div>`;
    const mc = st.modo === "strip" ? marcador(j => (st.prendas[j.id] || 0) + " prendas") : marcador(j => j.sorbos || 0);
    if (!Object.keys(st.manos).length) return mc + `<div class="fila-btn">${btn("repartir", "Repartir cartas", "b-sig xl full", "layers")}</div>`;
    if (st.res) return carta({ tipo: "Manos", txt: st.res.txt, sub: st.res.sub, color: "t-oro", clave: "sp" + st.res.txt }) +
      `<div class="naipes" style="flex-direction:column;align-items:center">${S.jug.map(j => `<div style="text-align:center"><b>${esc(j.n)} · ${MANOS[evaluarMano(st.manos[j.id])[0]]}</b><div class="naipes" style="margin-top:6px">${st.manos[j.id].map(c => naipeHTML(c)).join("")}</div></div>`).join("")}</div>` + mc + `<div class="fila-btn">${btn("repartir", "Otra ronda", "b-sig xl full", "rotate-ccw")}</div>`;
    const pend = S.jug.filter(j => !st.listo[j.id]);
    const sec = S.jug.map(j => secreto(j, st.listo[j.id] ? `<div class="naipes">${st.manos[j.id].map(c => naipeHTML(c)).join("")}</div><p class="info">${MANOS[evaluarMano(st.manos[j.id])[0]]}. Esperando a los demás…</p>`
      : `<div class="naipes">${st.manos[j.id].map((c, i) => naipeHTML(c, { act: "marcar", v: j.id + ":" + i, cls: (st.marc[j.id] || []).includes(i) ? "sel" : "" })).join("")}</div><p class="info">Toca las cartas que quieres cambiar.</p><div class="fila-btn">${btn("cambiar", "Cambiar " + (st.marc[j.id] || []).length + " y confirmar", "b-sig full", "refresh-cw", { v: j.id })}</div>`, "Ver mis cartas")).join("");
    return mc + `<p class="info">Faltan por confirmar: <b>${esc(pend.map(j => j.n).join(", ") || "nadie")}</b></p>` + sec + (pend.length ? "" : `<div class="fila-btn">${btn("mostrar", "Mostrar las manos", "b-sig xl full", "eye")}</div>`);
  },
  acc: {
    modo(st, m) { const ok = () => { st.modo = m; dibujar(); }; if (m === "strip" && !S.adulto) { pedir18(ok); return false; } st.modo = m; },
    repartir(st) { st.mazo = nuevaBaraja(); st.manos = {}; st.marc = {}; st.listo = {}; st.res = null; S.jug.forEach(j => st.manos[j.id] = [0, 0, 0, 0, 0].map(() => st.mazo.pop())); sfx("carta"); },
    marcar(st, v, de) { const [id, i] = v.split(":"); if (de && de !== id) return false; const m = st.marc[id] = st.marc[id] || []; const k = +i; st.marc[id] = m.includes(k) ? m.filter(x => x !== k) : m.concat(k); },
    cambiar(st, id, de) { if (de && de !== id) return false; (st.marc[id] || []).forEach(i => st.manos[id][i] = st.mazo.pop()); st.listo[id] = true; st.marc[id] = []; sfx("carta"); },
    mostrar(st) { const ev = S.jug.map(j => ({ j, e: evaluarMano(st.manos[j.id]) })).sort((a, b) => cmpMano(a.e, b.e)); const peor = ev[0], mejor = ev[ev.length - 1]; let sub = "";
      if (st.modo === "strip") { st.prendas[peor.j.id] = (st.prendas[peor.j.id] || 0) + 1; if (mejor.e[0] >= 3 && st.prendas[mejor.j.id] > 0) { st.prendas[mejor.j.id]--; sub = `${mejor.j.n} ganó con ${MANOS[mejor.e[0]]}: recupera una prenda.`; } }
      else sumarSorbos(peor.j, 3);
      st.res = { txt: `Gana ${mejor.j.n} con ${MANOS[mejor.e[0]]}. La peor mano es de ${peor.j.n}: ${st.modo === "strip" ? "se quita una prenda" : "toma 3 sorbos"}.`, sub }; sfx("win"); }
  }
});

/* ─── Lotería Carnavalera ─── */
function tablilla(figs) { return mezclar(figs.map((_, i) => i)).slice(0, 16); }
registrar("loteria", {
  reglas: ["Cada jugador recibe una tablilla de 16 personajes del carnaval.", "El cantor saca figuras con su verso; las tablillas se marcan solas.", "El primero que completa una fila, columna o las 4 esquinas grita ¡Lotería! y los demás toman 2 sorbos."],
  sinTurno: true,
  inicio() { const F = CARTAS.loteria.figuras, st = { t: {}, salio: [], gan: null }; S.jug.forEach(j => st.t[j.id] = tablilla(F)); return st; },
  vista(st) {
    const F = CARTAS.loteria.figuras; S.jug.forEach(j => { if (!st.t[j.id]) st.t[j.id] = tablilla(F); });
    const ult = st.salio[st.salio.length - 1];
    const tabl = S.jug.map(j => `<div class="panel"><h3>${esc(j.n)}</h3><div class="tablilla">${st.t[j.id].map(i => `<div class="fig ${st.salio.includes(i) ? "marca" : ""}" style="--img:${urlImg("img/carnaval/" + (F[i].img === "condor" ? "condor_foto" : F[i].img) + ".webp").replace(/"/g, "'")}"><span>${esc(F[i].nombre)}</span></div>`).join("")}</div></div>`).join("");
    const cab = ult != null ? `<div class="fig-grande" style="--img:${urlImg("img/carnaval/" + (F[ult].img === "condor" ? "condor_foto" : F[ult].img) + ".webp").replace(/"/g, "'")}"></div>` + carta({ tipo: F[ult].nombre, txt: F[ult].verso, color: "t-oro", clave: "lt" + st.salio.length }) : vacia("¡Corre y se va!", "Toca «Cantar figura» para empezar", "Lotería");
    if (st.gan) return carta({ tipo: "¡LOTERÍA!", txt: `${st.gan} completó su tablilla`, sub: "Todos los demás toman 2 sorbos.", color: "t-oro", clave: "ltg" }) + `<div class="fila-btn">${btn("nueva", "Nuevas tablillas", "b-sig xl full", "rotate-ccw")}</div>` + tabl;
    return cab + `<div class="fila-btn dos">${btn("cantar", "Cantar figura", "b-sig xl", "mic", { dis: st.salio.length >= F.length })}${btn("voz", "Leer el verso", "b-vidrio xl", "volume-2", { dis: ult == null })}</div><p class="info">Salieron ${st.salio.length} de ${F.length}.</p>` + tabl;
  },
  acc: {
    cantar(st) { const F = CARTAS.loteria.figuras, quedan = F.map((_, i) => i).filter(i => !st.salio.includes(i)); if (!quedan.length) return false; const k = elegir(quedan); st.salio.push(k); sfx("carta"); if (S.opt.voz) hablar(F[k].verso);
      const lineas = [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15], [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15], [0, 3, 12, 15]];
      const g = S.jug.find(j => lineas.some(l => l.every(p => st.salio.includes(st.t[j.id][p])))); if (g) { st.gan = g.n; S.jug.forEach(x => { if (x !== g) sumarSorbos(x, 2); }); particulas("fuegos"); sfx("win"); } },
    voz(st) { const F = CARTAS.loteria.figuras; hablar(F[st.salio[st.salio.length - 1]].verso); return false; },
    nueva(st) { Object.assign(st, JUEGO.loteria.inicio()); }
  }
});

/* ─── Juegos clásicos ─── */
registrar("clasicos", {
  reglas: ["Los juegos de siempre, con reglas claras para que nadie discuta.", "Abre cada uno para ver los pasos, el material y las variantes."], sinTurno: true,
  inicio: () => ({}),
  vista() { return CARTAS.clasicos.juegos.map(c => `<details class="acor"><summary>${esc(c.nombre)}<span class="chip">${esc(c.jugadores)}</span></summary><div class="acor-in"><p><b>Material:</b> ${esc(c.material)}</p><ol>${c.pasos.map(p => `<li>${esc(llenar(p, { yo: null }))}</li>`).join("")}</ol>${c.variantes.length ? `<p><b>Variantes:</b></p><ul>${c.variantes.map(v => `<li>${esc(llenar(v, { yo: null }))}</li>`).join("")}</ul>` : ""}</div></details>`).join(""); },
  acc: {}
});
