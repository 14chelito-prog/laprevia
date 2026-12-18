/* =====================================================================
   JUEGOS · 2. RETOS Y ÓRDENES
   Haz o toma · Cartas de acción · La Dictadura · El Pasante ·
   Subasta de secretos · Ruleta de castigos · Ch'alla del brindis
   ===================================================================== */
"use strict";
const PTS_NIV = { suave: 1, picante: 2, extremo: 3, hot: 4 };

/* ─── Haz o toma ─── */
registrar("haz", {
  reglas: ["Cada carta es un reto con puntos: lo haces y sumas, o tomas esos mismos sorbos y no sumas nada.", "Mientras más alto el nivel, más puntos vale cada reto.", "Gana el primero que llegue a la meta."],
  puntos: true, inicio: () => ({ c: null, meta: 10, gan: null }),
  vista(st) {
    const metas = `<div class="seg">${[10, 15, 25].map(m => `<button class="${st.meta === m ? "on" : ""}" data-act="meta" data-v="${m}">Meta ${m}</button>`).join("")}</div>`;
    const mc = marcador(j => `${j.pts || 0}/${st.meta}`, idxTurno());
    if (st.gan) return carta({ tipo: "¡Ganador!", txt: `${st.gan} gana con ${st.meta} puntos`, sub: "Premio: elige quién toma 1 seco o saca un cupón.", color: "t-oro", clave: "g" + st.gan }) + mc + `<div class="fila-btn">${btn("nueva", "Nueva partida", "b-sig xl full", "rotate-ccw")}</div>`;
    if (!st.c) return metas + vacia("¿Te atreves o tomas?", "Saca el primer reto", "Haz o toma") + mc + `<div class="fila-btn">${btn("sacar", "Sacar reto", "b-reto xl full", "flame")}</div>`;
    return carta({ tipo: `Haz (+${st.c.pts} pts) o toma ${sorbosTxt(st.c.pts)}`, txt: st.c.txt, nivel: st.c.n, color: "t-reto", quien: "Para " + turnoJ().n, clave: st.c.txt }) +
      `<div class="fila-btn dos">${btn("hago", "Lo hago (+" + st.c.pts + ")", "b-ok xl", "check")}${btn("tomo", "Tomo " + sorbosTxt(st.c.pts), "b-no xl", "beer")}</div>` + mc;
  },
  acc: {
    meta(st, m) { st.meta = +m; }, nueva(st) { S.jug.forEach(j => j.pts = 0); guardar(); st.gan = null; st.c = null; },
    sacar(st) { const n = nivelActual(); st.c = { n, pts: PTS_NIV[n], txt: llenar(sacarVR("r", n)) }; sfx("carta"); },
    hago(st) { const j = turnoJ(); sumarPts(j, st.c.pts); marcar(j, true); sfx("ok"); if (j.pts >= st.meta) { st.gan = j.n; st.c = null; particulas("fuegos"); sfx("win"); return; } siguienteTurno(); this.sacar(st); },
    tomo(st) { const j = turnoJ(); sumarSorbos(j, st.c.pts); marcar(j, false); sfx("no"); siguienteTurno(); this.sacar(st); }
  }
});

/* ─── Cartas de acción ─── */
registrar("cartas", {
  reglas: ["Cada carta puede ser una regla (dura hasta la siguiente regla), un brindis, algo para todos, un duelo o una frase de la mesa.", "En Extremo y Hot +18 se suman cartas atrevidas.", "Si alguien no cumple, toma según el nivel."],
  inicio: () => ({ c: null, regla: null }),
  vista(st) {
    const r = st.regla ? `<div class="ley">${ico("scroll")} <b>Regla vigente:</b> ${esc(st.regla)}</div>` : "";
    if (!st.c) return r + vacia("La carta manda y la mesa obedece", "Saca una carta", "Cartas de acción") + `<div class="fila-btn">${btn("sacar", "Sacar carta", "b-sig xl full", "layers")}</div>`;
    return r + carta({ tipo: st.c.tipo, txt: st.c.txt, nivel: nivelActual(), color: /regla/i.test(st.c.tipo) ? "t-vio" : /brindis/i.test(st.c.tipo) ? "t-oro" : /duelo/i.test(st.c.tipo) ? "t-reto" : "t-lima", quien: "Saca " + turnoJ().n, clave: st.c.txt }) +
      `<div class="fila-btn dos">${btn("no", "Alguien no cumplió", "b-no", "circle-x")}${btn("sacar", "Siguiente carta", "b-sig", "layers")}</div>`;
  },
  acc: {
    sacar(st) { if (st.c) siguienteTurno(); const pool = porNivel(CARTAS.cartas).concat(mazoCustom("accion").map(t => ({ tipo: "Tu carta", texto: t }))); const a = sacar("acc-" + nivelActual(), pool); st.c = { tipo: a.tipo, txt: llenar(a.texto) }; if (/regla/i.test(a.tipo)) st.regla = st.c.txt; sfx("carta"); if (S.opt.voz) hablar(st.c.txt); },
    no(st) { toast(`El que no cumplió ${castigoTexto()}.`); return false; }
  }
});

/* ─── La Dictadura ─── */
registrar("dictadura", {
  reglas: ["El celular manda y nadie discute: cada orden se cumple al toque.", "De vez en cuando sale una <b>ley</b> que dura 5 órdenes.", "El que no obedece toma según el nivel."], sinTurno: true,
  inicio: () => ({ c: null, leyes: [] }),
  vista(st) {
    const l = st.leyes.map(x => `<div class="ley">${ico("scroll")} ${esc(x.t)} <small>(quedan ${x.n})</small></div>`).join("");
    if (!st.c) return l + vacia("El celular manda", "Toca para la primera orden", "La Dictadura") + `<div class="fila-btn">${btn("orden", "Siguiente orden", "b-reto xl full", "crown")}</div>`;
    return l + carta({ tipo: st.c.ley ? "Nueva ley" : "Orden", txt: st.c.txt, nivel: st.c.ley ? "" : nivelActual(), color: st.c.ley ? "t-oro" : "t-reto", sub: st.c.ley ? "Dura 5 órdenes" : "", clave: st.c.txt }) + `<div class="fila-btn">${btn("orden", "Siguiente orden", "b-reto xl full", "crown")}</div>`;
  },
  acc: { orden(st) { st.leyes.forEach(x => x.n--); st.leyes = st.leyes.filter(x => x.n > 0);
    if (!rnd(6) && st.leyes.length < 2) { const t = llenar(sacar("leyes", CARTAS.dictadura.leyes)); st.leyes.push({ t, n: 5 }); st.c = { ley: true, txt: t }; sfx("waska"); return; }
    st.c = { txt: llenar(sacar("dict-" + nivelActual(), porNivel(CARTAS.dictadura))) }; sfx("carta"); if (S.opt.voz) hablar(st.c.txt); } }
});

/* ─── El Pasante ─── */
registrar("pasante", {
  reglas: ["El pasante de la ronda manda: saca mandatos y la mesa obedece.", "Después de 6 mandatos entrega el cargo al siguiente con una ch'alla.", "El que no obedece toma según el nivel."], sinTurno: true,
  inicio: () => ({ pas: 0, n: 0, c: null, entrega: null }),
  vista(st) {
    const p = S.jug[st.pas % nJug()] || FANTASMA;
    const cab = `<div class="panel" style="display:flex;align-items:center;gap:12px">${avatarHTML(p, "")}<div><small class="chip">${ico("crown")} Pasante</small><div style="font:800 20px var(--f-tit);margin-top:4px">${esc(p.n)}</div></div><div style="margin-left:auto" class="chip">Mandato ${st.n}/6</div></div>`;
    if (st.entrega) return cab + carta({ tipo: "Cambio de pasante", txt: st.entrega, color: "t-oro", clave: "ent" + st.pas }) + `<div class="fila-btn">${btn("sig", "Siguiente pasante", "b-sig xl full", "crown")}</div>`;
    return cab + (st.c ? carta({ tipo: "Mandato del pasante", txt: st.c, nivel: nivelActual(), color: "t-naranja", sub: "Lo ordena " + p.n, clave: st.c }) : vacia("El pasante manda, la mesa obedece", `${p.n}, saca tu primer mandato`)) +
      `<div class="fila-btn dos">${btn("mandato", "Mandato del pasante", "b-reto", "crown", { dis: st.n >= 6 })}${btn("entregar", "Entregar el cargo", "b-sig", "party-popper")}</div>`;
  },
  acc: {
    mandato(st) { if (st.n >= 6) return false; st.n++; st.c = llenar(sacar("pas-" + nivelActual(), porNivel(CARTAS.pasante)), { yo: S.jug[st.pas % nJug()] }); sfx("carta"); },
    entregar(st) { const p = S.jug[st.pas % nJug()], q = S.jug[(st.pas + 1) % nJug()]; st.entrega = llenar(elegir(CARTAS.pasante.cambio), { yo: p, otro: q }) + ` ${q.n} es el nuevo pasante.`; sfx("win"); particulas("confeti", 80); },
    sig(st) { st.pas = (st.pas + 1) % nJug(); st.n = 0; st.c = null; st.entrega = null; }
  }
});

/* ─── Subasta de secretos ─── */
registrar("subasta", {
  reglas: ["Cada jugador empieza con 10 fichas.", "Se subasta un secreto o reto: todos pujan fichas para ganarlo.", "El que más puja paga sus fichas y elige a quién obligar. Esa persona lo cumple o toma 3 sorbos."],
  todos: true, sinTurno: true,
  inicio: () => ({ f: {}, ap: {}, obj: null, fase: "puja", gan: null, vic: null }),
  vista(st) {
    S.jug.forEach(j => { if (st.f[j.id] == null) st.f[j.id] = 10; if (st.ap[j.id] == null) st.ap[j.id] = 0; });
    if (!st.obj) st.obj = llenar(sacar("sb-" + nivelActual(), porNivel(CARTAS.subasta)));
    const filas = S.jug.map((j, i) => `<div class="jug-item">${avatarHTML(j)}<b>${esc(j.n)} <small style="color:var(--tx3)">${st.f[j.id]} fichas</small></b>
      ${st.fase === "puja" ? `<button class="sx" data-act="menos" data-v="${i}">−</button><span class="chip" style="min-width:56px;justify-content:center">${st.ap[j.id]}</span><button class="sx m" data-act="mas" data-v="${i}">+</button>` : `<span class="chip">${st.ap[j.id]}</span>`}</div>`).join("");
    if (st.fase === "puja") return carta({ tipo: "Se subasta", txt: st.obj, nivel: nivelActual(), color: "t-oro", sub: "¿Cuánto vale este secreto? Pujen sus fichas.", clave: st.obj }) + `<div class="jug-lista">${filas}</div>` +
      `<div class="fila-btn dos">${btn("vendido", "¡Vendido!", "b-sig xl", "gavel")}${btn("otra", "Otro objeto", "b-vidrio", "shuffle")}</div>`;
    const g = jugPorId(st.gan);
    if (st.fase === "victima") return carta({ tipo: "Ganó la subasta", txt: `${g.n} pagó ${st.ap[g.id]} fichas`, sub: "Elige a quién obligar: " + st.obj, color: "t-oro", clave: "vic" + st.gan }) +
      `<div class="lista-sel">${S.jug.filter(j => j.id !== g.id).map(j => `<button data-act="victima" data-v="${j.id}">${esc(j.n)}</button>`).join("")}</div>`;
    const v = jugPorId(st.vic);
    return carta({ tipo: `${g.n} obliga a ${v.n}`, txt: st.obj, color: "t-reto", sub: "Lo cumple o toma 3 sorbos.", clave: "cum" + st.vic + st.obj }) + `<div class="fila-btn dos">${btn("cumple", "Lo cumplió", "b-ok", "check")}${btn("tomo", "Toma 3 sorbos", "b-no", "beer")}</div>`;
  },
  acc: {
    mas(st, i, de) { const j = S.jug[+i]; if (!j || (de && de !== j.id)) return false; if (st.ap[j.id] < st.f[j.id]) st.ap[j.id]++; },
    menos(st, i, de) { const j = S.jug[+i]; if (!j || (de && de !== j.id)) return false; if (st.ap[j.id] > 0) st.ap[j.id]--; },
    otra(st) { st.obj = llenar(sacar("sb-" + nivelActual(), porNivel(CARTAS.subasta))); S.jug.forEach(j => st.ap[j.id] = 0); },
    vendido(st) { const max = Math.max(...S.jug.map(j => st.ap[j.id] || 0)); if (!max) { toast("Nadie pujó todavía"); return false; } const g = elegir(S.jug.filter(j => st.ap[j.id] === max)); st.gan = g.id; st.f[g.id] -= max; st.fase = "victima"; sfx("win"); },
    victima(st, id) { st.vic = id; st.fase = "cumplir"; },
    cumple(st) { toast("¡Cumplido!"); this._sig(st); }, tomo(st) { sumarSorbos(jugPorId(st.vic), 3); sfx("no"); this._sig(st); },
    _sig(st) { st.obj = null; st.fase = "puja"; st.gan = st.vic = null; S.jug.forEach(j => st.ap[j.id] = 0); }
  }
});

/* ─── Ruleta de castigos ─── */
registrar("castigos", {
  reglas: ["¿Alguien no quiso cumplir? Que la ruleta decida su castigo.", "También sirve para el perdedor de cualquier juego.", "El nivel elige qué tan fuerte es el castigo."],
  inicio: () => ({ rot: 0, gir: false, c: null }),
  vista(st) {
    const segs = ["Castigo", "Reto", "Prenda", "Ridículo", "Sorbos", "Confiesa", "Baile", "Llamada"].map((t, i) => ({ t, c: PALETA[i] }));
    return ruedaHTML("ruedaCast", segs, st.rot, "CASTIGO") + (st.c && !st.gir ? carta({ tipo: "Castigo", txt: st.c, nivel: nivelActual(), color: "t-rojo", quien: "Para " + turnoJ().n, clave: st.c }) : st.gir ? `<p class="info">Girando…</p>` : "") +
      `<div class="fila-btn">${btn("girar", "Girar castigo", "b-reto xl full", "gavel", { dis: st.gir })}</div>`;
  },
  despues: dibujarRuedas,
  acc: { girar(st) { if (st.gir) return false; st.gir = true; st.rot = girarA(st.rot, rnd(8), 8); sfx("giro");
    const pool = porNivel(CARTAS.castigos).concat(aDistancia() ? CARTAS.castigos.distancia : []); const c = llenar(sacar("cast-" + nivelActual() + (aDistancia() ? "d" : ""), pool));
    alarma(Date.now() + 4300, st => { st.gir = false; st.c = c; sfx("bum"); temblor(); }); } }
});

/* ─── Ch'alla del brindis ─── */
registrar("challa", {
  reglas: ["Elige la ocasión o gira la ruleta del brindis.", "Quien tiene el turno lee el brindis en voz alta y todos brindan.", "Tradición: antes de tomar, un chorrito para la Pachamama."],
  inicio: () => ({ rot: 0, gir: false, k: null, b: null }),
  vista(st) {
    const O = CARTAS.challa.ocasiones, segs = O.map((o, i) => ({ t: o.ocasion, c: PALETA[i % PALETA.length] }));
    return ruedaHTML("ruedaCh", segs, st.rot, "SALUD") +
      (st.b && !st.gir ? carta({ tipo: O[st.k].ocasion, txt: st.b, color: "t-oro", sub: elegir(CARTAS.challa.tradiciones), quien: "Lo dice " + turnoJ().n, clave: st.b }) : "") +
      `<div class="fila-btn dos">${btn("girar", "Girar brindis", "b-sig xl", "wine", { dis: st.gir })}${btn("salud", "¡Salud!", "b-ok xl", "party-popper", { dis: !st.b || st.gir })}</div>
       <div class="lista-sel">${O.map((o, i) => `<button class="${st.k === i ? "on" : ""}" data-act="ocasion" data-v="${i}">${esc(o.ocasion)}</button>`).join("")}</div>`;
  },
  despues: dibujarRuedas,
  acc: {
    girar(st) { if (st.gir) return false; const O = CARTAS.challa.ocasiones, k = rnd(O.length); st.gir = true; st.rot = girarA(st.rot, k, O.length); sfx("giro"); alarma(Date.now() + 4300, st => { st.gir = false; st.k = k; st.b = llenar(elegir(O[k].brindis)); sfx("win"); }); },
    ocasion(st, i) { st.k = +i; st.b = llenar(elegir(CARTAS.challa.ocasiones[st.k].brindis)); },
    salud(st) { particulas("fuegos"); sfx("win"); toast("¡Salud! ¡Jallalla!"); siguienteTurno(); st.b = null; }
  }
});
