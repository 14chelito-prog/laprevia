/* =====================================================================
   JUEGOS · 1. CARTAS Y CONFESIONES
   Verdad o reto · Modo fiesta · Yo nunca · ¿Quién es más probable? ·
   Paranoia · Sin filtro · Mal cuates · Detector · Confesionario ·
   La Juerga · Mazos de temporada · Piropos
   ===================================================================== */
"use strict";
const grupo = () => S.modo === "pareja" ? "pareja" : "amigos";
/* Retos que piden estar juntos: a distancia se cambian por retos para videollamada */
const FISICO = /\b(bes[aeoáé]|besos?|abraz|masaj|acarici|caricia|lam[eé]|lamer|muerd|mordisc|tócale|tócal|siéntate|regazo|horcajadas|nalg|cosquill|sóplale|desabroch|quítale|al oído|frota|pegad|de la mano|agarr|pellizc|huele|olfate|piernas de|en brazos|cárgal|carga a|baila con|bailen|lap dance)/i;
function poolVR(tipo, nivel, g) {
  g = g || grupo(); nivel = nivel || nivelActual(); const t = tipo === "v" ? "verdad" : "reto";
  const base = porNivel({ suave: CARTAS.vor[g].suave[t], picante: CARTAS.vor[g].picante[t], extremo: CARTAS.vor[g].extremo[t], hot: CARTAS.vor[g].hot[t] }, nivel).concat(mazoCustom(t));
  if (t !== "reto" || !aDistancia()) return base;
  const d = porNivel(CARTAS.vor.distancia[g], nivel); return base.filter(x => !FISICO.test(x)).concat(d, d);
}
const sacarVR = (tipo, nivel, g) => sacar(`vor-${g || grupo()}-${nivel || nivelActual()}-${tipo}${aDistancia() ? "-d" : ""}`, poolVR(tipo, nivel, g));
const NIV_MENOS = { hot: "extremo", extremo: "picante", picante: "suave", suave: "suave" };
function comodinQuizas() {
  if (rnd(8)) return null; const g = grupo(), n = nivelActual(), C = CARTAS.vor.comodines[g];
  const pool = n === "hot" ? C.hot : n === "extremo" ? C.suave.concat(C.hot) : C.suave;
  const c = sacar("com-" + g + "-" + n, pool); const o = otroJug(); return { titulo: c.titulo, o1: llenar(c.opcion1, { otro: o }), o2: llenar(c.opcion2, { otro: o }) };
}
const cartaComodin = c => carta({ tipo: "Comodín", txt: c.titulo, color: "t-oro", clave: "com" + c.o1, extra: `<div class="opciones">${[c.o1, c.o2].map((o, i) => `<button class="opcion" type="button" data-act="elegirCom" data-v="${i}"><span class="let">${i + 1}</span><span>${esc(o)}</span></button>`).join("")}</div>`, sub: "Elige una opción y cúmplela" });

/* ─── Verdad o reto ─── */
registrar("vor", {
  reglas: ["Quien tiene el turno elige <b>Verdad</b>, <b>Reto</b> o deja que decida la suerte.", "Si no cumple, toma según el nivel: Suave 2 sorbos, Picante 3, Extremo y Hot <b>1 seco</b>.", "Cada jugador tiene 2 <b>comodines</b>: pasar sin castigo, rebotar la carta al siguiente o cambiarla.", "<b>Doble o nada</b>: el que se niega recibe su próxima carta un nivel más fuerte.", "A veces sale un comodín sorpresa con dos opciones."],
  inicio: () => ({ c: null }),
  vista(st) {
    const j = turnoJ();
    if (!st.c) return carta({ tipo: `Turno de ${j.n}`, txt: "¿Verdad o reto?", sub: `${j.n}, elige con cuidado: la mesa no olvida.`, color: "t-vio", clave: "vor-ini" }) +
      `<div class="fila-btn tres">${btn("v", "Verdad", "b-verdad xl", "message-circle")}${btn("r", "Reto", "b-reto xl", "flame")}${btn("azar", "Al azar", "b-azar xl", "shuffle")}</div>` +
      `<div class="info">Comodines de ${esc(j.n)}: <b>${j.com || 0}</b>${S.opt.dobleNada && j.dn ? " · Doble o nada: su próxima carta es más fuerte" : ""}</div>`;
    if (st.c.com) return cartaComodin(st.c.com) + `<div class="fila-btn dos">${btn("ok", "Cumplió", "b-ok", "check")}${btn("no", "No cumplió", "b-no", "circle-x")}</div>`;
    const fuerte = st.c.nivel === "extremo" || st.c.nivel === "hot";
    return carta({ tipo: st.c.t === "v" ? "Verdad" : "Reto", txt: st.c.txt, nivel: st.c.nivel, color: st.c.t === "v" ? "t-verdad" : "t-reto", quien: "Para " + j.n, sub: st.c.sub || "", clave: st.c.txt }) +
      `<div class="fila-btn dos">${btn("ok", "Cumplió", "b-ok xl", "check")}${btn("no", "No cumplió · " + castigoTexto(st.c.nivel).replace("toma ", ""), "b-no xl", "circle-x")}</div>
       <div class="fila-btn tres">${btn("pasar", "Pasar", "b-vio sm", "shield", { dis: !(j.com > 0) })}${btn("rebotar", "Rebotar", "b-vio sm", "refresh-cw", { dis: !(j.com > 0) || nJug() < 2 })}${btn("cambiar", "Cambiar", "b-vio sm", "shuffle", { dis: !(j.com > 0) })}</div>
       ${fuerte ? `<div class="fila-btn">${btn("suave", "Mejor no: una más suave", "b-hielo sm", "heart")}</div>` : ""}`;
  },
  acc: {
    v(st) { this._sacar(st, "v"); }, r(st) { this._sacar(st, "r"); }, azar(st) { this._sacar(st, rnd(2) ? "v" : "r"); },
    _sacar(st, t) {
      const j = turnoJ(); const cm = comodinQuizas(); if (cm) { st.c = { com: cm }; sfx("carta"); return; }
      let n = nivelActual(), sub = ""; if (S.opt.dobleNada && j.dn) { n = S.adulto && n !== "suave" ? "hot" : "extremo"; j.dn = false; sub = "Doble o nada: la última vez te negaste."; guardar(); }
      st.c = { t, nivel: n, txt: llenar(sacarVR(t, n)), sub }; sfx("carta"); if (S.opt.voz) hablar(st.c.txt);
    },
    ok(st) { resultado(st, true); st.c = null; },
    no(st) { const j = turnoJ(); if (S.opt.dobleNada) { j.dn = true; } resultado(st, false, { nivel: st.c && st.c.nivel }); st.c = null; },
    pasar(st) { const j = turnoJ(); if (!(j.com > 0)) return false; j.com--; guardar(); toast(`${j.n} usó un comodín y se salvó`); siguienteTurno(); st.c = null; },
    rebotar(st) { const j = turnoJ(); if (!(j.com > 0)) return false; j.com--; siguienteTurno(); const o = turnoJ(); toast(`${j.n} rebotó la carta: ahora la cumple ${o.n}`); st.c = Object.assign({}, st.c, { sub: `Rebotada por ${j.n}` }); },
    cambiar(st) { const j = turnoJ(); if (!(j.com > 0)) return false; j.com--; guardar(); this._sacar(st, st.c.t || "r"); },
    suave(st) { const n = NIV_MENOS[st.c.nivel]; st.c = { t: st.c.t, nivel: n, txt: llenar(sacarVR(st.c.t || "r", n)), sub: "Sin castigo: pasar está bien." }; toast("Carta más suave, sin castigo"); },
    elegirCom(st, v) { toast(`Elegiste la opción ${+v + 1}. ¡A cumplirla!`); }
  }
});

/* ─── Modo fiesta ─── */
function cartaMix() {
  const n = nivelActual(), r = Math.random();
  if (r < .22) return { tipo: "Verdad", color: "t-verdad", txt: sacarVR("v") };
  if (r < .44) return { tipo: "Reto", color: "t-reto", txt: sacarVR("r") };
  if (r < .56) return { tipo: "Yo nunca · todos", color: "t-lima", txt: sacar("yn-" + n, porNivel(CARTAS.yonunca).concat(mazoCustom("yonunca"))), sub: "Quien lo haya hecho, toma 1 sorbo." };
  if (r < .68) return { tipo: "¿Quién es más probable?", color: "t-vio", txt: sacar("q-" + n, porNivel(CARTAS.quien).concat(mazoCustom("quien"))), sub: "A la cuenta de 3 todos señalan. El más señalado toma 1 sorbo por dedo." };
  if (r < .8) { const a = sacar("acc-" + n, porNivel(CARTAS.cartas)); return { tipo: a.tipo, color: "t-oro", txt: a.texto }; }
  if (r < .9) return { tipo: "¿Qué prefieres?", color: "t-hielo", txt: sacar("pref-" + n, porNivel(CARTAS.mini.prefieres)), sub: "Responden todos a la vez. La minoría toma 1 sorbo." };
  return { tipo: "Cultura chupística", color: "t-naranja", txt: "Nombres de… " + sacar("cult", CARTAS.cultura.categorias), sub: "Empieza quien tiene el turno. El que se tranca toma 2 sorbos." };
}
registrar("mix", {
  reglas: ["Cada carta es una sorpresa: verdades, retos, yo nunca, quién es más probable, reglas, duelos, ¿qué prefieres? y cultura chupística.", "Un <b>virus</b> es una regla que dura unas cartas y luego se termina sola.", "Si alguien no cumple, toma según el nivel."],
  inicio: () => ({ c: null, virus: null }),
  vista(st) {
    const v = st.virus ? `<div class="ley">${ico("zap")} <b>Virus activo:</b> ${esc(st.virus.txt)} <small>(quedan ${st.virus.quedan} cartas)</small></div>` : "";
    if (!st.c) return v + vacia("Saca la primera carta", "Cada carta es una sorpresa", "Modo fiesta") + `<div class="fila-btn">${btn("sacar", "Sacar carta", "b-reto xl full", "layers")}</div>`;
    if (st.c.com) return v + cartaComodin(st.c.com) + `<div class="fila-btn dos">${btn("ok", "Cumplió", "b-ok", "check")}${btn("no", "No cumplió", "b-no", "circle-x")}</div>`;
    return v + carta(Object.assign({ quien: st.c.tipo === "Verdad" || st.c.tipo === "Reto" ? "Para " + turnoJ().n : "", clave: st.c.txt }, st.c)) +
      `<div class="fila-btn dos">${btn("ok", "Cumplió", "b-ok", "check")}${btn("no", "No cumplió", "b-no", "circle-x")}</div><div class="fila-btn">${btn("sacar", "Siguiente carta", "b-sig full", "layers")}</div>`;
  },
  acc: {
    sacar(st) {
      if (st.c) siguienteTurno(); let fin = "";
      if (st.virus) { st.virus.quedan--; if (st.virus.quedan <= 0) { fin = "Se acabó el virus."; st.virus = null; } }
      if (!st.virus && !fin && Math.random() < .1) { const v = sacar("virus", CARTAS.mix.virus); st.virus = { txt: llenar(v.texto), quedan: v.dura }; st.c = { tipo: "Virus", color: "t-lima", txt: st.virus.txt, sub: `Dura ${v.dura} cartas` }; sfx("waska"); return; }
      const cm = !st.virus && comodinQuizas(); if (cm) { st.c = { com: cm }; sfx("carta"); return; }
      const c = cartaMix(); c.txt = llenar(c.txt); if (fin) c.sub = (c.sub ? c.sub + " · " : "") + fin; st.c = c; sfx("carta"); if (S.opt.voz) hablar(c.txt);
    },
    ok(st) { resultado(st, true, { siguiente: false }); this.sacar(st); },
    no(st) { resultado(st, false, { siguiente: false }); this.sacar(st); },
    elegirCom(st, v) { toast(`Elegiste la opción ${+v + 1}`); }
  }
});

/* ─── Juegos de «una carta para todos» ─── */
function juegoSimple(id, o) {
  registrar(id, {
    reglas: o.reglas, sinTurno: !!o.sinTurno,
    inicio: () => ({ c: null, n: 0 }),
    vista(st) {
      if (!st.c) return vacia(o.vacio, o.subVacio, o.tipo) + `<div class="fila-btn">${btn("sacar", o.boton || "Sacar carta", (o.var || "b-reto") + " xl full", o.icono || "layers")}</div>`;
      return carta({ tipo: o.tipo, txt: st.c, nivel: o.conNivel ? nivelActual() : "", color: o.color, sub: o.sub, clave: st.c + st.n }) +
        (o.extra ? o.extra(st) : "") + `<div class="fila-btn">${btn("sacar", o.siguiente || "Siguiente", "b-sig xl full", "chevron-right")}</div>`;
    },
    acc: Object.assign({ sacar(st) { if (st.c && !o.sinTurno) siguienteTurno(); st.n++; st.c = llenar(o.mazo()); sfx("carta"); if (S.opt.voz) hablar(st.c); } }, o.acc || {})
  });
}
juegoSimple("yonunca", { tipo: "Yo nunca", color: "t-lima", conNivel: true, sinTurno: true, vacio: "Yo nunca nunca…", subVacio: "Lean la frase en voz alta", sub: "Los que SÍ lo hicieron toman 1 sorbo (y si la mesa lo pide, cuentan la historia).",
  mazo: () => sacar("yn-" + nivelActual(), porNivel(CARTAS.yonunca).concat(mazoCustom("yonunca"))), boton: "Sacar frase", siguiente: "Siguiente frase",
  reglas: ["Lee la frase en voz alta.", "Todos los que sí lo hicieron toman 1 sorbo.", "Versión con dedos: todos empiezan con 5 dedos arriba y bajan uno cada vez que lo hicieron. Quien se queda sin dedos cumple un reto."] });
juegoSimple("quien", { tipo: "¿Quién es más probable?", color: "t-vio", conNivel: true, sinTurno: true, vacio: "¿Quién es más probable…?", subVacio: "A la cuenta de 3, todos señalan", sub: "Uno, dos, tres… ¡señalen! El más señalado toma 1 sorbo por cada dedo.",
  mazo: () => sacar("q-" + nivelActual(), porNivel(CARTAS.quien).concat(mazoCustom("quien"))), boton: "Sacar pregunta", siguiente: "Siguiente pregunta",
  reglas: ["Lean la pregunta, cuenten hasta 3 y todos señalan a la vez.", "El más señalado toma 1 sorbo por cada dedo que lo apunta.", "En pareja: si coinciden, el señalado toma; si no, toman los dos."] });
juegoSimple("piropos", { tipo: "Piropo", color: "t-rosa", conNivel: true, vacio: "Saca un piropo", subVacio: "Y dedícaselo a alguien de la mesa", sub: "Dilo mirando a los ojos y con cara seria. Si te ríes, tomas 1 sorbo. Si el otro se sonroja, toma 1 también.",
  mazo: () => sacar("pir-" + nivelActual(), porNivel(CARTAS.piropos)), boton: "Sacar piropo", siguiente: "Siguiente piropo", var: "b-rosa", icono: "heart",
  extra: () => `<div class="fila-btn dos">${btn("rio", "Se rió al decirlo", "b-no sm", "circle-x")}${btn("rojo", "El otro se sonrojó", "b-rosa sm", "heart")}</div>`,
  acc: { rio(st) { sumarSorbos(turnoJ(), 1); toast(`${turnoJ().n} se rió: toma 1 sorbo`); }, rojo(st) { toast("¡Se sonrojó! El que recibió el piropo toma 1 sorbo"); } },
  reglas: ["Sale un piropo y el jugador de turno se lo dice a otra persona de la mesa.", "Mirándola a los ojos y con cara seria.", "Si te ríes mientras lo dices, tomas 1 sorbo. Si el otro se sonroja o se ríe, toma 1 también."] });

/* ─── Paranoia ─── */
registrar("paranoia", {
  reglas: ["Quien tiene el turno lee la pregunta en secreto y se la susurra al jugador de su derecha.", "Esa persona responde en voz alta solo con un nombre de la mesa.", "El nombrado puede tomar 1 sorbo para tirar la moneda: si sale cara, se lee la pregunta en voz alta."],
  inicio: () => ({ q: null, fase: "", moneda: null }),
  vista(st) {
    const j = turnoJ(), d = vecino(1);
    if (!st.q) return vacia("Susurros y secretos", `${j.n} saca la pregunta y se la susurra a ${d.n}`, "Paranoia") + `<div class="fila-btn">${btn("sacar", "Sacar pregunta secreta", "b-vio xl full", "eye")}</div>`;
    let h = secreto(j, carta({ tipo: "Pregunta secreta", txt: st.q, nivel: nivelActual(), color: "t-vio", sub: `Susúrrasela a ${d.n}. Responde en voz alta solo con un nombre.`, clave: "par" + st.q }), "Ver la pregunta");
    if (st.fase === "moneda") h += carta({ tipo: st.moneda ? "¡Cara!" : "Sello", txt: st.moneda ? st.q : "La pregunta se queda en secreto…", color: st.moneda ? "t-oro" : "t-vio", sub: st.moneda ? "Ahora todos saben la pregunta." : "Mala suerte: nadie sabrá por qué te nombraron.", clave: "mon" + st.moneda + st.q });
    return h + `<div class="fila-btn dos">${st.fase !== "moneda" ? btn("moneda", "Tomo 1 sorbo y tiro la moneda", "b-sig", "dice-5") : ""}${btn("sacar", "Siguiente", "b-vidrio", "chevron-right")}</div>`;
  },
  acc: { sacar(st) { if (st.q) siguienteTurno(); st.q = llenar(sacar("par-" + nivelActual(), porNivel(CARTAS.paranoia))); st.fase = "leer"; st.moneda = null; sfx("carta"); },
    moneda(st) { st.fase = "moneda"; st.moneda = rnd(2) === 0; sfx(st.moneda ? "win" : "no"); } }
});

/* ─── Sin filtro ─── */
registrar("sinfiltro", {
  reglas: ["Cada carta es de una categoría: <b>¿Quién de nosotros?</b> (todos señalan), <b>Confiesa</b>, <b>Reto</b> o <b>Momento real</b>.", "Si no cumples, tomas según el nivel."],
  inicio: () => ({ c: null }),
  vista(st) {
    const K = CARTAS.sinfiltro, ks = Object.keys(K);
    const cats = `<div class="fila-btn">${ks.map(k => btn("cat", K[k].nombre, "b-vidrio sm", "layers", { v: k })).join("")}${btn("cat", "Al azar", "b-azar sm", "shuffle", { v: "" })}</div>`;
    if (!st.c) return vacia("El juego donde tus amigos cuentan todo", "Elige una categoría o deja que decida la suerte", "Sin filtro") + cats;
    return carta({ tipo: K[st.c.k].nombre, txt: st.c.txt, sub: K[st.c.k].regla, nivel: nivelActual(), color: ["t-verdad", "t-rosa", "t-reto", "t-oro"][ks.indexOf(st.c.k) % 4], clave: st.c.txt, quien: st.c.k === "quien" ? "" : "Para " + turnoJ().n }) +
      `<div class="fila-btn dos">${btn("ok", "Cumplió", "b-ok", "check")}${btn("no", "No cumplió", "b-no", "circle-x")}</div>` + cats;
  },
  acc: {
    cat(st, k) { const K = CARTAS.sinfiltro; k = k || elegir(Object.keys(K)); const n = nivelActual(), c = K[k];
      const pool = n === "hot" && c.hot.length ? c.hot : n === "suave" ? c.normal : c.picante.concat(n === "extremo" ? c.hot : [], c.normal);
      if (st.c) siguienteTurno(); st.c = { k, txt: llenar(sacar("sf-" + k + n, pool)) }; sfx("carta"); },
    ok(st) { resultado(st, true); st.c = null; }, no(st) { resultado(st, false); st.c = null; }
  }
});

/* ─── Mal cuates ─── */
registrar("malcuates", {
  reglas: ["Se lee la carta y, a la cuenta de 3, todos señalan a alguien.", "El más votado se queda con la carta y toma 1 sorbo.", "El primero que junte 5 cartas pierde la partida y le toca un castigo."],
  sinTurno: true, inicio: () => ({ c: null, cartas: {}, fin: null }),
  vista(st) {
    const mc = marcador(j => (st.cartas[j.id] || 0) + " cartas");
    if (st.fin) return carta({ tipo: "Perdió", txt: `${st.fin.n} juntó 5 cartas`, sub: "Castigo: " + st.fin.castigo, color: "t-rojo", clave: "fin" + st.fin.n }) + mc + `<div class="fila-btn">${btn("nueva", "Nueva partida", "b-sig xl full", "rotate-ccw")}</div>`;
    if (!st.c) return vacia("¿Qué piensan tus amigos de ti?", "Saca la carta y voten", "Mal cuates") + mc + `<div class="fila-btn">${btn("sacar", "Sacar carta", "b-reto xl full", "layers")}</div>`;
    return carta({ tipo: "¿Quién de nosotros…?", txt: st.c, nivel: nivelActual(), color: "t-reto", sub: "A la cuenta de 3, señalen. ¿Quién se la queda?", clave: st.c }) +
      `<div class="lista-sel">${S.jug.map((j, i) => `<button data-act="votar" data-v="${i}">${esc(j.n)}</button>`).join("")}</div>` + mc;
  },
  acc: {
    sacar(st) { st.c = llenar(sacar("mc-" + nivelActual(), porNivel(CARTAS.malcuates))); sfx("carta"); },
    votar(st, i) { const j = S.jug[+i]; if (!j) return false; st.cartas[j.id] = (st.cartas[j.id] || 0) + 1; sumarSorbos(j, 1); toast(`${j.n} se queda la carta y toma 1 sorbo`); sfx("no");
      if (st.cartas[j.id] >= 5) { st.fin = { n: j.n, castigo: llenar(sacar("cast-" + nivelActual(), porNivel(CARTAS.castigos)), { yo: j }) }; evento("¡Perdió!", `${j.n} juntó 5 cartas`, "#ff3d5a"); } st.c = null; },
    nueva(st) { st.cartas = {}; st.fin = null; st.c = null; }
  }
});

/* ─── Detector de mentiras ─── */
registrar("detector", {
  reglas: ["Sale un tema. Quien tiene el turno cuenta una historia rápida: puede ser verdad o inventada.", "Los demás votan si miente o le creen.", "Al revelar: los que se equivocaron toman 1 sorbo. Si nadie le creyó y era verdad, el que contó reparte 2."],
  libres: ["miente", "creo"],
  inicio: () => ({ tema: null, mi: 0, ve: 0, res: null, fin: 0 }),
  vista(st) {
    const j = turnoJ();
    if (!st.tema) return vacia("¿Verdad o mentira?", "Saca un tema y cuenta tu historia", "Detector") + `<div class="fila-btn">${btn("sacar", "Sacar tema", "b-reto xl full", "eye")}</div>`;
    if (st.res) return carta({ tipo: st.res.verdad ? "Era verdad" : "Era mentira", txt: st.tema, sub: st.res.txt, color: st.res.verdad ? "t-lima" : "t-rojo", clave: "res" + st.tema }) + `<div class="fila-btn">${btn("sacar", "Siguiente turno", "b-sig xl full", "chevron-right")}</div>`;
    return carta({ tipo: "Tema", txt: st.tema, nivel: nivelActual(), color: "t-reto", sub: `Cuenta ${j.n}: 45 segundos`, clave: st.tema }) + (st.fin ? reloj(st.fin, 45) : "") +
      `<div class="marcador"><span>Creen que miente: <b>${st.mi}</b></span><span>Le creen: <b>${st.ve}</b></span></div>
       <div class="fila-btn tres">${btn("tiempo", "45 s", "b-vidrio sm", "timer")}${btn("miente", "+ Miente", "b-reto sm", "eye")}${btn("creo", "+ Le creo", "b-verdad sm", "check")}</div>
       <div class="fila-btn dos">${btn("revelar", "Era verdad", "b-ok", "badge-check", { v: "1" })}${btn("revelar", "Era mentira", "b-no", "badge-alert", { v: "0" })}</div>`;
  },
  acc: {
    sacar(st) { if (st.tema) siguienteTurno(); Object.assign(st, { tema: llenar(sacar("det-" + nivelActual(), porNivel(CARTAS.detector))), mi: 0, ve: 0, res: null, fin: 0 }); sfx("carta"); },
    tiempo(st) { st.fin = Date.now() + 45000; alarma(st.fin, () => { sfx("alarma"); toast("¡Tiempo! Ahora voten"); }); },
    miente(st) { st.mi++; }, creo(st) { st.ve++; },
    revelar(st, v) { pararAlarmas(); const verdad = v === "1", mal = verdad ? st.mi : st.ve, j = turnoJ(); let t = mal ? `${mal} ${mal === 1 ? "persona se equivocó y toma" : "personas se equivocaron y toman"} 1 sorbo.` : (verdad ? "Todos le creyeron. ¡Bien!" : `Todos lo/la pillaron: ${j.n} toma 2 sorbos.`);
      if (verdad && !st.ve && st.mi) t += ` Nadie le creyó: ${j.n} reparte 2.`; if (!verdad && !st.ve) sumarSorbos(j, 2); st.res = { verdad, txt: llenar(t) }; sfx(mal ? "no" : "ok"); }
  }
});

/* ─── El Confesionario ─── */
registrar("confesionario", {
  reglas: ["Cada uno escribe una confesión anónima (o una pregunta picante para alguien de la mesa). Pásense el celular o escriban desde su propio celular si juegan a distancia.", "Después se leen una por una y todos adivinan quién la escribió.", "Nadie guarda quién fue: el juego solo cuenta cuántas hay."],
  todos: true, sinTurno: true,
  inicio: () => ({ lista: [], fase: "escribir", i: 0 }),
  vista(st) {
    if (st.fase === "escribir") return carta({ tipo: "Confesionario", txt: `${st.lista.length} ${st.lista.length === 1 ? "confesión guardada" : "confesiones guardadas"}`, sub: "Escribe sin firmar. Nadie sabrá que fuiste tú.", color: "t-vio", clave: "cf" + st.lista.length }) +
      `<div class="panel"><label class="campo"><span>Tu confesión anónima</span><textarea id="cfTxt" maxlength="240" placeholder="${esc(elegir(CARTAS.confesionario.ideas))}"></textarea></label>
       <div class="fila-btn dos">${btn("guardar", "Guardar en secreto", "b-vio", "lock", { input: "#cfTxt" })}${btn("idea", "Dame una idea", "b-vidrio", "sparkles")}</div></div>
       <div class="fila-btn">${btn("revelar", "Revelar confesiones", "b-sig xl full", "eye", { dis: st.lista.length < 2 })}</div>`;
    const c = st.lista[st.i];
    if (!c) return vacia("Se terminaron las confesiones", "¿Otra ronda?") + `<div class="fila-btn">${btn("nueva", "Nueva ronda", "b-sig xl full", "rotate-ccw")}</div>`;
    return carta({ tipo: `Confesión ${st.i + 1} de ${st.lista.length}`, txt: c, color: "t-rosa", sub: "¿Quién la escribió? Voten a la cuenta de 3. Si aciertan, el autor toma 2 sorbos.", clave: "cfl" + st.i }) +
      `<div class="fila-btn dos">${btn("leer", "Leer en voz alta", "b-vidrio", "volume-2")}${btn("sig", "Siguiente", "b-sig", "chevron-right")}</div>`;
  },
  acc: {
    guardar(st, v) { if (!v) return false; st.lista.push(String(v).slice(0, 240)); toast("Guardada en secreto. Pásale el celular al siguiente."); sfx("ok"); },
    idea() { toast(elegir(CARTAS.confesionario.ideas), 7000); return false; },
    revelar(st) { st.lista = mezclar(st.lista); st.fase = "leer"; st.i = 0; sfx("whoosh"); },
    leer(st) { hablar(st.lista[st.i]); return false; }, sig(st) { st.i++; }, nueva(st) { st.lista = []; st.fase = "escribir"; st.i = 0; }
  }
});

/* ─── La Juerga ─── */
registrar("juerga", {
  reglas: ["Por turnos saquen una carta y cúmplanla.", "Cada carta dice cuántos sorbos es el castigo si no la cumples.", "Tres mazos: Tranqui, Confianza y Descontrol. Regla de la casa: siéntense intercalados hombre y mujer."],
  inicio: () => ({ mazo: "tranqui", c: null }),
  vista(st) {
    const mz = `<div class="seg">${[["tranqui", "Tranqui"], ["confianza", "Confianza"], ["descontrol", "Descontrol"]].map(([k, l]) => `<button class="${st.mazo === k ? "on" : ""} ${k === "tranqui" ? "niv-suave" : k === "confianza" ? "niv-picante" : "niv-hot"}" data-act="mazo" data-v="${k}">${l}</button>`).join("")}</div>`;
    if (!st.c) return mz + vacia("La juerga no se explica, se juega", "Saca la primera carta", "La Juerga") + `<div class="fila-btn">${btn("sacar", "Sacar carta", "b-reto xl full", "layers")}</div>`;
    return mz + carta({ tipo: st.c.tipo, txt: st.c.txt, color: st.mazo === "descontrol" ? "t-rosa" : st.mazo === "confianza" ? "t-naranja" : "t-lima", sub: `Si no cumples: toma ${sorbosTxt(st.c.castigo)}`, quien: "Para " + turnoJ().n, clave: st.c.txt }) +
      `<div class="fila-btn dos">${btn("ok", "Cumplió", "b-ok", "check")}${btn("no", "No cumplió", "b-no", "circle-x")}</div>`;
  },
  acc: {
    mazo(st, k) { st.mazo = k; st.c = null; },
    sacar(st) { const c = sacar("ju-" + st.mazo, CARTAS.juerga[st.mazo]); st.c = { tipo: c.tipo, txt: llenar(c.texto), castigo: Math.max(1, Math.min(4, (+c.castigo || 1) * (st.mazo === "tranqui" ? 1 : 2))) }; sfx("carta"); },
    ok(st) { resultado(st, true); this.sacar(st); }, no(st) { resultado(st, false, { sorbos: st.c.castigo }); this.sacar(st); }
  }
});

/* ─── Mazos de temporada ─── */
registrar("temporada", {
  reglas: ["Elige el mazo de la fecha: Carnaval, Todos Santos, San Valentín, Navidad, Año Nuevo o Cumpleaños.", "Las verdades y retos son para quien tiene el turno; los brindis y las cartas «todos» son para la mesa.", "Si alguien no cumple, toma 2 sorbos."],
  inicio: () => ({ k: null, c: null }),
  vista(st) {
    const M_ = CARTAS.temporada, sel = `<div class="lista-sel">${Object.entries(M_).map(([k, v]) => `<button class="${st.k === k ? "on" : ""}" data-act="mazo" data-v="${k}">${esc(v.nombre)}<br><small style="color:var(--tx3)">${esc(v.fechas)}</small></button>`).join("")}</div>`;
    if (!st.k) return vacia("Para cada fecha, su mazo", "Elige uno", "Temporada") + sel;
    const T = { verdad: ["Verdad", "t-verdad"], reto: ["Reto", "t-reto"], brindis: ["Brindis", "t-oro"], todos: ["Para todos", "t-lima"], regla: ["Regla", "t-vio"] };
    return sel + (st.c ? carta({ tipo: (T[st.c.t] || T.reto)[0], txt: st.c.txt, color: (T[st.c.t] || T.reto)[1], quien: /verdad|reto/.test(st.c.t) ? "Para " + turnoJ().n : "", sub: M_[st.k].nombre, clave: st.c.txt }) : vacia(M_[st.k].nombre, "Saca una carta")) +
      `<div class="fila-btn">${btn("sacar", "Sacar carta", "b-reto xl full", "layers")}</div>`;
  },
  acc: { mazo(st, k) { st.k = k; st.c = null; }, sacar(st) { if (st.c) siguienteTurno(); const c = sacar("mt-" + st.k, CARTAS.temporada[st.k].cartas); st.c = { t: c[0], txt: llenar(c[1]) }; sfx("carta"); } }
});
