/* =====================================================================
   JUEGOS · 5. RÁPIDOS
   Minijuegos · 5 segundos · El impostor · Cultura chupística · La bomba ·
   Papa caliente · Maneras de… · Reflejos de previa · Karaoke reto
   ===================================================================== */
"use strict";
const MINIS_SIN_PANTALLA = [
  ["Duelo de miradas", "Mírense fijo sin reír ni parpadear. El primero que falle toma 1 sorbo."],
  ["Dibujo en la espalda", "Uno dibuja con el dedo en la espalda del otro una palabra o figura. Si la adivina, gana; si no, toma 1 sorbo."],
  ["Tararea la canción", "Tararea una canción sin letra. El otro tiene 3 intentos para adivinarla."],
  ["La galletita", "Pon una galleta en tu frente y llévala a la boca sin manos. Si se cae, toma 1 sorbo."],
  ["Hielo pasajero", "Pasen un hielo de boca a boca sin manos (solo parejas que quieran). Si se cae, toman los dos."],
  ["Oso dormilón", "Uno cierra los ojos y el otro le pone algo en la boca (comida o bebida). Si adivina qué es, gana."],
  ["Twister de la mesa", "Pon cuatro vasos en la mesa. Uno dice «mano derecha al vaso azul» y el otro obedece. Quien se cae, toma."]
];
/* ─── Minijuegos ─── */
registrar("mini", {
  reglas: ["Juegos cortos con temporizador: <b>Mímica</b>, <b>Palabra prohibida</b>, <b>Silla caliente</b> y <b>¿Qué prefieres?</b>.", "La palabra secreta solo la ve quien tiene el turno.", "Abajo hay minijuegos que no necesitan pantalla."],
  inicio: () => ({ m: null, c: null, fin: 0, pts: {} }),
  vista(st) {
    const j = turnoJ(), menu = `<div class="fila-btn">${[["mimica", "Mímica", "hand"], ["tabu", "Palabra prohibida", "ghost"], ["silla", "Silla caliente", "flame"], ["pref", "¿Qué prefieres?", "swords"]].map(([k, l, ic]) => btn("modo", l, st.m === k ? "b-sig sm" : "b-vidrio sm", ic, { v: k })).join("")}</div>`;
    const extra = `<div class="panel"><h3>Sin pantalla</h3><ul>${MINIS_SIN_PANTALLA.map(([n, d]) => `<li><b>${n}:</b> ${d}</li>`).join("")}</ul></div>`;
    if (!st.m) return vacia("Juegos cortitos para la mesa impaciente", "Elige un minijuego", "Minijuegos") + menu + extra;
    if (!st.c) return menu + vacia({ mimica: "Mímica", tabu: "Palabra prohibida", silla: "Silla caliente", pref: "¿Qué prefieres?" }[st.m], `Le toca a ${j.n}`) + `<div class="fila-btn">${btn("sacar", "Sacar y empezar", "b-reto xl full", "play")}</div>`;
    if (st.m === "pref") return menu + carta({ tipo: "¿Qué prefieres?", txt: st.c, nivel: nivelActual(), color: "t-hielo", sub: "A la cuenta de 3 todos responden. La minoría toma 1 sorbo.", clave: st.c }) + `<div class="fila-btn">${btn("sacar", "Siguiente pregunta", "b-sig xl full", "chevron-right")}</div>`;
    if (st.m === "silla") return menu + carta({ tipo: "Silla caliente", txt: `${j.n} está en la silla`, sub: "Durante 2 minutos todos le hacen preguntas. Si no responde una, toma 2 sorbos.", color: "t-reto", clave: "silla" + j.id }) + (st.fin ? reloj(st.fin, 120) : "") +
      `<div class="fila-btn tres">${btn("tiempo", "2 minutos", "b-vidrio", "timer", { v: 120 })}${btn("idea", "Idea de pregunta", "b-vio", "sparkles")}${btn("nores", "No respondió", "b-no", "circle-x")}</div>${st.idea ? `<div class="ley">${esc(st.idea)}</div>` : ""}<div class="fila-btn">${btn("sig", "Siguiente jugador", "b-sig full", "chevron-right")}</div>`;
    const sec = st.m === "tabu" ? carta({ tipo: "Palabra", txt: st.c.palabra, color: "t-reto", grande: true, sub: "Prohibido decir: " + st.c.prohibidas.join(", "), clave: "tb" + st.c.palabra }) : carta({ tipo: "Actúa sin hablar", txt: st.c, color: "t-vio", clave: "mm" + st.c });
    return menu + secreto(j, sec, "Ver la palabra secreta") + (st.fin ? reloj(st.fin, 60) : "") + `<div class="fila-btn dos">${btn("ok", "¡Adivinada!", "b-ok xl", "check")}${btn("mal", st.m === "tabu" ? "Dijo una prohibida" : "No la adivinaron", "b-no xl", "circle-x")}</div>` + marcador(x => st.pts[x.id] || 0, idxTurno());
  },
  acc: {
    modo(st, k) { st.m = k; st.c = null; st.fin = 0; pararAlarmas(); },
    sacar(st) { pararAlarmas(); const n = nivelActual(); st.idea = "";
      if (st.m === "mimica") st.c = sacar("mim", CARTAS.mini.mimica); else if (st.m === "tabu") st.c = sacar("tabu", CARTAS.mini.tabu); else if (st.m === "pref") st.c = llenar(sacar("pref-" + n, porNivel(CARTAS.mini.prefieres))); else st.c = "silla";
      if (st.m === "mimica" || st.m === "tabu") { st.fin = Date.now() + 60000; alarma(st.fin, s => { sfx("alarma"); toast(`¡Tiempo! ${turnoJ().n} toma 1 sorbo`); sumarSorbos(turnoJ(), 1); s.c = null; s.fin = 0; siguienteTurno(); }); } sfx("carta"); },
    ok(st) { pararAlarmas(); const j = turnoJ(); st.pts[j.id] = (st.pts[j.id] || 0) + 1; sfx("ok"); toast("¡Bien! El que adivinó reparte 1 sorbo"); st.c = null; st.fin = 0; siguienteTurno(); },
    mal(st) { pararAlarmas(); sumarSorbos(turnoJ(), 1); sfx("no"); st.c = null; st.fin = 0; siguienteTurno(); },
    tiempo(st, s) { st.fin = Date.now() + (+s) * 1000; alarma(st.fin, () => { sfx("alarma"); toast("¡Se acabó el tiempo de la silla!"); }); },
    idea(st) { st.idea = llenar(sacar("silla-q", CARTAS.mini.silla)); }, nores(st) { sumarSorbos(turnoJ(), 2); sfx("no"); toast(`${turnoJ().n} toma 2 sorbos`); },
    sig(st) { pararAlarmas(); siguienteTurno(); st.c = null; st.fin = 0; }
  }
});

/* ─── 5 segundos ─── */
registrar("cinco", {
  reglas: ["Lee la carta y responde las tres cosas antes de que se acabe el tiempo.", "Los nervios hacen que hasta lo más fácil se olvide.", "Si no llegas, tomas 2 sorbos."],
  inicio: () => ({ c: null, fin: 0, res: null }),
  vista(st) {
    if (!st.c) return vacia("Tres respuestas, cinco segundos", `${turnoJ().n}, ¿listo/a?`, "5 segundos") + `<div class="fila-btn">${btn("sacar", "Sacar y empezar", "b-reto xl full", "timer")}</div>`;
    return carta({ tipo: "5 segundos", txt: st.c, nivel: nivelActual(), color: "t-naranja", quien: "Responde " + turnoJ().n, clave: st.c }) + (st.fin ? reloj(st.fin, 5) : "") +
      `<div class="fila-btn dos">${btn("ok", "¡Lo logró!", "b-ok xl", "check")}${btn("no", "No llegó", "b-no xl", "circle-x")}</div>`;
  },
  acc: {
    sacar(st) { st.c = llenar(sacar("cinco-" + nivelActual(), porNivel(CARTAS.cinco))); st.fin = Date.now() + 5000; sfx("carta"); alarma(st.fin, () => { sfx("alarma"); vibrar(200); }); },
    ok(st) { pararAlarmas(); resultado(st, true); st.c = null; st.fin = 0; }, no(st) { pararAlarmas(); resultado(st, false, { sorbos: 2 }); st.c = null; st.fin = 0; }
  }
});

/* ─── El impostor ─── */
registrar("impostor", {
  reglas: ["Todos reciben la misma palabra secreta menos uno: el impostor.", "Por turnos, cada uno dice una sola palabra relacionada sin ser demasiado obvio.", "Después votan. Si atrapan al impostor, él toma 3 sorbos; si se equivocan, todos los demás toman 2."],
  sinTurno: true,
  inicio: () => ({ cat: null, pal: null, imp: null, fase: "", voto: null }),
  vista(st) {
    const C = CARTAS.impostor.categorias, cats = `<div class="lista-sel">${Object.keys(C).map(k => `<button class="${st.cat === k ? "on" : ""}" data-act="cat" data-v="${esc(k)}">${esc(k)}</button>`).join("")}<button data-act="cat" data-v="">Al azar</button></div>`;
    if (!st.pal) return vacia("Uno de ustedes no sabe de qué hablamos", "Elige una categoría", "El impostor") + cats;
    if (st.fase === "fin") { const imp = jugPorId(st.imp); const ok = st.voto === st.imp; return carta({ tipo: ok ? "¡Lo atraparon!" : "¡Se les escapó!", txt: `El impostor era ${imp.n}`, sub: `La palabra era «${st.pal}». ${ok ? imp.n + " toma 3 sorbos." : "Todos los demás toman 2 sorbos."}`, color: ok ? "t-lima" : "t-rojo", clave: "impf" }) + `<div class="fila-btn">${btn("otra", "Otra ronda", "b-sig xl full", "rotate-ccw")}</div>` + cats; }
    const secs = S.jug.map(j => secreto(j, j.id === st.imp ? carta({ tipo: "Eres el impostor", txt: "No sabes la palabra", sub: `Categoría: ${st.cat}. Disimula.`, color: "t-rojo", clave: "imp-" + j.id }) : carta({ tipo: "Tu palabra", txt: st.pal, grande: true, sub: `Categoría: ${st.cat}`, color: "t-verdad", clave: "pal-" + j.id }), "Ver mi palabra")).join("");
    return carta({ tipo: "Ronda de pistas", txt: `Empieza ${S.jug[st.empieza % nJug()].n}`, sub: "Cada uno dice una sola palabra. Luego voten.", color: "t-vio", clave: "imp-r" }) + secs + `<div class="panel"><h3>¿Quién es el impostor?</h3><div class="lista-sel">${S.jug.map(j => `<button data-act="votar" data-v="${j.id}">${esc(j.n)}</button>`).join("")}</div></div>`;
  },
  acc: {
    cat(st, k) { const C = CARTAS.impostor.categorias; k = k || elegir(Object.keys(C)); st.cat = k; st.pal = sacar("imp-" + k, C[k]); st.imp = elegir(S.jug).id; st.empieza = rnd(nJug()); st.fase = "pistas"; st.voto = null; sfx("carta"); },
    votar(st, id) { st.voto = id; st.fase = "fin"; const imp = jugPorId(st.imp); if (id === st.imp) { sumarSorbos(imp, 3); sfx("win"); } else { S.jug.forEach(j => { if (j !== imp) sumarSorbos(j, 2); }); sfx("no"); } },
    otra(st) { this.cat(st, st.cat); }
  }
});

/* ─── Cultura chupística ─── */
registrar("cultura", {
  reglas: ["Se canta con palmas: «Cultura chupística, cultura chupística, nombres de…» y se dice la categoría.", "Por turnos, cada uno nombra algo siguiendo el ritmo.", "Quien repite, se tranca o pierde el ritmo, toma 2 sorbos."],
  inicio: () => ({ c: null, fin: 0 }),
  vista(st) {
    if (!st.c) return vacia("Palmas arriba y cerebro despierto", "Saca una categoría", "Cultura chupística") + `<div class="fila-btn">${btn("sacar", "Nueva categoría", "b-sig xl full", "layers")}</div>`;
    return carta({ tipo: "Nombres de…", txt: st.c, color: "t-naranja", sub: `Empieza ${turnoJ().n}`, clave: st.c }) + (st.fin ? reloj(st.fin, 5) : "") +
      `<div class="fila-btn tres">${btn("turno", "Turno de 5 s", "b-vidrio", "timer")}${btn("tranco", "Se trancó", "b-no", "circle-x")}${btn("sacar", "Otra categoría", "b-sig", "layers")}</div>`;
  },
  acc: {
    sacar(st) { st.c = sacar("cult", CARTAS.cultura.categorias); st.fin = 0; sfx("carta"); },
    turno(st) { st.fin = Date.now() + 5000; alarma(st.fin, () => { sfx("alarma"); }); siguienteTurno(); },
    tranco(st) { pararAlarmas(); st.fin = 0; resultado(st, false, { sorbos: 2, siguiente: false }); }
  }
});

/* ─── La bomba / Papa caliente / Maneras de… : temporizador secreto ─── */
function juegoBomba(id, o) {
  registrar(id, {
    reglas: o.reglas,
    inicio: () => ({ c: null, fin: 0, pases: 0, bum: null }),
    vista(st) {
      const j = turnoJ();
      if (st.bum) return `<div class="mesa-botella" style="background:radial-gradient(circle,rgba(255,61,90,.5),transparent 70%);display:grid;place-items:center;border:0"><img src="img/juegos/${id}.webp" alt="" style="width:70%;aspect-ratio:1;object-fit:cover;border-radius:50%;filter:saturate(2) brightness(1.3);box-shadow:0 0 60px var(--red)"></div>` +
        carta({ tipo: "¡BUM!", txt: st.bum, color: "t-rojo", clave: "bum" + st.bum }) + `<div class="fila-btn">${btn("sacar", "Otra ronda", "b-sig xl full", "rotate-ccw")}</div>`;
      if (!st.c) return vacia(o.vacio, "Nadie sabe cuándo explota", o.tipo) + `<div class="fila-btn">${btn("sacar", "Empezar", "b-reto xl full", "play")}</div>`;
      return `<div class="mesa-botella mecha" style="display:grid;place-items:center;border:0"><img src="img/juegos/${id}.webp" alt="" class="mecha-img"></div>` +
        carta({ tipo: o.tipo, txt: st.c, color: "t-naranja", sub: o.sub(st), quien: `La tiene ${j.n}`, clave: st.c + st.pases }) +
        `<div class="fila-btn">${btn("pasar", "Ya respondí · ¡pasar!", "b-sig xl full", "chevron-right")}</div>`;
    },
    acc: {
      sacar(st) { st.c = llenar(o.mazo()); st.pases = 0; st.bum = null; const base = 22000 + rnd(28000) + Math.max(0, nJug() - 2) * 4000; st.fin = Date.now() + base; sfx("carta");
        alarma(st.fin, s => { const j = turnoJ(); const n = o.castigo(s); sumarSorbos(j, n.sorbos); s.bum = `Le explotó a ${j.n}: ${n.txt}`; s.c = null; sfx("bum"); temblor(); evento("¡BUM!", `Le explotó a ${j.n}`, "#ff3d5a", 2200); }); },
      pasar(st) { if (!st.c) return false; st.pases++; sfx("whoosh"); vibrar(15); siguienteTurno(); }
    }
  });
}
juegoBomba("bomba", { tipo: "Di una palabra con…", vacio: "No dejes que te explote", mazo: () => sacar("bomba", CARTAS.bomba.silabas), sub: () => "Di una palabra que contenga estas letras y pásala.",
  castigo: () => ({ sorbos: 2, txt: llenar("toma 2 sorbos. ") + elegir(CARTAS.bomba.explosion) }),
  reglas: ["Sale una sílaba. Quien tiene la bomba dice una palabra que la contenga y la pasa.", "Nadie sabe cuándo explota: cerca de un minuto (más si son muchos).", "Al que le explota en la mano, toma 2 sorbos."] });
juegoBomba("papa", { tipo: "Tema", vacio: "La papa quema", mazo: () => sacar("papa", CARTAS.papa.temas), sub: st => `Castigo acumulado: ${sorbosTxt(Math.max(1, st.pases))}. Responde y pásala.`,
  castigo: s => { const n = Math.min(4, Math.max(1, s.pases)); return { sorbos: n, txt: `se toma todo el castigo acumulado: ${sorbosTxt(n)}.` }; },
  reglas: ["Sale un tema. El que tiene la papa dice una respuesta y pasa el celular.", "Cada pase suma 1 sorbo al castigo (con 4 o más es 1 seco).", "Nadie sabe cuándo quema: al que se le queda en la mano, se toma todo el castigo acumulado."] });
juegoBomba("maneras", { tipo: "Maneras de…", vacio: "El que se queda sin ideas, pierde", mazo: () => sacar("man-" + nivelActual(), porNivel(CARTAS.maneras)), sub: () => "Di una manera distinta y pasa.",
  castigo: () => ({ sorbos: castigoSorbos(), txt: llenar(CARTAS.maneras.castigo[nivelActual()] || castigoTexto()) + "." }),
  reglas: ["Sale una tarjeta como «Maneras de cortarle a tu enamorado/a».", "Empieza un tiempo secreto: por turnos, cada uno dice una manera distinta y pasa.", "Al que le toca cuando se acaba el tiempo, pierde y paga el castigo del nivel."] });

/* ─── Reflejos de previa ─── */
registrar("reflejos", {
  reglas: ["Cada jugador tiene su zona en la pantalla (o toca en su propio celular si juegan a distancia).", "Esperen la luz verde. Cuando aparezca, ¡toquen su zona!", "El último en tocar toma 2 sorbos. Si alguien toca antes de tiempo, toma 2 por apurado."],
  todos: true, sinTurno: true,
  inicio: () => ({ fase: "", go: 0, t: {}, res: null }),
  vista(st) {
    const sem = st.fase === "espera" ? `<div class="semaforo">ESPERA…</div>` : st.fase === "ya" ? `<div class="semaforo ya">¡YA!</div>` : "";
    const zonas = `<div class="zonas">${S.jug.map((j, i) => `<button class="zona ${st.t[j.id] ? "ok" : ""}" style="--zc:${j.col}" data-act="toque" data-v="${j.id}" data-libre>${esc(j.n)}${st.t[j.id] ? `<br><small>${st.t[j.id] > 0 ? st.t[j.id] + " ms" : "¡Apurado!"}</small>` : ""}</button>`).join("")}</div>`;
    if (st.res) return carta({ tipo: "Resultado", txt: st.res, color: "t-oro", clave: "rx" + st.res }) + zonas + `<div class="fila-btn">${btn("empezar", "Otra ronda", "b-sig xl full", "rotate-ccw")}</div>`;
    if (!st.fase) return vacia("Dedo listo, vaso lleno", "Toquen «Empezar» y esperen la luz verde", "Reflejos") + `<div class="fila-btn">${btn("empezar", "Empezar", "b-reto xl full", "zap")}</div>` + zonas;
    return sem + zonas;
  },
  acc: {
    empezar(st) { Object.assign(st, { fase: "espera", t: {}, res: null }); st.go = Date.now() + 2000 + rnd(4000); alarma(st.go, s => { s.fase = "ya"; sfx("alarma"); vibrar(100); }); },
    toque(st, id, de) { const j = jugPorId(id); if (!j || st.t[id] || (de && de !== id)) return false; if (st.fase === "espera") { st.t[id] = -1; sumarSorbos(j, 2); toast(`${j.n} se apuró: toma 2 sorbos`); sfx("no"); }
      else if (st.fase === "ya") { st.t[id] = Date.now() - st.go; sfx("tic"); } else return false;
      if (S.jug.every(x => st.t[x.id])) { pararAlarmas(); const ok = S.jug.filter(x => st.t[x.id] > 0).sort((a, b) => st.t[b.id] - st.t[a.id]); const ult = ok[0]; if (ult) { sumarSorbos(ult, 2); st.res = `${ult.n} fue el más lento (${st.t[ult.id]} ms): toma 2 sorbos.`; } else st.res = "Todos se apuraron. ¡Salud por los ansiosos!"; st.fase = "fin"; sfx("bum"); } }
  }
});

/* ─── Karaoke reto ─── */
const MIC = { stream: null, an: null, raf: 0, max: 0 };
async function micEmpezar(ms, alTerminar) {
  try { if (!MIC.stream) MIC.stream = await navigator.mediaDevices.getUserMedia({ audio: true }); const a = audio(); const src = a.createMediaStreamSource(MIC.stream); MIC.an = a.createAnalyser(); MIC.an.fftSize = 1024; src.connect(MIC.an); }
  catch (e) { toast("No se pudo usar el micrófono. Usen la nota del grupo."); return false; }
  MIC.max = 0; const buf = new Uint8Array(MIC.an.fftSize), fin = Date.now() + ms;
  const paso = () => { MIC.an.getByteTimeDomainData(buf); let s = 0; for (const v of buf) { const x = (v - 128) / 128; s += x * x; } const nivel = Math.min(100, Math.sqrt(s / buf.length) * 320); MIC.max = Math.max(MIC.max, nivel);
    const m = $("#medidor"); if (m) m.style.setProperty("--v", nivel.toFixed(0)); if (Date.now() < fin) MIC.raf = requestAnimationFrame(paso); else alTerminar(Math.round(MIC.max)); };
  paso(); return true;
}
registrar("karaoke", {
  reglas: ["Sale un reto de canto. Quien tiene el turno canta 15 segundos.", "El micrófono del celular mide quién canta más fuerte (o el grupo da una nota del 1 al 10).", "Al terminar la ronda, el que tiene menos puntos toma 2 sorbos."],
  inicio: () => ({ c: null, p: {}, cantando: false }),
  vista(st) {
    const mc = marcador(j => st.p[j.id] != null ? st.p[j.id] : "—", idxTurno());
    return (st.c ? carta({ tipo: "Karaoke reto", txt: st.c, color: "t-rosa", quien: "Canta " + turnoJ().n, clave: st.c }) : vacia("Micrófono en mano y vergüenza en la puerta", "Saca un reto")) +
      `<div class="medidor"><i id="medidor" style="--v:0"></i></div>` + mc +
      `<div class="fila-btn tres">${btn("sacar", "Sacar reto", "b-rosa", "music")}${btn("cantar", st.cantando ? "Cantando…" : "¡A cantar! 15 s", "b-sig", "mic", { dis: !st.c || st.cantando })}${btn("nota", "Nota del grupo", "b-vidrio", "star", { dis: !st.c })}</div>
       ${st.notas ? `<div class="lista-sel">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<button data-act="ponerNota" data-v="${n * 10}">${n}</button>`).join("")}</div>` : ""}
       <div class="fila-btn">${btn("terminar", "Terminar ronda: el último toma", "b-no full", "flag", { dis: Object.keys(st.p).length < 2 })}</div>`;
  },
  acc: {
    sacar(st) { st.c = llenar(sacar("kr", CARTAS.karaoke.retos)); st.notas = false; sfx("carta"); },
    cantar(st) { if (window.NET && NET.sala && turnoJ().dev && turnoJ().dev !== NET.yo) { toast("El micrófono solo funciona en el celular del anfitrión: usen la nota del grupo."); return false; } st.cantando = true;
      micEmpezar(15000, v => { st.cantando = false; st.p[turnoJ().id] = v; toast(`${turnoJ().n}: ${v} puntos`); sfx("win"); siguienteTurno(); st.c = null; dibujar(); }).then(ok => { if (!ok) { st.cantando = false; dibujar(); } }); },
    nota(st) { st.notas = !st.notas; }, ponerNota(st, v) { st.p[turnoJ().id] = +v; st.notas = false; sfx("ok"); siguienteTurno(); st.c = null; },
    terminar(st) { const r = S.jug.filter(j => st.p[j.id] != null).sort((a, b) => st.p[a.id] - st.p[b.id]); const u = r[0], g = r[r.length - 1]; if (!u) return false; sumarSorbos(u, 2); evento("Fin de la ronda", `Ganó ${g.n}. ${u.n} toma 2 sorbos.`, "#ff4fd8"); st.p = {}; }
  }
});
