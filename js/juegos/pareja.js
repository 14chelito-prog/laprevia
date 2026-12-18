/* =====================================================================
   JUEGOS · 7. EN PAREJA
   Preguntas de pareja · Conócete mejor · Juegos en pareja · 2 mentiras y
   1 verdad · Dado del amor · ¿Cuánto me conoces? · Doble sentido ·
   Revive la llama · Cupones · Reglas del placer · Fuego cruzado
   (El Tablero del amor usa el motor de tableros de azar.js)
   ===================================================================== */
"use strict";

/* ─── Preguntas de pareja ─── */
registrar("pareja", {
  reglas: ["Sin tragos obligatorios: son para hablar.", "Elijan una categoría y respondan los dos.", "Si alguien no quiere responder, toma 1 sorbo o regala un beso."],
  inicio: () => ({ cat: null, q: null }),
  vista(st) {
    const C = CARTAS.pareja.categorias, cats = `<div class="lista-sel">${Object.keys(C).filter(k => !/hot/i.test(k) || S.adulto || nivelActual() === "hot").map(k => `<button class="${st.cat === k ? "on" : ""}" data-act="cat" data-v="${esc(k)}">${esc(k)}</button>`).join("")}</div>`;
    return cats + (st.q ? carta({ tipo: st.cat, txt: st.q, color: "t-rosa", sub: "Respondan los dos, sin apuro.", clave: st.q }) + `<div class="fila-btn dos">${btn("otra", "Nueva pregunta", "b-rosa xl", "message-circle")}${btn("pasar", "Pasar: beso o sorbo", "b-vidrio xl", "heart")}</div>`
      : vacia("Preguntas para conocerse un poquito más", "Elijan una categoría", "Preguntas de pareja"));
  },
  acc: { cat(st, k) { if (/hot/i.test(k) && !S.adulto) { pedir18(() => { st.cat = k; st.q = llenar(sacar("pq-" + k, CARTAS.pareja.categorias[k])); dibujar(); }); return false; } st.cat = k; st.q = llenar(sacar("pq-" + k, CARTAS.pareja.categorias[k])); sfx("carta"); },
    otra(st) { siguienteTurno(); st.q = llenar(sacar("pq-" + st.cat, CARTAS.pareja.categorias[st.cat])); sfx("carta"); }, pasar(st) { toast("Paga con un beso o 1 sorbo 💛"); this.otra(st); } }
});

/* ─── Conócete mejor (preguntas y test) ─── */
registrar("conocete", {
  reglas: ["Preguntas para conocer de verdad a tu pareja: salen una por una y no se repiten hasta terminar el mazo.", "Respondan los dos y escuchen sin juzgar. Si alguien no quiere responder, paga con un beso o un sorbo.", "<b>Test de pareja</b>: uno elige su respuesta en secreto y el otro intenta adivinarla."],
  inicio: () => ({ modo: "preg", cat: null, hist: [], i: -1, t: 0, fase: "elige", r: null, a: null, pts: 0, hechas: 0 }),
  vista(st) {
    const C = CARTAS.conocete.categorias, modos = `<div class="seg"><button class="${st.modo === "preg" ? "on" : ""}" data-act="modo" data-v="preg">Preguntas</button><button class="${st.modo === "test" ? "on" : ""}" data-act="modo" data-v="test">Test de pareja</button></div>`;
    if (st.modo === "test") {
      const T = CARTAS.conocete.test, q = T[st.t % T.length], a = turnoJ(), b = vecino(1);
      const ops = (act, sel) => `<div class="opciones">${q[1].map((o, i) => `<button class="opcion ${sel === i ? "on" : ""}" data-act="${act}" data-v="${i}"><span class="let">${LETRAS[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>`;
      const mc = `<div class="marcador"><span>Aciertos: <b>${st.pts}</b> de ${st.hechas}</span></div>`;
      if (st.fase === "elige") return modos + secreto(a, carta({ tipo: "Responde en secreto", txt: q[0], color: "t-rosa", clave: "te" + st.t, extra: ops("mia", st.r) }), `Responder (${a.n})`) + `<p class="info">${esc(a.n)} responde en secreto. Después ${esc(b.n)} intenta adivinar.</p>` + mc;
      if (st.fase === "adivina") return modos + carta({ tipo: `${b.n}: ¿qué respondió ${a.n}?`, txt: q[0], color: "t-vio", clave: "ta" + st.t, extra: ops("adiv", null) }) + mc;
      const ok = st.a === st.r; return modos + carta({ tipo: ok ? "¡Se conocen!" : "Casi…", txt: `${a.n} respondió: «${q[1][st.r]}»`, sub: ok ? "Beso de premio." : `${b.n} dijo «${q[1][st.a]}». Paga con un beso o 1 sorbo.`, color: ok ? "t-lima" : "t-rojo", clave: "tr" + st.t }) + mc + `<div class="fila-btn">${btn("sigT", "Siguiente pregunta", "b-sig xl full", "chevron-right")}</div>`;
    }
    const cats = `<div class="lista-sel">${Object.entries(C).map(([k, v]) => `<button class="${st.cat === k ? "on" : ""}" data-act="cat" data-v="${esc(k)}">${esc(k)}${v.adultos ? " +18" : ""}</button>`).join("")}<button class="${st.cat === "*" ? "on" : ""}" data-act="cat" data-v="*">Todas</button></div>`;
    const q = st.hist[st.i];
    return modos + cats + (q ? carta({ tipo: q.c, txt: q.t, color: "t-rosa", sub: `Pregunta ${st.i + 1}`, clave: q.t }) : vacia("Cientos de preguntas para redescubrirse", "Elijan una categoría")) +
      (st.cat ? `<div class="fila-btn tres">${btn("ant", "Anterior", "b-vidrio", "chevron-left", { dis: st.i <= 0 })}${btn("sig", "Siguiente", "b-rosa", "chevron-right")}${btn("pasa", "Pasar", "b-vidrio", "heart")}</div>` : "");
  },
  acc: {
    modo(st, m) { st.modo = m; },
    cat(st, k) { const C = CARTAS.conocete.categorias; if (k !== "*" && C[k] && C[k].adultos && !S.adulto) { pedir18(() => { this.cat(st, k); dibujar(); }); return false; } st.cat = k; this.sig(st); },
    sig(st) { if (st.i < st.hist.length - 1) { st.i++; return; } const C = CARTAS.conocete.categorias; const ks = st.cat === "*" ? Object.keys(C).filter(k => !C[k].adultos || S.adulto) : [st.cat]; const k = elegir(ks); st.hist.push({ c: k, t: llenar(sacar("con-" + k, C[k].preguntas)) }); st.i = st.hist.length - 1; siguienteTurno(); sfx("carta"); },
    ant(st) { if (st.i > 0) st.i--; }, pasa(st) { toast("Pasar se paga con un beso o 1 sorbo"); this.sig(st); },
    mia(st, i, de) { if (de && de !== turnoJ().id) return false; st.r = +i; st.fase = "adivina"; sfx("ok"); },
    adiv(st, i) { st.a = +i; st.fase = "fin"; st.hechas++; if (st.a === st.r) { st.pts++; sfx("win"); particulas("confeti", 50); } else sfx("no"); },
    sigT(st) { st.t++; st.fase = "elige"; st.r = st.a = null; siguienteTurno(); }
  }
});

/* ─── Juegos en pareja ─── */
registrar("jpareja", {
  reglas: ["15 juegos para compartir con tu pareja, cada uno con sus reglas y ejemplos listos.", "Toca «Otro ejemplo» para sacar uno nuevo.", "En nivel Hot +18, los ejemplos se vuelven atrevidos."], sinTurno: true,
  inicio: () => ({ i: null, ej: null }),
  vista(st) {
    const J_ = CARTAS.jpareja.juegos;
    const lista = `<div class="lista-sel">${J_.map((g, i) => `<button class="${st.i === i ? "on" : ""}" data-act="juego" data-v="${i}">${esc(g.nombre)}</button>`).join("")}</div>`;
    if (st.i == null) return vacia("Juegos para dos, sin nadie que moleste", "Elijan un juego", "Juegos en pareja") + lista;
    const g = J_[st.i];
    return carta({ tipo: g.nombre, txt: st.ej || "", nivel: nivelActual(), color: "t-rosa", sub: "Material: " + g.material, clave: st.ej }) + pasos(g.pasos.map(esc)) + `<div class="fila-btn">${btn("ejemplo", "Otro ejemplo", "b-rosa xl full", "shuffle")}</div>` + lista;
  },
  acc: { juego(st, i) { st.i = +i; this.ejemplo(st); }, ejemplo(st) { const g = CARTAS.jpareja.juegos[st.i], hot = (nivelActual() === "hot" || nivelActual() === "extremo") && g.hot.length; st.ej = llenar(sacar("jp-" + st.i + (hot ? "h" : ""), hot ? g.hot : g.ejemplos)); sfx("carta"); } }
});

/* ─── 2 mentiras y 1 verdad ─── */
registrar("mentiras", {
  reglas: ["Quien tiene el turno dice tres frases sobre el tema que sale.", "Modo «2 mentiras y 1 verdad»: los demás buscan la verdad. Modo «2 verdades y 1 mentira»: buscan la mentira.", "Si te descubren, pagas el castigo del nivel. Si engañas a todos, los demás toman 1 sorbo."],
  inicio: () => ({ modo: "mentiras", t: null, fin: 0 }),
  vista(st) {
    const modos = `<div class="seg"><button class="${st.modo === "mentiras" ? "on" : ""}" data-act="modo" data-v="mentiras">2 mentiras y 1 verdad</button><button class="${st.modo === "verdades" ? "on" : ""}" data-act="modo" data-v="verdades">2 verdades y 1 mentira</button></div>`;
    if (!st.t) return modos + vacia("Tres frases, una trampa", `${turnoJ().n} saca un tema`, "2 mentiras y 1 verdad") + `<div class="fila-btn">${btn("tema", "Sacar tema", "b-rosa xl full", "message-circle")}</div>`;
    return modos + carta({ tipo: "Tema", txt: st.t.tema, nivel: nivelActual(), color: "t-rosa", quien: "Habla " + turnoJ().n, sub: "Ejemplo: " + elegir(st.t.ejemplos), clave: st.t.tema }) + (st.fin ? reloj(st.fin, 60) : "") +
      `<div class="fila-btn tres">${btn("pensar", "60 s para pensar", "b-vidrio", "timer")}${btn("pillado", "Me descubrieron", "b-no", "eye")}${btn("engane", "Los engañé", "b-ok", "sparkles")}</div><div class="fila-btn">${btn("tema", "Otro tema", "b-vidrio full", "shuffle")}</div>`;
  },
  acc: {
    modo(st, m) { st.modo = m; }, tema(st) { const t = sacar("dmv-" + nivelActual(), porNivel(CARTAS.mentiras)); st.t = { tema: t.tema, ejemplos: t.ejemplos.map(e => llenar(e)) }; st.fin = 0; sfx("carta"); },
    pensar(st) { st.fin = Date.now() + 60000; alarma(st.fin, () => { sfx("alarma"); toast("¡Tiempo! A decir las tres frases"); }); },
    pillado(st) { pararAlarmas(); const c = CARTAS.mentiras.castigo[nivelActual()] || castigoTexto(); toast(`${turnoJ().n} ${llenar(c)}.`, 6000); sumarSorbos(turnoJ(), castigoSorbos()); siguienteTurno(); st.t = null; sfx("no"); },
    engane(st) { pararAlarmas(); S.jug.forEach(j => { if (j !== turnoJ()) sumarSorbos(j, 1); }); toast("¡Los engañó a todos! Los demás toman 1 sorbo."); siguienteTurno(); st.t = null; sfx("win"); }
  }
});

/* ─── Dado del amor ─── */
registrar("dado", {
  reglas: ["Cuatro dados: acción, zona, tiempo y un extra.", "Quien tira cumple lo que sale con su pareja (si los dos quieren).", "En Suave y Picante son dados tiernos; en Extremo y Hot +18 se vuelven atrevidos."],
  inicio: () => ({ d: null, n: 0 }),
  vista(st) {
    const k = ["accion", "zona", "tiempo", "extra"], lbl = { accion: "Acción", zona: "Zona", tiempo: "Tiempo", extra: "Extra" };
    return (st.d ? `<div class="dados">${k.map(x => `<div class="dado texto rueda"><small>${lbl[x]}</small>${esc(st.d[x])}</div>`).join("")}</div>` + carta({ tipo: "Para " + turnoJ().n, txt: `${st.d.accion} · ${st.d.zona} · ${st.d.tiempo}`, sub: st.d.extra + ". Con " + (otroJug() || { n: "tu pareja" }).n + ", si los dos quieren.", color: "t-rosa", nivel: nivelActual(), clave: "dd" + st.n }) : vacia("Tira los dados y deja que el amor decida", "Una acción, un lugar y nada de quejas", "Dado del amor")) +
      `<div class="fila-btn">${btn("tirar", "Tirar dados", "b-rosa xl full", "dices")}</div>`;
  },
  acc: { tirar(st) { if (st.d) siguienteTurno(); const n = nivelActual(), D = n === "hot" || n === "extremo" ? CARTAS.dado.hot : CARTAS.dado.suave; st.d = { accion: elegir(D.accion), zona: elegir(D.zona), tiempo: elegir(D.tiempo), extra: elegir(D.extra) }; st.n++; sfx("dado"); vibrar(40); } }
});

/* ─── ¿Cuánto me conoces? ─── */
registrar("conoces", {
  reglas: ["Uno responde preguntas sobre el otro.", "Cada acierto suma 1 punto y cada fallo es 1 sorbo.", "A las 10 preguntas, quien tenga más puntos gana un cupón."], puntos: true,
  inicio: () => ({ q: null, n: 0 }),
  vista(st) {
    const o = vecino(1);
    if (st.n >= 10) { const g = S.jug.slice().sort((a, b) => (b.pts || 0) - (a.pts || 0))[0]; return carta({ tipo: "¡Ganador!", txt: `${g.n} gana con ${g.pts || 0} puntos`, sub: "Premio: un cupón (abre el juego Cupones).", color: "t-oro", clave: "cg" }) + `<div class="fila-btn">${btn("nueva", "Jugar otra vez", "b-sig xl full", "rotate-ccw")}</div>`; }
    if (!st.q) return vacia("¿Cuánto me conoces? Ahora vamos a ver", "10 preguntas", "¿Cuánto me conoces?") + `<div class="fila-btn">${btn("sacar", "Empezar", "b-rosa xl full", "play")}</div>`;
    return carta({ tipo: `Pregunta ${st.n + 1} de 10`, txt: st.q, color: "t-rosa", quien: `${turnoJ().n} responde sobre ${o.n}`, clave: st.q }) + `<div class="fila-btn dos">${btn("ok", "Acertó (+1)", "b-ok xl", "check")}${btn("no", "Falló (1 sorbo)", "b-no xl", "circle-x")}</div>`;
  },
  acc: { sacar(st) { st.q = llenar(sacar("cn", CARTAS.conoces.preguntas), { otro: vecino(1) }); sfx("carta"); },
    ok(st) { sumarPts(turnoJ(), 1); sfx("ok"); st.n++; siguienteTurno(); this.sacar(st); }, no(st) { sumarSorbos(turnoJ(), 1); sfx("no"); st.n++; siguienteTurno(); this.sacar(st); },
    nueva(st) { S.jug.forEach(j => j.pts = 0); guardar(); st.n = 0; st.q = null; } }
});

/* ─── Doble sentido ─── */
registrar("doble", {
  reglas: ["Preguntas divertidas, curiosas y con doble sentido.", "Quien tiene el turno lee la pregunta y otro jugador responde.", "Si responde mal (o la respuesta no convence a nadie), toma 2 sorbos."],
  inicio: () => ({ q: null, o: null }),
  vista(st) {
    if (!st.q) return vacia("Suena mal, pero no es lo que piensas… ¿o sí?", "Saca una pregunta", "Doble sentido") + `<div class="fila-btn">${btn("sacar", "Sacar pregunta", "b-rosa xl full", "message-circle")}</div>`;
    return carta({ tipo: "Doble sentido", txt: st.q, color: "t-rosa", quien: `Lee ${turnoJ().n} · responde ${st.o}`, clave: st.q }) + `<div class="fila-btn dos">${btn("bien", "Respondió bien", "b-ok xl", "check")}${btn("mal", "Respondió mal", "b-no xl", "circle-x")}</div>`;
  },
  acc: { sacar(st) { if (st.q) siguienteTurno(); const o = otroJug() || turnoJ(); st.o = o.n; st.q = llenar(sacar("doble", CARTAS.doble.preguntas), { otro: o }); sfx("carta"); },
    bien(st) { sfx("ok"); this.sacar(st); }, mal(st) { const o = S.jug.find(j => j.n === st.o); sumarSorbos(o, 2); sfx("no"); temblor(); toast(`${st.o} toma 2 sorbos`); this.sacar(st); } }
});

/* ─── Revive la llama ─── */
registrar("llama", {
  reglas: ["Cartas de acciones, preguntas y actividades para hacer las paces, volver a confiar, conocerse más y reencender la chispa.", "Aquí no se toma: se conversa, se abraza y se juega.", "La <b>Ruta para abuenarse</b> los guía paso a paso, con tiempos sugeridos. Al final pueden guardar sus acuerdos."], sinTurno: true,
  inicio: () => ({ k: null, c: null, ruta: -1, fin: 0, verMazos: false, acuerdos: ls.get("c2_acuerdos", []) }),
  vista(st) {
    const L = CARTAS.llama;
    if (st.ruta >= 0) { const p = L.ruta[st.ruta]; return carta({ tipo: `Paso ${st.ruta + 1} de ${L.ruta.length} · ${p[0]}`, txt: llenar(p[1]), color: "t-lima", sub: `Tiempo sugerido: ${p[2] >= 60 ? Math.round(p[2] / 60) + " min" : p[2] + " s"}`, clave: "ll" + st.ruta }) + (st.fin ? reloj(st.fin, p[2]) : "") +
      `<div class="fila-btn tres">${btn("tiempo", "Empezar tiempo", "b-vidrio", "timer")}${btn("paso", st.ruta + 1 < L.ruta.length ? "Siguiente paso" : "Terminar", "b-sig", "chevron-right")}${btn("salir", "Salir de la ruta", "b-fant", "x")}</div>`; }
    /* Los mazos van guardados en un botón: al tocarlo se despliegan */
    const actual = st.k && L.mazos[st.k];
    const mz = `<button class="mazo-sel ${st.verMazos ? "abierto" : ""}" type="button" data-act="verMazos" aria-expanded="${st.verMazos}">${ico("layers")}<span><small>Mazo</small>${esc(actual ? actual.nombre : "Elegir un mazo")}</span>${ico("chevron-down")}</button>` +
      (st.verMazos ? `<div class="lista-sel">${Object.entries(L.mazos).map(([k, v]) => `<button class="${st.k === k ? "on" : ""}" data-act="mazo" data-v="${k}">${esc(v.nombre)}<br><small>${esc(v.para)}</small></button>`).join("")}</div>` : "");
    const ac = st.acuerdos.length ? `<div class="panel"><h3>Nuestros acuerdos</h3><ul>${st.acuerdos.map((a, i) => `<li>${esc(a)} <button class="chip" data-act="borrarAc" data-v="${i}">${ico("x")}</button></li>`).join("")}</ul></div>` : "";
    return (st.c ? carta({ tipo: st.c[0], txt: st.c[1], color: "t-lima", sub: L.mazos[st.k].nombre, clave: st.c[1] }) : vacia("Lo que se cuida, vuelve a encenderse", "Elijan un mazo o sigan la ruta")) +
      (st.c ? `<div class="fila-btn">${btn("sig", "Siguiente carta", "b-sig xl full", "chevron-right")}</div>` : "") + mz +
      `<div class="fila-btn dos">${btn("azar", "Carta al azar", "b-ok", "shuffle")}${btn("ruta", "Ruta para abuenarse", "b-vio", "hand-heart")}</div>
       <div class="panel"><label class="campo"><span>Guardar un acuerdo</span><input id="llAc" maxlength="160" placeholder="Ej. Hablar antes de dormir enojados"></label>${btn("acuerdo", "Guardar en nuestros acuerdos", "b-vidrio full", "scroll", { input: "#llAc" })}</div>` + ac;
  },
  acc: {
    mazo(st, k) { if (!CARTAS.llama.mazos[k]) return false; st.k = k; st.verMazos = false; const c = sacar("ll-" + k, CARTAS.llama.mazos[k].cartas); st.c = [c[0], llenar(c[1])]; sfx("carta"); },
    sig(st) { if (st.k) this.mazo(st, st.k); else this.azar(st); },
    verMazos(st) { st.verMazos = !st.verMazos; },
    azar(st) { this.mazo(st, elegir(Object.keys(CARTAS.llama.mazos))); },
    ruta(st) { st.ruta = 0; st.fin = 0; }, salir(st) { pararAlarmas(); st.ruta = -1; },
    tiempo(st) { st.fin = Date.now() + CARTAS.llama.ruta[st.ruta][2] * 1000; alarma(st.fin, () => { sfx("ok"); toast("Tiempo cumplido. Cuando estén listos, sigan."); }); },
    paso(st) { pararAlarmas(); st.fin = 0; st.ruta++; if (st.ruta >= CARTAS.llama.ruta.length) { st.ruta = -1; sfx("win"); particulas("confeti", 70); toast("Lo lograron. Guarden su acuerdo abajo.", 4000); } },
    acuerdo(st, v) { st.acuerdos.push(String(v).slice(0, 160)); ls.set("c2_acuerdos", st.acuerdos); sfx("ok"); },
    borrarAc(st, i) { st.acuerdos.splice(+i, 1); ls.set("c2_acuerdos", st.acuerdos); }
  }
});

/* ─── Cupones ─── */
registrar("cupones", {
  reglas: ["El ganador de cualquier juego (Haz o toma, Tablero, ¿Cuánto me conoces?) saca un cupón.", "El otro tiene que cumplirlo antes de una semana.", "Hagan captura de pantalla para no olvidarlo."],
  inicio: () => ({ c: null, n: 0 }),
  vista(st) {
    return (st.c ? `<div class="carta t-oro anim" data-clave="cup${st.n}" style="border-style:dashed;border-width:2px"><i class="esq a"></i><i class="esq b"></i><i class="esq c"></i><i class="esq d"></i><div class="c-head"><span class="c-tipo">Cupón válido por</span></div><div class="c-txt">${esc(st.c)}</div><div class="c-sub">Para ${esc(turnoJ().n)} · vence en 7 días · ${new Date(Date.now() + 7 * 864e5).toLocaleDateString("es-BO")}</div></div>`
      : vacia("Vale por un mimo, sin fecha de vencimiento", "Saca un cupón para el ganador", "Cupones")) + `<div class="fila-btn">${btn("sacar", "Sacar cupón", "b-sig xl full", "gift")}</div>`;
  },
  acc: { sacar(st) { st.c = llenar(sacar("cup-" + nivelActual(), porNivel(CARTAS.cupones))); st.n++; sfx("win"); particulas("confeti", 60); } }
});

/* ─── Reglas del placer (+18) ─── */
registrar("placer", {
  reglas: ["Juego para adultos: confirmen que los dos quieren jugar.", "Cada regla dura 3 turnos. Pueden tener varias activas.", "Si una regla no les gusta, saquen una suave sin castigo."],
  inicio: () => ({ act: [], c: null }),
  vista(st) {
    const a = st.act.map((r, i) => `<div class="ley">${ico("flame")} ${esc(r.t)} <small>(quedan ${r.n} turnos)</small></div>`).join("");
    return a + (st.c ? carta({ tipo: "Nueva regla", txt: st.c, color: "t-rosa", nivel: "hot", sub: "Dura 3 turnos", clave: st.c }) : vacia("Reglas claras, noche larga", "Saquen la primera regla", "Reglas del placer")) +
      `<div class="fila-btn dos">${btn("sacar", "Sacar regla", "b-rosa xl", "flame")}${btn("suave", "Mejor no: una suave", "b-hielo xl", "heart")}</div><div class="fila-btn">${btn("turno", "Pasar turno", "b-vidrio full", "chevron-right")}</div>`;
  },
  acc: {
    sacar(st) { this._regla(st, CARTAS.placer.hot, "pl-h"); }, suave(st) { this._regla(st, CARTAS.placer.suave, "pl-s"); },
    _regla(st, pool, k) { st.c = llenar(sacar(k, pool)); st.act.push({ t: st.c, n: 3 }); sfx("carta"); },
    turno(st) { st.act.forEach(r => r.n--); st.act = st.act.filter(r => r.n > 0); siguienteTurno(); st.c = null; }
  }
});

/* ─── Fuego cruzado (+18) ─── */
registrar("fuego", {
  reglas: ["Juego para adultos: cartas atrevidas por turnos.", "Si no cumples, pagas el castigo de la carta o te quitas una prenda.", "Todo reto se cumple solo si la otra persona quiere."],
  inicio: () => ({ c: null }),
  vista(st) {
    if (!st.c) return vacia("Aquí la temperatura sube sola", "Saquen la primera carta", "Fuego cruzado") + `<div class="fila-btn">${btn("sacar", "Sacar carta", "b-reto xl full", "flame")}</div>`;
    return carta({ tipo: st.c.tipo, txt: st.c.txt, color: "t-rojo", nivel: "hot", quien: "Para " + turnoJ().n, sub: `Si no cumples: ${sorbosTxt(st.c.castigo)} o quítate ${elegir(CARTAS.fuego.prendas)}.`, clave: st.c.txt }) +
      `<div class="fila-btn dos">${btn("ok", "Cumplió", "b-ok xl", "check")}${btn("no", "No cumplió", "b-no xl", "circle-x")}</div><div class="fila-btn">${btn("suave", "Mejor no: otra más suave", "b-hielo full", "heart")}</div>`;
  },
  acc: { sacar(st) { const c = sacar("fuego", CARTAS.fuego.cartas); st.c = { tipo: c.tipo, txt: llenar(c.texto), castigo: Math.max(1, Math.min(4, +c.castigo || 2)) }; sfx("carta"); },
    ok(st) { resultado(st, true); this.sacar(st); }, no(st) { resultado(st, false, { sorbos: st.c.castigo }); this.sacar(st); },
    suave(st) { st.c = { tipo: "Más suave", txt: llenar(sacarVR("r", "picante", "pareja")), castigo: 2 }; toast("Carta más suave, sin castigo"); } }
});
