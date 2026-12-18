/* =====================================================================
   JUEGOS · 6. ADIVINA Y TRIVIA
   Trivia chupística · Preguntados Bolivia · Adivina con emojis ·
   Canta la canción · Frente a frente · Termómetro · Dibuja y adivina
   ===================================================================== */
"use strict";
const LETRAS = ["A", "B", "C", "D"];
/* Pregunta con opciones: q = [texto, [opciones], correcta]. Las opciones se mezclan. */
function prepararPregunta(q) { const orden = mezclar(q[1].map((_, i) => i)); return { txt: q[0], ops: orden.map(i => q[1][i]), ok: orden.indexOf(q[2]), resp: null, foto: 1 + rnd(2) }; }
/* fut: { cab } activa el estilo de fútbol (foto de cabecera y chip). */
function vistaPregunta(p, tipo, color, fut) {
  return carta({ tipo, txt: p.txt, color, skin: fut ? "futbol" : "", cab: fut && fut.cab, foto: p.foto, quien: "Responde " + turnoJ().n, clave: p.txt, extra:`<div class="opciones">${p.ops.map((o, i) => `<button class="opcion ${p.resp != null ? (i === p.ok ? "bien" : i === p.resp ? "mal" : "") : ""}" data-act="resp" data-v="${i}" ${p.resp != null ? "disabled" : ""}><span class="let">${LETRAS[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>`,
    sub: p.resp == null ? "Si aciertas, repartes 1 sorbo. Si fallas, lo tomas tú." : p.resp === p.ok ? "¡Correcto! Reparte 1 sorbo." : `Era «${p.ops[p.ok]}». Toma 1 sorbo.` });
}
function responder(p, i) { if (p.resp != null) return false; p.resp = +i; const j = turnoJ(); if (p.resp === p.ok) { marcar(j, true); sumarPts(j, 1); sfx("ok"); particulas("confeti", 50); } else { marcar(j, false); sumarSorbos(j, 1); sfx("no"); temblor(); } }

/* ─── Trivia chupística ─── */
registrar("trivia", {
  reglas: ["Preguntas de cultura general, de Bolivia y de tragos.", "Si aciertas, repartes 1 sorbo. Si fallas, lo tomas tú.", "La respuesta correcta cambia de lugar cada vez."], puntos: true,
  inicio: () => ({ p: null }),
  vista(st) { if (!st.p) return vacia("Demuestra que sabes algo más que brindar", `${CARTAS.trivia.preguntas.length} preguntas`, "Trivia") + `<div class="fila-btn">${btn("sacar", "Sacar pregunta", "b-verdad xl full", "circle-help")}</div>`;
    return vistaPregunta(st.p, "Trivia", "t-verdad") + (st.p.resp != null ? `<div class="fila-btn">${btn("sacar", "Siguiente pregunta", "b-sig xl full", "chevron-right")}</div>` : ""); },
  acc: { sacar(st) { if (st.p) siguienteTurno(); st.p = prepararPregunta(sacar("trivia", CARTAS.trivia.preguntas)); sfx("carta"); }, resp(st, i) { return responder(st.p, i); } }
});

/* ─── Trivia futbolera: solo fútbol, con tres niveles propios (Junior, Professional, Experto) ─── */
const FUT_NIVELES = [["junior", "Junior"], ["professional", "Professional"], ["experto", "Experto"]];
registrar("futbol", {
  reglas: ["Preguntas solo de fútbol: liga boliviana, las estrellas (Messi, Cristiano, Mbappé, Neymar, Ronaldinho) y selecciones del mundo.", "Elige el nivel arriba: Junior, Professional o Experto.", "Si aciertas, repartes 1 sorbo. Si fallas, lo tomas tú."], puntos: true, libres: ["nivelF"],
  inicio: () => ({ p: null, lv: "junior" }),
  vista(st) {
    const nom = (FUT_NIVELES.find(n => n[0] === st.lv) || FUT_NIVELES[0])[1];
    const niveles = `<div class="seg" role="tablist">${FUT_NIVELES.map(([v, l]) => `<button class="${st.lv === v ? "on" : ""}" data-act="nivelF" data-v="${v}">${l}</button>`).join("")}</div>`;
    if (!st.p) return niveles + vacia("Fútbol sin excusas", `Nivel ${nom} · ${CARTAS.futbol[st.lv].length} preguntas`, "Trivia futbolera") + `<div class="fila-btn">${btn("sacar", "Sacar pregunta", "b-verdad xl full", "circle-help")}</div>`;
    return niveles + vistaPregunta(st.p, "Fútbol · " + nom, "t-verdad", { cab: "Pregunta de fútbol" }) + (st.p.resp != null ? `<div class="fila-btn">${btn("sacar", "Siguiente pregunta", "b-sig xl full", "chevron-right")}</div>` : "");
  },
  acc: {
    sacar(st) { if (st.p) siguienteTurno(); st.p = prepararPregunta(sacar("futbol-" + st.lv, CARTAS.futbol[st.lv])); sfx("carta"); },
    nivelF(st, v) { if (!CARTAS.futbol[v] || v === st.lv) return false; st.lv = v; st.p = null; sfx("click"); },
    resp(st, i) { return responder(st.p, i); }
  }
});

/* ─── Preguntados Bolivia ─── */
registrar("preguntados", {
  reglas: ["Gira la ruleta: Folklore, Fútbol, Comida, Historia y geografía o Cultura.", "Responde la pregunta de esa categoría.", "Si aciertas, repartes 1 sorbo; si fallas, lo tomas. Gana el primero en acertar las 5 categorías."], puntos: true,
  inicio: () => ({ rot: 0, gir: false, k: null, p: null, logros: {} }),
  vista(st) {
    const C = CARTAS.preguntados, ks = Object.keys(C), segs = ks.map((k, i) => ({ t: C[k].nombre.split(" ")[0], c: PALETA[i * 2 % PALETA.length] }));
    const mc = marcador(j => ((st.logros[j.id] || []).length) + "/5", idxTurno());
    const g = S.jug.find(j => (st.logros[j.id] || []).length >= ks.length);
    if (g) return carta({ tipo: "¡Bolivianísimo!", txt: `${g.n} acertó las 5 categorías`, sub: "Elige quién toma 1 seco.", color: "t-oro", clave: "pbg" }) + mc + `<div class="fila-btn">${btn("nueva", "Nueva partida", "b-sig xl full", "rotate-ccw")}</div>`;
    return ruedaHTML("ruedaPB", segs, st.rot, "BOLIVIA") + (st.p && !st.gir ? vistaPregunta(st.p, C[st.k].nombre, "t-lima", st.k === "futbol" ? { cab: "Preguntados · Fútbol" } : null) : "") + mc +
      `<div class="fila-btn">${!st.p || st.p.resp != null ? btn("girar", "Girar · " + esc(turnoJ().n), "b-ok xl full", "refresh-cw", { dis: st.gir }) : ""}</div>`;
  },
  despues: dibujarRuedas,
  acc: {
    girar(st) { if (st.gir) return false; if (st.p) siguienteTurno(); const ks = Object.keys(CARTAS.preguntados), k = rnd(ks.length); st.gir = true; st.p = null; st.rot = girarA(st.rot, k, ks.length); sfx("giro");
      alarma(Date.now() + 4300, s => { s.gir = false; s.k = ks[k]; s.p = prepararPregunta(sacar("pb-" + ks[k], CARTAS.preguntados[ks[k]].preguntas)); sfx("carta"); }); },
    resp(st, i) { const r = responder(st.p, i); if (r === false) return false; if (st.p.resp === st.p.ok) { const j = turnoJ(), l = st.logros[j.id] = st.logros[j.id] || []; if (!l.includes(st.k)) l.push(st.k); } },
    nueva(st) { st.logros = {}; st.p = null; }
  }
});

/* ─── Adivina con emojis ─── */
registrar("emojis", {
  reglas: ["Lee los emojis y adivina la película o la serie.", "Hay 30 segundos. El primero que acierta reparte 1 sorbo.", "Si nadie acierta, toma quien tiene el turno."],
  inicio: () => ({ e: null, fin: 0, ver: false }),
  vista(st) {
    if (!st.e) return vacia("Adivina la película antes de que se acabe tu sorbo", `${CARTAS.emojis.acertijos.length} acertijos`, "Emojis") + `<div class="fila-btn">${btn("sacar", "Sacar acertijo", "b-sig xl full", "clapperboard")}</div>`;
    return carta({ tipo: st.ver ? "Era…" : "¿Qué película o serie es?", txt: st.ver ? st.e[1] : st.e[0], grande: !st.ver, color: "t-naranja", sub: st.ver ? st.e[2] : "Pista: " + st.e[2], clave: st.e[0] + st.ver }) + (st.fin && !st.ver ? reloj(st.fin, 30) : "") +
      (st.ver ? `<div class="fila-btn">${btn("sacar", "Siguiente", "b-sig xl full", "chevron-right")}</div>` : `<div class="fila-btn tres">${btn("acerto", "Alguien acertó", "b-ok", "check")}${btn("nadie", "Nadie acertó", "b-no", "circle-x")}${btn("ver", "Ver respuesta", "b-vidrio", "eye")}</div>`);
  },
  acc: {
    sacar(st) { if (st.e) siguienteTurno(); st.e = sacar("emo", CARTAS.emojis.acertijos); st.ver = false; st.fin = Date.now() + 30000; alarma(st.fin, s => { sfx("alarma"); s.ver = true; }); sfx("carta"); },
    acerto(st) { pararAlarmas(); st.ver = true; sfx("ok"); toast("¡Bien! El que acertó reparte 1 sorbo"); }, nadie(st) { pararAlarmas(); st.ver = true; sumarSorbos(turnoJ(), 1); sfx("no"); }, ver(st) { pararAlarmas(); st.ver = true; }
  }
});

/* ─── Canta la canción ─── */
registrar("canta", {
  reglas: ["Sale una canción famosa descrita en español formal (sin la letra). Una voz robot la puede leer muy seria.", "El primero que adivine y cante el coro gana y reparte 2 sorbos.", "Si nadie adivina, toma quien leyó."],
  inicio: () => ({ c: null, ver: false }),
  vista(st) {
    if (!st.c) return vacia("Afinen la garganta, que hoy hay concierto", "Saca una canción", "Canta la canción") + `<div class="fila-btn">${btn("sacar", "Sacar canción", "b-rosa xl full", "music")}</div>`;
    return carta({ tipo: st.ver ? "Era…" : "Descripción formal", txt: st.ver ? st.c[1] : st.c[0], color: st.ver ? "t-lima" : "t-vio", sub: st.ver ? "De: " + st.c[2] + ". ¡Ahora a cantarla!" : "Lee " + turnoJ().n, clave: st.c[0] + st.ver }) +
      (st.ver ? `<div class="fila-btn dos">${btn("gano", "Alguien la cantó", "b-ok", "check")}${btn("nadie", "Nadie la sacó", "b-no", "circle-x")}</div>` : `<div class="fila-btn dos">${btn("voz", "Voz robot", "b-vio xl", "volume-2")}${btn("ver", "Revelar", "b-sig xl", "eye")}</div>`);
  },
  acc: { sacar(st) { if (st.c) siguienteTurno(); st.c = sacar("canta", CARTAS.canta.canciones); st.ver = false; sfx("carta"); }, voz(st) { hablar(st.c[0], true); return false; }, ver(st) { st.ver = true; sfx("win"); },
    gano(st) { toast("¡Grande! Reparte 2 sorbos"); this.sacar(st); }, nadie(st) { sumarSorbos(turnoJ(), 1); toast(`${turnoJ().n} toma 1 sorbo`); this.sacar(st); } }
});

/* ─── Frente a frente ─── */
registrar("frente", {
  reglas: ["Quien tiene el turno se pone el celular en la frente, con la pantalla hacia los demás.", "Los demás dan pistas sin decir la palabra. Cuando adivine, toquen «Adivinó»; si no sale, «Pasar».", "Tienes 60 segundos. Por cada palabra pasada tomas 1 sorbo al final."],
  inicio: () => ({ cat: null, pal: null, fin: 0, ok: 0, pas: 0, res: null }),
  vista(st) {
    const C = CARTAS.frente.categorias, j = turnoJ();
    const cats = `<div class="lista-sel">${Object.keys(C).map(k => `<button class="${st.cat === k ? "on" : ""}" data-act="cat" data-v="${esc(k)}">${esc(k)}</button>`).join("")}</div>`;
    if (st.res) return carta({ tipo: "¡Tiempo!", txt: `${st.res.n} adivinó ${st.res.ok}`, sub: st.res.pas ? `Pasó ${st.res.pas}: toma ${sorbosTxt(Math.min(4, st.res.pas))}.` : "¡Sin pasar ninguna!", color: "t-oro", clave: "fr" + st.res.n + st.res.ok }) + cats + `<div class="fila-btn">${btn("empezar", "Siguiente jugador", "b-sig xl full", "play")}</div>`;
    if (!st.pal) return vacia("Celular en la frente y a adivinar", st.cat ? `Categoría: ${st.cat}. ${j.n} se pone el celular en la frente.` : "Elige una categoría", "Frente a frente") + cats + (st.cat ? `<div class="fila-btn">${btn("empezar", "Empezar 60 s", "b-reto xl full", "play")}</div>` : "");
    const card = carta({ tipo: st.cat, txt: st.pal, grande: true, color: "t-naranja", clave: "fp" + st.pal });
    const ver = aDistancia() ? S.jug.filter(x => x !== j).map(x => secreto(x, card, "Ver la palabra")).join("") + `<p class="info">${esc(j.n)}: tus amigos ven la palabra en su celular. ¡Adivina!</p>` : card;
    return ver + reloj(st.fin, 60) + `<div class="marcador"><span>Adivinadas: <b>${st.ok}</b></span><span>Pasadas: <b>${st.pas}</b></span></div><div class="fila-btn dos">${btn("pasar", "Pasar", "b-no xl", "chevron-right")}${btn("ok", "Adivinó", "b-ok xl", "check")}</div>`;
  },
  acc: {
    cat(st, k) { st.cat = k; st.pal = null; st.res = null; },
    empezar(st) { if (st.res) { siguienteTurno(); st.res = null; } if (!st.cat) return false; st.ok = 0; st.pas = 0; st.pal = sacar("fr-" + st.cat, CARTAS.frente.categorias[st.cat]); st.fin = Date.now() + 60000; sfx("carta");
      alarma(st.fin, s => { const j = turnoJ(); if (s.pas) sumarSorbos(j, Math.min(4, s.pas)); s.res = { n: j.n, ok: s.ok, pas: s.pas }; s.pal = null; sfx("alarma"); vibrar(300); }); },
    ok(st) { if (!st.pal) return false; st.ok++; st.pal = sacar("fr-" + st.cat, CARTAS.frente.categorias[st.cat]); sfx("ok"); vibrar(40); },
    pasar(st) { if (!st.pal) return false; st.pas++; st.pal = sacar("fr-" + st.cat, CARTAS.frente.categorias[st.cat]); sfx("no"); }
  }
});
/* ─── Termómetro ─── */
registrar("termometro", {
  reglas: ["Sale una escala (por ejemplo: «Comida aburrida» → «Comida deliciosa»). Quien tiene el turno ve en secreto un número del 1 al 10.", "Da una pista (un ejemplo que esté en ese punto de la escala).", "El grupo elige el número. Si aciertan exacto, el que dio la pista reparte 3; si fallan por 1 o 2, toman 1 todos; si fallan por más, el que dio la pista toma 2 (mala pista)."],
  inicio: () => ({ e: null, x: 0, adiv: null }),
  vista(st) {
    const j = turnoJ();
    if (!st.e) return vacia("Del 1 al 10, ¿qué tan bien conoces a tu gente?", `${j.n} da la pista`, "Termómetro") + `<div class="fila-btn">${btn("sacar", "Sacar escala", "b-sig xl full", "thermometer")}</div>`;
    const esc_ = `<div class="panel"><div class="escala-pol"><span>1 · ${esc(st.e[0])}</span><span>${esc(st.e[1])} · 10</span></div><div class="escala" style="margin-top:10px">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<button style="--k:${n - 1}" class="${st.adiv === n ? "on" : ""}" data-act="elegir" data-v="${n}" ${st.adiv != null ? "disabled" : ""}>${n}</button>`).join("")}</div></div>`;
    if (st.adiv != null) { const d = Math.abs(st.adiv - st.x); return esc_ + carta({ tipo: d === 0 ? "¡Exacto!" : d <= 2 ? "Cerca" : "Lejos", txt: `Era el ${st.x}`, sub: d === 0 ? `${j.n} reparte 3 sorbos.` : d <= 2 ? `Toman 1 sorbo todos menos ${j.n}.` : `${j.n} toma 2 sorbos por mala pista.`, color: d === 0 ? "t-lima" : d <= 2 ? "t-oro" : "t-rojo", clave: "tm" + st.x + st.adiv }) + `<div class="fila-btn">${btn("sacar", "Siguiente escala", "b-sig xl full", "chevron-right")}</div>`; }
    return secreto(j, carta({ tipo: "Tu número secreto", txt: String(st.x), grande: true, color: "t-reto", sub: `Escala: ${st.e[0]} → ${st.e[1]}. Da una pista.`, clave: "tmx" + st.x }), "Ver mi número") + esc_ + `<p class="info">Escuchen la pista de ${esc(j.n)} y elijan el número.</p>`;
  },
  acc: {
    sacar(st) { if (st.e) siguienteTurno(); st.e = sacar("tm-" + nivelActual(), porNivel(CARTAS.termometro)); st.x = 1 + rnd(10); st.adiv = null; sfx("carta"); },
    elegir(st, n, de) { const j = turnoJ(); if (de && de === j.id) { toast("Tú das la pista: el grupo elige"); return false; } st.adiv = +n; const d = Math.abs(st.adiv - st.x);
      if (d > 2) sumarSorbos(j, 2); else if (d >= 1) S.jug.forEach(x => { if (x !== j) sumarSorbos(x, 1); }); sfx(d === 0 ? "win" : d <= 2 ? "ok" : "no"); }
  },
  libres: ["elegir"]
});

/* ─── Dibuja y adivina ─── */
const DB_COL = ["#18202c", "#ff2b5e", "#1b7cff", "#18b35a", "#ff9a1f"];
registrar("dibuja", {
  reglas: ["Quien tiene el turno ve en secreto una palabra y la dibuja en la pantalla (a distancia, todos ven el dibujo en vivo).", "Tienen 60 segundos para adivinar.", "Si adivinan, el dibujante y el que adivinó suman 1 punto. Si nadie adivina, el dibujante toma 2 sorbos."], puntos: true,
  inicio: () => ({ pal: null, trazos: [], fin: 0, col: 0, res: null }),
  vista(st) {
    const j = turnoJ();
    if (!st.pal) return (st.res ? carta({ tipo: st.res.ok ? "¡Adivinaron!" : "Nadie adivinó", txt: `Era «${st.res.pal}»`, color: st.res.ok ? "t-lima" : "t-rojo", clave: "dbr" + st.res.pal }) : vacia("Una línea vale más que mil gritos", `${j.n} dibuja`, "Dibuja y adivina")) + `<div class="fila-btn">${btn("sacar", "Sacar palabra y empezar", "b-cyan xl full", "brush")}</div>`;
    return secreto(j, carta({ tipo: "Dibuja", txt: st.pal, grande: true, color: "t-verdad", clave: "dbp" + st.pal }), "Ver la palabra") + reloj(st.fin, 60) +
      `<canvas class="lienzo" id="lienzo" width="800" height="600" data-trazos="${esc(JSON.stringify(st.trazos))}" data-dibujante="${esc(j.dev || "")}"></canvas>
       <div class="colores">${DB_COL.map((c, i) => `<button style="--cl:${c}" class="${st.col === i ? "on" : ""}" data-act="color" data-v="${i}" aria-label="Color"></button>`).join("")}</div>
       <div class="fila-btn tres">${btn("borrar", "Borrar", "b-vidrio sm", "trash-2")}${btn("deshacer", "Deshacer", "b-vidrio sm", "rotate-ccw")}${btn("color", "Color", "b-vidrio sm", "brush", { v: (st.col + 1) % DB_COL.length })}</div>
       <div class="panel"><h3>¿Quién adivinó?</h3><div class="lista-sel">${S.jug.filter(x => x !== j).map(x => `<button data-act="adivino" data-v="${x.id}">${esc(x.n)}</button>`).join("")}<button data-act="nadie">Nadie</button></div></div>`;
  },
  despues(raiz) {
    const c = $("#lienzo", raiz); if (!c) return; const x = c.getContext("2d"); let tr = []; try { tr = JSON.parse(c.dataset.trazos || "[]"); } catch (e) {}
    const pintar = t => { if (!t.p || t.p.length < 2) return; x.strokeStyle = DB_COL[t.c] || "#18202c"; x.lineWidth = 7; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); x.moveTo(t.p[0], t.p[1]); for (let i = 2; i < t.p.length; i += 2) x.lineTo(t.p[i], t.p[i + 1]); x.stroke(); };
    x.clearRect(0, 0, c.width, c.height); tr.forEach(pintar);
    const yoDibujo = !(window.NET && NET.sala) || c.dataset.dibujante === NET.yo || (!c.dataset.dibujante && NET.esAnfitrion());
    if (!yoDibujo) return; let act = null;
    const pt = e => { const r = c.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * c.width / r.width), Math.round((e.clientY - r.top) * c.height / r.height)]; };
    c.onpointerdown = e => { c.setPointerCapture(e.pointerId); const col = (M.st && M.st.col) || +(($(".colores .on", raiz) || {}).dataset || {}).v || 0; act = { c: col, p: pt(e) }; };
    c.onpointermove = e => { if (!act) return; const p = pt(e), n = act.p.length; if (Math.abs(p[0] - act.p[n - 2]) + Math.abs(p[1] - act.p[n - 1]) < 4) return; act.p.push(...p); pintar({ c: act.c, p: act.p.slice(-4) }); };
    c.onpointerup = c.onpointercancel = () => { if (!act) return; const t = act; act = null; if (t.p.length < 4) t.p.push(t.p[0] + 1, t.p[1] + 1); const v = JSON.stringify(t);
      if (window.NET && NET.esInvitado()) NET.enviar("trazo", v); else ejecutar("trazo", v); };
  },
  acc: {
    sacar(st) { if (st.res) siguienteTurno(); st.pal = sacar("db", CARTAS.dibuja.palabras); st.trazos = []; st.res = null; st.fin = Date.now() + 60000; sfx("carta");
      alarma(st.fin, s => { sumarSorbos(turnoJ(), 2); s.res = { ok: false, pal: s.pal }; s.pal = null; sfx("alarma"); }); },
    trazo(st, v) { try { const t = JSON.parse(v); if (Array.isArray(t.p) && t.p.length <= 4000) st.trazos.push({ c: +t.c || 0, p: t.p.map(n => Math.round(+n) || 0) }); } catch (e) { return false; } if (st.trazos.length > 160) st.trazos.shift(); },
    color(st, i) { st.col = +i; }, borrar(st) { st.trazos = []; }, deshacer(st) { st.trazos.pop(); },
    adivino(st, id) { pararAlarmas(); const g = jugPorId(id); sumarPts(turnoJ(), 1); if (g) sumarPts(g, 1); st.res = { ok: true, pal: st.pal }; st.pal = null; sfx("win"); particulas("confeti", 60); },
    nadie(st) { pararAlarmas(); sumarSorbos(turnoJ(), 2); st.res = { ok: false, pal: st.pal }; st.pal = null; sfx("no"); }
  }
});
