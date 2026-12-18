/* =====================================================================
   JUEGOS · 3. AZAR Y DADOS
   La botella · Ruleta · Ruleta rusa · Tablero de la fiesta (y el motor
   de tableros) · La Gran Entrada · Todys · Cacho · ¡Dudo! · Cacho
   anotador · Pasanaku · La Torre
   ===================================================================== */
"use strict";
const BOTELLA_SVG = `<svg viewBox="0 0 60 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bg1" x1="0" x2="1"><stop offset="0" stop-color="#0a5f3a"/><stop offset=".45" stop-color="#3dffa8"/><stop offset="1" stop-color="#05301d"/></linearGradient></defs><rect x="22" y="2" width="16" height="10" rx="3" fill="#ffc233"/><path d="M24 12h12v38c0 8 18 20 18 44v92c0 7-5 12-12 12H18c-7 0-12-5-12-12V94c0-24 18-36 18-44z" fill="url(#bg1)" stroke="#b8ffe0" stroke-width="2"/><rect x="10" y="110" width="40" height="44" rx="6" fill="#ffc233" opacity=".9"/><text x="30" y="137" font-family="Orbitron,sans-serif" font-weight="900" font-size="11" text-anchor="middle" fill="#2a0d00">C!</text></svg>`;

/* ─── La botella ─── */
registrar("botella", {
  reglas: ["Quien tiene el turno gira la botella.", "A quien apunte le toca una verdad, un reto, un beso o sorbo, una pregunta libre o sorbos directos.", "Después, el señalado gira."],
  inicio: () => ({ rot: 0, gir: false, hit: -1, res: null }),
  vista(st) {
    const n = nJug();
    const noms = S.jug.map((j, i) => { const a = i * 2 * Math.PI / n, x = 50 + 41 * Math.sin(a), y = 50 - 41 * Math.cos(a); return `<span class="nom ${i === idxTurno() ? "on" : ""} ${i === st.hit ? "hit" : ""}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%">${esc(j.n)}</span>`; }).join("");
    return `<div class="mesa-botella">${noms}<div class="botella-img" id="botella" data-giro="${st.rot}">${BOTELLA_SVG}</div></div>` +
      (st.res && !st.gir ? carta(Object.assign({ clave: st.res.txt }, st.res)) : "") +
      `<div class="fila-btn">${btn("girar", "Girar · " + esc(turnoJ().n), "b-ok xl full", "refresh-cw", { dis: st.gir })}</div>`;
  },
  despues: dibujarRuedas,
  acc: {
    girar(st) {
      if (st.gir) return false; const n = nJug(), si = idxTurno(); const op = otroJug(); let ti = op ? S.jug.indexOf(op) : (si + 1) % n;
      st.gir = true; st.res = null; st.hit = -1; const obj = ti * 360 / n, cur = ((st.rot % 360) + 360) % 360; st.rot += 1440 + ((obj - cur) + 360) % 360; sfx("giro");
      alarma(Date.now() + 3700, st => { st.gir = false; st.hit = ti; const A = S.jug[si], B = S.jug[ti], g = grupo(), nv = nivelActual(), r = Math.random();
        if (r < .3) st.res = { tipo: "Verdad para " + B.n, color: "t-verdad", txt: llenar(sacarVR("v"), { yo: B, otro: A }), nivel: nv };
        else if (r < .6) st.res = { tipo: "Reto para " + B.n, color: "t-reto", txt: llenar(sacarVR("r"), { yo: B, otro: A }), nivel: nv };
        else if (r < .76) st.res = { tipo: "Beso o sorbo", color: "t-rosa", txt: llenar(`${A.n} y ${B.n}: ${CARTAS.botella.beso[nv]} Si alguno no quiere, toman 2 sorbos cada uno.`) };
        else if (r < .88) st.res = { tipo: "Pregunta libre", color: "t-lima", txt: `${A.n} le hace a ${B.n} la pregunta que quiera. Si no responde, toma 3 sorbos.` };
        else { sumarSorbos(B, 2); st.res = { tipo: "Sorbos", color: "t-oro", txt: `${B.n} toma 2 sorbos y ${A.n} reparte 1.` }; }
        st.res.txt = llenar(st.res.txt); ponerTurno(ti); sfx("carta"); });
    }
  }
});

/* ─── Ruleta ─── */
/* Ruleta: casillas de siempre + 5 extra del nivel elegido */
function casillasRuleta() { const nv = nivelActual(), R = CARTAS.ruleta; return R.casillas.concat(((R.niveles || {})[nv] || []).map(c => Object.assign({ nivel: nv }, c))); }
registrar("ruleta", {
  reglas: ["Gira la ruleta en tu turno.", "Puede tocarte una verdad, un reto, sorbos, un duelo, una regla nueva o un comodín extra.", "Las verdades y retos salen del modo y nivel elegidos."],
  inicio: () => ({ rot: 0, gir: false, res: null }),
  vista(st) {
    const C = casillasRuleta();
    return ruedaHTML("ruedaR", C.map(c => ({ t: c.nombre, c: c.color })), st.rot, "GIRA") + (st.res && !st.gir ? carta(Object.assign({ clave: st.res.txt + st.rot }, st.res)) : "") +
      `<div class="fila-btn dos">${btn("girar", "Girar ruleta", "b-azar xl", "refresh-cw", { dis: st.gir })}${st.res && !st.gir ? btn("sig", "Siguiente", "b-sig xl", "chevron-right") : ""}</div>`;
  },
  despues: dibujarRuedas,
  acc: {
    girar(st) { if (st.gir) return false; const C = casillasRuleta(), k = rnd(C.length); st.gir = true; st.rot = girarA(st.rot, k, C.length); sfx("giro");
      alarma(Date.now() + 4300, st => { st.gir = false; const c = C[k], j = turnoJ(), L = c.nombre.toLowerCase();
        if (L.startsWith("verdad")) st.res = { tipo: "Verdad", txt: llenar(sacarVR("v")), color: "t-verdad", nivel: nivelActual(), quien: "Para " + j.n };
        else if (L.startsWith("reto")) st.res = { tipo: "Reto", txt: llenar(sacarVR("r")), color: "t-reto", nivel: nivelActual(), quien: "Para " + j.n };
        else { if (/comod/.test(L)) { j.com = (j.com || 0) + 1; guardar(); } st.res = { tipo: c.nombre, txt: llenar(c.texto, { yo: j }), color: c.nivel ? "t-rosa" : "t-oro", quien: j.n, nivel: c.nivel }; }
        sfx("carta"); }); },
    sig(st) { siguienteTurno(); st.res = null; }
  }
});

/* ─── Ruleta rusa de chupitos ─── */
registrar("rusa", {
  reglas: ["Hay 6 vasos y uno trae el castigo.", "Por turnos, cada uno toca un vaso: «click», no pasa nada; ¡BUM!, toma 1 seco de la mezcla que arme la mesa.", "La probabilidad sube con cada vaso que se abre."],
  inicio: () => ({ bala: rnd(6), ab: [], bum: false, quien: null }),
  vista(st) {
    const q = 6 - st.ab.length;
    return `<div class="vasos">${[0, 1, 2, 3, 4, 5].map(i => `<button class="vaso ${st.ab.includes(i) ? "ab" : ""} ${st.bum && i === st.bala ? "bum" : ""}" data-act="vaso" data-v="${i}" ${st.ab.includes(i) || st.bum ? "disabled" : ""} aria-label="Vaso ${i + 1}"></button>`).join("")}</div>` +
      (st.bum ? carta({ tipo: "¡BUM!", txt: `${st.quien} toma 1 seco de castigo`, sub: "La mesa prepara la mezcla (solo cosas que se puedan tomar).", color: "t-rojo", clave: "bum" + st.quien }) + `<div class="fila-btn">${btn("recargar", "Recargar", "b-sig xl full", "rotate-ccw")}</div>`
        : carta({ tipo: "Turno de " + turnoJ().n, txt: "Elige un vaso", sub: `Quedan ${q} vasos. Probabilidad de bum: 1 de ${q}.`, color: "t-oro", clave: "rr" + q }));
  },
  acc: {
    vaso(st, v) { const i = +v; if (st.bum || st.ab.includes(i)) return false; const j = turnoJ();
      if (i === st.bala) { st.bum = true; st.quien = j.n; sumarSorbos(j, 4); sfx("bum"); temblor(); evento("¡BUM!", `${j.n} toma 1 seco`, "#ff3d5a"); }
      else { st.ab.push(i); sfx("tic"); vibrar(20); toast("Click… te salvaste"); siguienteTurno(); } },
    recargar(st) { siguienteTurno(); Object.assign(st, { bala: rnd(6), ab: [], bum: false, quien: null }); }
  }
});

/* ─── Motor de tableros (fiesta y amor) ─── */
const TT = { v: "Verdad", r: "Reto", y: "Yo nunca", q: "¿Quién?", b: "Sorbos", tt: "Todos toman", shot: "Seco", fondo: "Fondo", selfie: "Selfie", baile: "TikTok", llama: "Llamada", beso: "Beso", regla: "Regla", silencio: "Silencio", tetoco: "Te toco", casar: "Cásense", jefe: "Jefe", castigo: "Castigo", cal: "Calavera", av: "Avanza 3", re: "Retrocede 3", c: "Comodín", s: "Descanso", pregunta: "Pregunta", masaje: "Masaje", recuerdo: "Recuerdo", cumplido: "Cumplido", juego: "Desafío", prenda: "Prenda", deseo: "Deseo", hot: "Sube de tono", abrazo: "Abrazo", start: "Salida", meta: "Meta" };
const TCOL = { v: "#18c8ff", r: "#ff3d6e", y: "#39ff9f", q: "#8f6bff", b: "#ffc233", tt: "#ffc233", shot: "#ff8a3d", fondo: "#ff5a3d", selfie: "#00e5ff", baile: "#ff4fd8", llama: "#3dd6ff", beso: "#ff2bd6", regla: "#7c5cff", silencio: "#8fd8ff", tetoco: "#c6ff3d", casar: "#ff9ae6", jefe: "#ffd86b", castigo: "#ff3d5a", cal: "#555", av: "#39ff9f", re: "#ff8a3d", c: "#ffc233", s: "#8fd8ff", pregunta: "#18c8ff", masaje: "#ff9ae6", recuerdo: "#8fd8ff", cumplido: "#ff4fd8", juego: "#7c5cff", prenda: "#ff2bd6", deseo: "#ffc233", hot: "#ff3d5a", abrazo: "#39ff9f", start: "#fff", meta: "#ffc233" };
function armarTablero(armado, tam) {
  let t = []; Object.entries(armado).forEach(([k, n]) => { for (let i = 0; i < n; i++) t.push(k); }); t = mezclar(t).slice(0, tam - 2);
  while (t.length < tam - 2) t.push("s"); return ["start", ...t, "meta"];
}
function cartaTablero(k, t, j) {
  const amor = k === "tabamor", D = amor ? CARTAS.tabamor : CARTAS.tablero, nv = nivelActual();
  let pool = Object.assign({}, D.casillas); if (aDistancia()) Object.assign(pool, D.distancia);
  const tx = a => { const lista = Array.isArray(a) ? a : porNivel(a); return llenar(sacar(`tab-${k}-${t}${Array.isArray(a) ? "" : "-" + nv}${aDistancia() ? "d" : ""}`, lista), { yo: j }); };
  switch (t) {
    case "v": case "r": return { tipo: TT[t], txt: llenar(sacarVR(t, nv, amor ? "pareja" : grupo()), { yo: j }), color: t === "v" ? "t-verdad" : "t-reto", nivel: nv, sub: "Si no cumples: " + castigoTexto() };
    case "y": return { tipo: "Yo nunca", txt: llenar(sacar("yn-" + nv, porNivel(CARTAS.yonunca))), color: "t-lima", sub: "Los que sí lo hicieron toman 1 sorbo." };
    case "q": return { tipo: "¿Quién es más probable?", txt: llenar(sacar("q-" + nv, porNivel(CARTAS.quien))), color: "t-vio", sub: "A la cuenta de 3, señalen." };
    case "b": { const c = 1 + rnd(3); sumarSorbos(j, c); return { tipo: "Sorbos", txt: `${j.n} toma ${sorbosTxt(c)}.`, color: "t-oro" }; }
    case "hot": { const up = { suave: "picante", picante: "extremo", extremo: S.adulto ? "hot" : "extremo", hot: "hot" }[nv]; const tp = rnd(2) ? "r" : "v"; return { tipo: "Sube de tono", txt: llenar(sacarVR(tp, up, "pareja"), { yo: j }), color: "t-rojo", nivel: up }; }
    case "c": j.com = (j.com || 0) + 1; guardar(); return { tipo: "Comodín", txt: `${j.n} gana un comodín extra.`, color: "t-oro" };
    case "s": return { tipo: "Descanso", txt: `${j.n} se salva esta vez.`, color: "t-hielo" };
    case "castigo": return { tipo: "Castigo", txt: llenar(sacar("cast-" + nv, porNivel(CARTAS.castigos)), { yo: j }), color: "t-rojo", sub: "Para " + j.n };
    case "meta": return { tipo: "¡Meta!", txt: amor ? llenar(`${j.n} gana. Pide un deseo a {otro} y recibe un beso de campeón/a.`, { yo: j }) : `${j.n} gana el tablero. Reparte 5 sorbos y elige el castigo del último.`, color: "t-oro" };
    case "prenda": if (nv === "suave" && !aDistancia()) return { tipo: "Prenda suave", txt: llenar(sacar(`tab-${k}-prendaS`, D.casillas.prendaSuave || ["Quítate un accesorio y pónselo a {otro}."]), { yo: j }), color: "t-rosa" }; break;
  }
  const arr = pool[t] || pool.tt || []; const hay = Array.isArray(arr) ? arr.length : Object.keys(arr).length; return { tipo: TT[t] || t, txt: hay ? tx(arr) : `${j.n}: ${TT[t] || t}`, color: /beso|abrazo|cumplido|masaje|recuerdo|deseo/.test(t) ? "t-rosa" : t === "regla" ? "t-vio" : "t-reto", sub: /shot|tt|fondo/.test(t) ? "¡Salud!" : "" };
}
function tablero(k) {
  const amor = k === "tabamor", D = amor ? CARTAS.tabamor : CARTAS.tablero, TAM = 64;
  return {
    reglas: amor ? ["Tiren el dado por turnos y cumplan la casilla: preguntas, besos, masajes, recuerdos, desafíos, prendas y deseos.", "Las casillas «Sube de tono» suben el nivel de la carta.", "Las de pelea los hacen retroceder. Gana quien llega primero a la meta."]
      : ["Tira el dado y cumple la casilla: todos toman, secos, selfies, TikTok, llamadas, reglas, silencio, te toco, cásense, jefe de la mesa y castigos.", "Las calaveras te mandan 10 casillas atrás.", "Gana quien llega primero a la meta (casilla 64)."],
    inicio: () => ({ cel: armarTablero(D.armado, TAM), pos: {}, dado: null, msg: null, fin: false, ult: null }),
    vista(st) {
      const pos = st.pos; S.jug.forEach(j => { if (pos[j.id] == null) pos[j.id] = 0; });
      const cel = st.cel.map((t, i) => { const aqui = S.jug.filter(j => pos[j.id] === i); return `<div class="casilla ${st.ult && st.ult.pos === i ? "on" : ""}" style="--cc:${TCOL[t] || "#444"}" title="${esc(TT[t] || t)}"><span>${i === 0 ? "Salida" : i === TAM - 1 ? "Meta" : esc((TT[t] || t).split(" ")[0])}</span>${aqui.length ? `<span class="fichas">${aqui.map(j => `<i style="--fc:${j.col}"></i>`).join("")}</span>` : ""}</div>`; }).join("");
      return `<div class="tablero">${cel}</div>` + (st.dado ? `<div class="dados">${dadoHTML(st.dado, { anim: true, cls: "rojo" })}</div>` : "") +
        (st.msg ? carta(Object.assign({ clave: "tb" + JSON.stringify(st.ult) }, st.msg)) : vacia(amor ? "Casilla a casilla, más cerquita" : "Tira el dado y avanza", "64 casillas hasta la meta", TT.start)) +
        (st.ult ? `<p class="info">${esc(st.ult.n)} sacó <b>${st.ult.d}</b> y está en la casilla ${st.ult.pos + 1}</p>` : "") +
        `<div class="fila-btn">${st.fin ? btn("nueva", "Nueva partida", "b-sig xl full", "rotate-ccw") : btn("tirar", "Tira · " + esc(turnoJ().n), "b-reto xl full", "dices")}</div>`;
    },
    acc: {
      nueva(st) { Object.assign(st, { cel: armarTablero(D.armado, TAM), pos: {}, dado: null, msg: null, fin: false, ult: null }); },
      tirar(st) {
        if (st.fin) return false; const j = turnoJ(), N = TAM - 1; const d = 1 + rnd(6); st.dado = d; let p = Math.min(N, (st.pos[j.id] || 0) + d), pre = ""; let t = st.cel[p];
        if (t === "av") { p = Math.min(N, p + 3); pre = "Avanzas 3 más. "; t = st.cel[p]; } else if (t === "re") { p = Math.max(0, p - 3); pre = "Retrocedes 3. "; t = st.cel[p]; }
        if (t === "cal") { const atras = amor ? 8 : 10; st.pos[j.id] = Math.max(0, p - atras); if (!amor) sumarSorbos(j, 1); st.msg = { tipo: amor ? "Pelea" : "Calavera", txt: llenar(sacar(`tab-${k}-cal`, D.casillas.cal), { yo: j }), color: "t-rojo", sub: `${j.n} retrocede ${atras} casillas.` }; st.ult = { n: j.n, d, pos: st.pos[j.id] }; sfx("no"); temblor(); siguienteTurno(); return; }
        if (["av", "re", "start"].includes(t)) t = "s";
        st.pos[j.id] = p; if (p >= N) { t = "meta"; st.fin = true; particulas("fuegos"); sfx("win"); } else sfx("dado");
        const o = cartaTablero(k, t, j); if (pre) o.sub = pre + (o.sub || ""); o.quien = j.n; st.msg = o; st.ult = { n: j.n, d, pos: p }; if (!st.fin) siguienteTurno();
      }
    }
  };
}
registrar("tablero", tablero("tablero"));
registrar("tabamor", tablero("tabamor"));

/* ─── La Gran Entrada ─── */
const PERSONAJES = ["moreno", "morenada", "diablo", "diabla", "caporal", "angel", "condor", "oso", "toba", "llamerada", "inti", "cullaguada"];
registrar("entrada", {
  reglas: ["Cada jugador baila con un personaje del Carnaval de Oruro que tiene un poder especial (se usa una sola vez). Si tu avatar es de la entrada, bailas con él.", "Tira el dado, avanza por la entrada y cumple lo que diga cada parada.", "El primero en llegar al Santuario del Socavón gana."],
  inicio() {
    /* Cada uno baila con su avatar si ese personaje tiene poder; los demás reciben uno al azar */
    const st = { pj: {}, pos: {}, usado: {}, escudo: {}, msg: null, ult: null, fin: false, elegir: null }, MAPA = { toba_oruro: "toba", condor_foto: "condor" }, libres = mezclar(PERSONAJES.slice());
    S.jug.forEach(j => { const k = MAPA[j.av] || j.av, ix = libres.indexOf(k); if (ix >= 0) { st.pj[j.id] = k; libres.splice(ix, 1); } st.pos[j.id] = 0; });
    S.jug.forEach(j => { if (!st.pj[j.id]) st.pj[j.id] = libres.length ? libres.shift() : elegir(PERSONAJES); });
    return st;
  },
  vista(st) {
    const E = CARTAS.entrada, FIN = E.mapa.length - 1, j = turnoJ(); S.jug.forEach((x, i) => { if (!st.pj[x.id]) st.pj[x.id] = PERSONAJES[i % PERSONAJES.length]; if (st.pos[x.id] == null) st.pos[x.id] = 0; });
    const pw = E.poderes[st.pj[j.id]];
    const lista = `<div class="jug-lista">${S.jug.map(x => { const w = E.poderes[st.pj[x.id]] || { nombre: "" }; return `<div class="jug-item ${x === j ? "on" : ""}" style="${x === j ? "border-color:var(--c);box-shadow:0 0 14px color-mix(in srgb,var(--c) 40%,transparent)" : ""}"><span class="avatar grande" style="--av:${x.col}"><img src="img/avatares/${st.pj[x.id]}.webp" alt=""></span><b>${esc(x.n)}<br><small style="color:var(--tx3)">${esc(w.nombre)}${st.usado[x.id] ? " · usado" : ""}${st.escudo[x.id] ? " · protegido" : ""}</small></b><span class="chip">${st.pos[x.id] + 1}/${FIN + 1}</span></div>`; }).join("")}</div>`;
    const mapa = `<div class="tablero" style="grid-template-columns:repeat(6,1fr)">${E.mapa.map((t, c) => { const aqui = S.jug.filter(x => st.pos[x.id] === c); return `<div class="casilla ${st.ult && st.ult.pos === c ? "on" : ""}" style="--cc:${{ baile: "#ff4fd8", brindis: "#ffc233", reto: "#ff3d6e", palco: "#00e5ff", pasante: "#ffd86b", castigo: "#ff3d5a", avanza: "#39ff9f", retro: "#ff8a3d", descanso: "#8fd8ff", foto: "#7c5cff" }[t]}" title="${esc(E.paradas[c] || "")}"><span>${c === FIN ? "Socavón" : esc(E.tipos[t] || t)}</span>${aqui.length ? `<span class="fichas">${aqui.map(x => `<i style="--fc:${x.col}"></i>`).join("")}</span>` : ""}</div>`; }).join("")}</div>`;
    let acc = "";
    if (st.elegir) acc = `<p class="info"><b>${esc(st.elegir.nombre)}</b>: elige a quién</p><div class="lista-sel">${S.jug.filter(x => x.id !== j.id).map(x => `<button data-act="aplicar" data-v="${x.id}">${esc(x.n)}</button>`).join("")}</div>`;
    else acc = `<div class="fila-btn dos">${st.fin ? btn("nueva", "Nueva entrada", "b-sig xl full", "rotate-ccw") : btn("tirar", "Tira · " + esc(j.n), "b-reto xl", "dices") + (pw && !st.usado[j.id] ? btn("poder", pw.nombre, "b-vio xl", "sparkles") : "")}</div>${pw && !st.usado[j.id] && !st.fin ? `<p class="info">Poder de ${esc(j.n)}: ${esc(pw.efecto)}</p>` : ""}`;
    return lista + mapa + (st.msg ? carta(Object.assign({ clave: "ge" + JSON.stringify(st.ult) + (st.msg.txt || "") }, st.msg)) : vacia("¡Que empiece la entrada!", "De la Avenida Cívica al Santuario del Socavón", "La Gran Entrada")) + acc;
  },
  acc: {
    nueva(st) { Object.assign(st, JUEGO.entrada.inicio()); },
    tirar(st, v, de, otra) {
      const E = CARTAS.entrada, FIN = E.mapa.length - 1, j = turnoJ(), d = 1 + rnd(6); let p = Math.min(FIN, st.pos[j.id] + d), t = E.mapa[p], extra = "";
      if (t === "avanza") { p = Math.min(FIN, p + 2); extra = " Avanzas 2 más."; } else if (t === "retro") { p = Math.max(0, p - 2); extra = " Retrocedes 2."; }
      st.pos[j.id] = p; st.ult = { n: j.n, d, pos: p };
      if (p >= FIN) { st.fin = true; st.msg = { tipo: "¡Llegó al Socavón!", txt: `${j.n} gana la Gran Entrada. Todos brindan por la Virgen del Socavón.`, color: "t-oro" }; particulas("fuegos"); sfx("win"); return; }
      if (st.escudo[j.id] && /reto|castigo/.test(t)) { st.escudo[j.id] = false; st.msg = { tipo: "Protegido", txt: `El ángel protege a ${j.n}: se salva de esta parada.`, color: "t-hielo" }; siguienteTurno(); return; }
      const nv = nivelActual(), cn = E.cartas_nivel[nv], pool = cn && cn[t] && nv !== "suave" ? cn[t] : (E.cartas[t] || E.cartas.descanso || ["Sigue bailando."]);
      st.msg = { tipo: `${E.paradas[p]} · ${E.tipos[t] || t}`, txt: llenar(sacar("ge-" + t + nv, pool), { yo: j }) + extra, color: { baile: "t-rosa", brindis: "t-oro", reto: "t-reto", palco: "t-verdad", pasante: "t-oro", castigo: "t-rojo", foto: "t-vio" }[t] || "t-hielo", quien: j.n };
      sfx("dado"); if (!otra) siguienteTurno();
    },
    poder(st) {
      const j = turnoJ(), E = CARTAS.entrada, pw = E.poderes[st.pj[j.id]]; if (!pw || st.usado[j.id]) return false; const a = pw.accion, FIN = E.mapa.length - 1;
      if (/^otro|cambio/.test(a)) { st.elegir = { nombre: pw.nombre, a }; return; }
      st.usado[j.id] = true; sfx("win");
      if (a === "todos") { S.jug.forEach(x => { if (x !== j) sumarSorbos(x, 1); }); st.msg = { tipo: pw.nombre, txt: "Todos los demás toman 1 sorbo.", color: "t-vio" }; }
      else if (/^yo\+/.test(a)) { st.pos[j.id] = Math.min(FIN - 1, st.pos[j.id] + +a.split("+")[1]); st.msg = { tipo: pw.nombre, txt: `${j.n} avanza ${a.split("+")[1]} casillas.`, color: "t-vio" }; }
      else if (a === "escudo") { st.escudo[j.id] = true; st.msg = { tipo: pw.nombre, txt: `${j.n} se salva de su próximo reto o castigo.`, color: "t-hielo" }; }
      else if (a === "lider-2") { const l = S.jug.reduce((m, x) => st.pos[x.id] > st.pos[m.id] ? x : m, S.jug[0]); st.pos[l.id] = Math.max(0, st.pos[l.id] - 2); st.msg = { tipo: pw.nombre, txt: `${l.n}, que iba primero, retrocede 2.`, color: "t-vio" }; }
      else if (a === "otra") { this.tirar(st, null, null, true); st.msg.sub = "Lanza toba: tira otra vez."; return; }
      else if (a === "rebano") { const l = S.jug.reduce((m, x) => st.pos[x.id] > st.pos[m.id] ? x : m, S.jug[0]); S.jug.forEach(x => { if (x !== l) st.pos[x.id] = Math.min(FIN - 1, st.pos[x.id] + 1); }); st.msg = { tipo: pw.nombre, txt: `Todos avanzan 1 menos ${l.n}.`, color: "t-vio" }; }
      else if (a === "ultimo+3") { const u = S.jug.reduce((m, x) => st.pos[x.id] < st.pos[m.id] ? x : m, S.jug[0]); st.pos[u.id] = Math.min(FIN - 1, st.pos[u.id] + 3); st.msg = { tipo: pw.nombre, txt: `${u.n}, que iba último, avanza 3.`, color: "t-vio" }; }
    },
    aplicar(st, id) {
      const j = turnoJ(), o = jugPorId(id), a = st.elegir && st.elegir.a; if (!o || !a) return false; st.usado[j.id] = true;
      if (a === "otro-3") { st.pos[o.id] = Math.max(0, st.pos[o.id] - 3); st.msg = { tipo: st.elegir.nombre, txt: `${o.n} retrocede 3 casillas.`, color: "t-rojo" }; }
      else if (a === "otro-bebe") { sumarSorbos(o, 2); st.msg = { tipo: st.elegir.nombre, txt: `${o.n} toma 2 sorbos y te pasa su próximo sorbo.`, color: "t-rosa" }; }
      else if (a === "cambio") { [st.pos[j.id], st.pos[o.id]] = [st.pos[o.id], st.pos[j.id]]; st.msg = { tipo: st.elegir.nombre, txt: `${j.n} y ${o.n} cambian de lugar.`, color: "t-vio" }; }
      st.elegir = null; sfx("win");
    }
  }
});

/* ─── Todys ─── */
registrar("todys", {
  reglas: ["El clásico de dados de las previas: en tu turno tiras uno o dos dados y cumples lo que sale.", "Con 2 dados hay más sorpresas: reglas, esclavos, retos y el temido 12."],
  inicio: () => ({ n: 1, d: null, txt: "" }),
  vista(st) {
    return `<div class="seg">${[1, 2].map(n => `<button class="${st.n === n ? "on" : ""}" data-act="cuantos" data-v="${n}">${n} ${n === 1 ? "dado" : "dados"}</button>`).join("")}</div>` +
      (st.d ? `<div class="dados">${st.d.map(v => dadoHTML(v, { anim: true })).join("")}</div>` + carta({ tipo: st.n === 1 ? `Salió ${st.d[0]}` : `Suma ${st.d[0] + st.d[1]}`, txt: st.txt, color: "t-oro", quien: turnoJ().n, clave: "td" + st.d.join() + st.txt }) : vacia("Tira los dados y cumple", "Uno o dos dados, tú eliges", "Todys")) +
      `<div class="fila-btn dos">${btn("tirar", "Tirar", "b-reto xl", "dices")}${st.d ? btn("sig", "Siguiente", "b-sig xl", "chevron-right") : ""}</div>`;
  },
  acc: {
    cuantos(st, n) { st.n = +n; st.d = null; },
    tirar(st) { st.d = tirarDados(st.n); const k = String(st.n === 1 ? st.d[0] : st.d[0] + st.d[1]); const T = st.n === 1 ? CARTAS.todys.un_dado : CARTAS.todys.dos_dados; st.txt = llenar(T[k] || "Tira otra vez."); sfx("dado"); vibrar(40); },
    sig(st) { siguienteTurno(); st.d = null; }
  }
});

/* ─── Cacho Alalay Express ─── */
function cachoJugada(v) { const c = {}; v.forEach(x => c[x] = (c[x] || 0) + 1); const k = Object.values(c).sort((a, b) => b - a), u = [...new Set(v)].sort().join("");
  if (k[0] === 5) return "grande"; if (k[0] === 4) return "poker"; if (k[0] === 3 && k[1] === 2) return "full"; if (u === "12345" || u === "23456" || u === "13456") return "escalera"; if (k[0] === 3) return "trio"; if (k[0] === 2 && k[1] === 2) return "dospares"; if (k[0] === 2) return "par"; return "tonto"; }
registrar("cacho", {
  reglas: ["Tiras los 5 dados. Toca los dados que quieres guardar y vuelve a tirar el resto una vez.", "Lo que armes decide quién toma: Grande, Póker, Full, Escalera, Trío, Dos pares, Par o nada.", "Si lo armas en el primer tiro es <b>servido</b> y vale más."],
  inicio: () => ({ v: null, g: [], tiros: 0, fin: null }),
  vista(st) {
    const j = turnoJ();
    if (!st.v) return vacia("Sacude el cubilete con fe", "Tira los 5 dados", "Cacho") + `<div class="fila-btn">${btn("tirar", "Tirar · " + esc(j.n), "b-reto xl full", "dices")}</div>`;
    const dados = `<div class="dados">${st.v.map((x, i) => dadoHTML(x, { anim: st.anim && !st.g.includes(i), cls: (st.g.includes(i) ? "guardado " : "") + "rojo", act: st.fin ? "" : "guardar", v: i })).join("")}</div>`;
    if (st.fin) { const R = CARTAS.cacho[st.fin.k]; return dados + carta({ tipo: R.nombre + (st.fin.servido ? " servido" : ""), txt: llenar(st.fin.servido ? R.servido : R.tiro), sub: st.fin.sub, color: st.fin.k === "tonto" || st.fin.k === "par" ? "t-reto" : "t-oro", quien: j.n, clave: "cf" + st.v.join() }) + `<div class="fila-btn">${btn("sig", "Siguiente jugador", "b-sig xl full", "chevron-right")}</div>`; }
    return dados + `<p class="info">Toca los dados que quieres guardar.</p><div class="fila-btn dos">${btn("tirar", "Volver a tirar", "b-reto xl", "dices")}${btn("plantar", "Plantarme", "b-ok xl", "check")}</div>`;
  },
  acc: {
    tirar(st) { if (!st.v) { st.v = tirarDados(5); st.tiros = 1; st.anim = true; sfx("dado"); const k = cachoJugada(st.v); if (["grande", "poker", "full", "escalera"].includes(k)) this._fin(st, true); return; }
      st.v = st.v.map((x, i) => st.g.includes(i) ? x : 1 + rnd(6)); st.tiros++; st.anim = true; sfx("dado"); this._fin(st, false); },
    guardar(st, i) { i = +i; st.anim = false; st.g = st.g.includes(i) ? st.g.filter(x => x !== i) : st.g.concat(i); return; },
    plantar(st) { this._fin(st, st.tiros === 1); },
    _fin(st, servido) { const k = cachoJugada(st.v), j = turnoJ(), n = nJug(), i = idxTurno(); let sub = "";
      if (k === "tonto") sumarSorbos(j, 2); if (k === "par" && !servido) sumarSorbos(j, 1);
      if (k === "dospares") { const a = S.jug[(i + 1) % n], b = S.jug[(i - 1 + n) % n]; sumarSorbos(a, servido ? 2 : 1); if (b !== a) sumarSorbos(b, servido ? 2 : 1); sub = `Toman ${a.n}${b !== a ? " y " + b.n : ""}`; }
      if (k === "grande") { S.jug.forEach(x => sumarSorbos(x, servido ? 4 : 2)); particulas("fuegos"); sfx("win"); }
      if (k === "full") sub = "Reto: " + llenar(sacarVR("r", S.adulto && nivelActual() === "hot" ? "hot" : "extremo"));
      st.fin = { k, servido, sub }; },
    sig(st) { siguienteTurno(); Object.assign(st, { v: null, g: [], tiros: 0, fin: null }); }
  }
});

/* ─── ¡Dudo! (dados de mentiroso) ─── */
registrar("dudo", {
  reglas: ["Cada jugador tiene 5 dados escondidos (los ve solo en su carta secreta). Los «1» son comodines.", "Por turnos se apuesta: «hay al menos N dados de valor X en toda la mesa». Cada apuesta debe subir la cantidad o el valor.", "Si no crees la última apuesta, di <b>¡Dudo!</b>: se cuentan los dados. Si la apuesta era cierta, el que dudó pierde un dado y toma 2 sorbos; si era falsa, pierde el que apostó."],
  inicio() { const st = { d: {}, ap: null, sel: { n: 1, v: 2 }, res: null, ronda: 1 }; S.jug.forEach(j => st.d[j.id] = tirarDados(5)); return st; },
  vista(st) {
    S.jug.forEach(j => { if (!st.d[j.id]) st.d[j.id] = tirarDados(5); });
    const j = turnoJ(), total = S.jug.reduce((s, x) => s + st.d[x.id].length, 0);
    const vivos = S.jug.filter(x => st.d[x.id].length), mesa = `<div class="marcador">${S.jug.map(x => `<span class="${x === j ? "on" : ""}">${esc(x.n)}: <b>${st.d[x.id].length}</b> dados</span>`).join("")}</div>`;
    if (vivos.length <= 1) return carta({ tipo: "¡Ganador!", txt: `${(vivos[0] || j).n} gana ¡Dudo!`, color: "t-oro", clave: "dfin" }) + `<div class="fila-btn">${btn("nueva", "Nueva partida", "b-sig xl full", "rotate-ccw")}</div>`;
    if (st.res) return carta({ tipo: "Se destaparon los dados", txt: st.res.txt, sub: st.res.sub, color: st.res.ok ? "t-lima" : "t-rojo", clave: "dres" + st.ronda }) +
      `<div class="naipes" style="gap:16px">${S.jug.map(x => `<div style="text-align:center"><b>${esc(x.n)}</b><div class="dados" style="gap:6px;margin-top:6px">${(st.res.vistos[x.id] || []).map(v => `<div class="dado" data-v="${v}" style="width:38px;height:38px;padding:6px;border-radius:9px">${"<i style='width:7px;height:7px'></i>".repeat(9)}</div>`).join("")}</div></div>`).join("")}</div>` + mesa + `<div class="fila-btn">${btn("ronda", "Siguiente ronda", "b-sig xl full", "dices")}</div>`;
    const mios = S.jug.map(x => secreto(x, `<div class="dados">${st.d[x.id].map(v => dadoHTML(v)).join("")}</div>`, "Ver mis dados")).join("");
    const sel = `<div class="panel"><h3>Apuesta de ${esc(j.n)}</h3><div class="fila-btn" style="align-items:center">${btn("n", "−", "b-vidrio sm", "", { v: -1 })}<span class="chip" style="font-size:18px">${st.sel.n} ${st.sel.n === 1 ? "dado" : "dados"}</span>${btn("n", "+", "b-vidrio sm", "", { v: 1 })}</div>
      <div class="dados" style="margin-top:10px">${[2, 3, 4, 5, 6].map(v => dadoHTML(v, { act: "v", v, cls: st.sel.v === v ? "guardado" : "" })).join("")}</div></div>`;
    return mesa + (st.ap ? carta({ tipo: "Apuesta actual", txt: `${st.ap.n} × ${st.ap.v}`, sub: `La hizo ${jugPorId(st.ap.de).n}. Hay ${total} dados en la mesa.`, color: "t-oro", clave: "ap" + st.ap.n + st.ap.v + st.ap.de }) : vacia(`Ronda ${st.ronda}`, `Hay ${total} dados en la mesa. Empieza ${j.n}.`)) + sel +
      `<div class="fila-btn dos">${btn("apostar", "Apostar " + st.sel.n + " × " + st.sel.v, "b-reto", "target")}${st.ap ? btn("dudo", "¡Dudo!", "b-no", "eye") : ""}</div>` + mios;
  },
  acc: {
    n(st, d) { st.sel.n = Math.max(1, st.sel.n + +d); }, v(st, v) { st.sel.v = +v; },
    apostar(st) { const a = st.ap, s = st.sel; if (a && !(s.n > a.n || (s.n === a.n && s.v > a.v))) { toast("Tienes que subir la cantidad o el valor."); return false; } st.ap = { n: s.n, v: s.v, de: turnoJ().id }; sfx("carta"); siguienteTurno(); },
    dudo(st) { const a = st.ap; if (!a) return false; const cnt = S.jug.reduce((s, x) => s + st.d[x.id].filter(v => v === a.v || v === 1).length, 0), ok = cnt >= a.n;
      const duda = turnoJ(), apo = jugPorId(a.de), pierde = ok ? duda : apo; const vistos = {}; S.jug.forEach(x => vistos[x.id] = st.d[x.id].slice());
      st.d[pierde.id] = st.d[pierde.id].slice(1); sumarSorbos(pierde, 2); st.res = { ok, vistos, txt: `Había ${cnt} dados de ${a.v} (contando los 1).`, sub: `${ok ? "La apuesta era cierta" : "La apuesta era falsa"}: ${pierde.n} pierde un dado y toma 2 sorbos.` };
      ponerTurno(S.jug.indexOf(pierde)); sfx(ok ? "no" : "win"); temblor(); },
    ronda(st) { S.jug.forEach(x => st.d[x.id] = tirarDados(st.d[x.id].length)); st.ap = null; st.res = null; st.sel = { n: 1, v: 2 }; st.ronda++; if (!st.d[turnoJ().id].length) siguienteTurno(); },
    nueva(st) { Object.assign(st, JUEGO.dudo.inicio()); }
  }
});

/* ─── Cacho anotador ─── Mesa de paño verde, como el «Cacho Anotador» original.
   st.h[idJugador][casilla] = { p: puntos, x: tachada, sv: servida }. La partida se guarda sola (c2_anotador). */
const AN_CAS = { uno: { s: "1", n: "Balas", c: 1 }, dos: { s: "2", n: "Tontos", c: 2 }, tres: { s: "3", n: "Trenes", c: 3 }, cuatro: { s: "4", n: "Cuadras", c: 4 }, cinco: { s: "5", n: "Quinas", c: 5 }, seis: { s: "6", n: "Senas", c: 6 },
  escalera: { s: "E", n: "Escalera", a: 20 }, full: { s: "F", n: "Full", a: 30 }, poker: { s: "P", n: "Póker", a: 40 }, grande: { s: "G", n: "Grande", a: 50 } };
const AN_FILAS = ["uno", "escalera", "cuatro", "dos", "full", "cinco", "tres", "poker", "seis"];
const AN_GUARDA = "c2_anotador";
const anHoja = (st, id) => (st.h[id] = st.h[id] || {});
const anTotal = (st, id) => Object.values(anHoja(st, id)).reduce((s, a) => s + (+a.p || 0), 0);
const anLlenas = (st, id) => Object.keys(anHoja(st, id)).length;
const anCompleto = (st, id) => anLlenas(st, id) >= 10;
const anDormida = st => S.jug.find(x => { const g = anHoja(st, x.id).grande; return g && g.sv; });
const anTerminada = st => S.jug.length > 0 && (S.jug.every(x => anCompleto(st, x.id)) || !!anDormida(st));
function anSiguiente(st, desde) {
  const n = S.jug.length, i0 = Math.max(0, S.jug.findIndex(x => x.id === desde));
  for (let k = 1; k <= n; k++) { const j = S.jug[(i0 + k) % n]; if (!anCompleto(st, j.id)) return j.id; }
  return desde;
}
function anNormalizar(st) {
  if (!st.h || typeof st.h !== "object") st.h = {}; if (!Array.isArray(st.hist)) st.hist = [];
  S.jug.forEach(x => { const h = anHoja(st, x.id); Object.keys(h).forEach(k => { const v = h[k];
    if (!AN_CAS[k] || v == null) delete h[k]; else if (typeof v === "number") h[k] = v < 0 ? { p: 0, x: true } : { p: v }; }); });
  const ids = S.jug.map(x => x.id);
  if (!ids.includes(st.turno)) st.turno = ids[0]; if (!ids.includes(st.ver)) st.ver = st.turno;
}
function anCelda(k, a, extra) {
  const i = AN_CAS[k], centro = a && a.x ? `<span class="tache">✕</span>` : a ? `<span class="valor">${+a.p || 0}</span>` : `<span class="fantasma">${i.s}</span>`;
  return `<button class="celda ${i.c ? "" : "juego"} ${extra || ""}" data-act="casilla" data-v="${k}" aria-label="${i.n}${a ? ": " + (a.x ? "tachada" : a.p) : ", vacía"}"><span class="sigla">${i.s}</span>${a && a.sv ? `<span class="s">S</span>` : ""}${centro}</button>`;
}
const anOp = (ic, t, d, pt, cls, v) => `<button class="op ${cls}" data-act="anotar" data-v="${v}"><span class="ic">${ic}</span><span class="tx"><b>${t}</b><small>${d}</small></span><span class="pt">${pt}</span></button>`;
function anHojaHTML(st) {
  const ver = jugPorId(st.ver), fin = anTerminada(st); let h = "";
  if (st.cas && ver) {
    const i = AN_CAS[st.cas], actual = anHoja(st, ver.id)[st.cas];
    h = `<div class="asa"></div><h2>${i.c ? `${i.n} (${i.s})` : i.n}</h2><p class="quien">${st.ver === st.turno ? esc(ver.n) : "Corrigiendo a " + esc(ver.n)}</p>`;
    if (i.c) h += `<p class="pregunta">¿Cuántos dados de ${i.c}?</p><div class="cantidades">${[1, 2, 3, 4, 5].map(n => `<button class="cant" data-act="anotar" data-v="${n * i.c}"><span class="tecla">${n}</span><b>${n * i.c}</b><small>${n} dado${n > 1 ? "s" : ""}</small></button>`).join("")}</div>`;
    else { const g = st.cas === "grande"; h += anOp("✓", "Armada", "En el 2.º tiro", i.a, "", i.a) + anOp("★", g ? "Servida: ¡Dormida!" : "Servida", g ? "En el 1.er tiro, gana la partida" : "En el 1.er tiro", g ? "🏆" : i.a + 5, "dest", (i.a + 5) + "s"); }
    h += anOp("✕", "Tachar", "Anotar 0 en esta casilla", "X", "rojo", "x");
    if (actual) h += `<button class="borrar" data-act="anotar" data-v="-">⌫ Borrar anotación</button>`;
  } else if (st.hoja === "nueva") {
    h = `<div class="caja-dlg"><h3>¿Nueva partida?</h3><p>Se borrarán todas las anotaciones. Los jugadores se mantienen.</p><div class="acciones"><button data-act="cerrar">Cancelar</button><button class="si" data-act="nuevaSi">Sí, nueva</button></div></div>`;
  } else if (st.hoja === "pos") {
    const orden = S.jug.slice().sort((a, b) => anTotal(st, b.id) - anTotal(st, a.id)), d = anDormida(st);
    h = `<div class="asa"></div>` + (d ? `<div class="medalla">🏆</div><p class="dormida">¡DORMIDA!</p><p class="quien">${esc(d.n)} sacó Grande servida y gana la partida.</p>` : `<h2>${fin ? "Resultado final" : "Tabla de posiciones"}</h2>`) +
      orden.map((x, i) => `<div class="pos"><span class="num ${i === 0 ? "oro" : ""}">${i + 1}</span><span class="tx">${esc(x.n)}<small>${anLlenas(st, x.id)}/10 casillas</small></span><span class="v">${anTotal(st, x.id)}</span></div>`).join("") +
      (fin ? `<button class="cta" data-act="nuevaSi">Jugar otra vez</button>` : "");
  } else return "";
  return `<div class="can-velo"><div class="can-fondo" data-act="cerrar"></div><div class="hoja" role="dialog" aria-modal="true">${h}</div></div>`;
}
registrar("anotador", {
  reglas: ["<b>Objetivo:</b> llenar las 10 casillas y sumar más puntos que los demás. Jueguen con sus dados y cubilete de verdad: aquí se lleva la cuenta.",
    "<b>Tu turno:</b> lanzas los 5 dados. Puedes volver a tirar los que quieras <b>una vez</b>.",
    "<b>Anotas una casilla por turno</b>, la que tú elijas: tócala y elige cuántos dados o el juego. El turno pasa solo.",
    "<b>Números</b> (Balas, Tontos, Trenes, Cuadras, Quinas y Senas): sumas los dados de ese número. Ej: tres 5 = 15.",
    "<b>Servida:</b> si el juego sale en el 1.er tiro vale +5. Si sale en el 2.º es <b>armada</b>.",
    `<b>Juegos:</b><table class="tabla" style="margin-top:6px"><tr><th></th><th>Cómo es</th><th>Armada</th><th>Servida</th></tr><tr><td>Escalera</td><td>5 seguidos</td><td>20</td><td><b>25</b></td></tr><tr><td>Full</td><td>3 iguales + 2 iguales</td><td>30</td><td><b>35</b></td></tr><tr><td>Póker</td><td>4 iguales</td><td>40</td><td><b>45</b></td></tr><tr><td>Grande</td><td>5 iguales</td><td>50</td><td><b>Gana</b></td></tr></table>`,
    "<b>Tachar:</b> si no te sirve nada, tachas una casilla y vale 0.",
    "<b>Dormida:</b> Grande servida (5 iguales al primer tiro) gana la partida al instante.",
    "Toca el nombre de otro jugador para ver su hoja y corregirla. <b>↶</b> deshace la última anotación. La partida se guarda sola."],
  sinTurno: true,
  inicio() {
    const st = { h: {}, hist: [], turno: null, ver: null, cas: null, hoja: null }, g = ls.get(AN_GUARDA, null);
    if (g && g.h && typeof g.h === "object") { Object.assign(st, { h: g.h, hist: Array.isArray(g.hist) ? g.hist : [], turno: g.turno, ver: g.ver });
      if (Object.values(st.h).some(x => x && Object.keys(x).length)) setTimeout(() => toast("Se recuperó tu partida guardada. Para empezar de cero: ⋮ → Nueva partida", 4500), 400); }
    return st;
  },
  vista(st) {
    anNormalizar(st); const ver = jugPorId(st.ver); if (!ver) return vacia("Agrega jugadores para anotar", "Toca el ícono de jugadores arriba", "Cacho");
    try { ls.set(AN_GUARDA, { h: st.h, hist: st.hist.slice(-120), turno: st.turno, ver: st.ver }); } catch (e) {}
    const fin = anTerminada(st), hj = anHoja(st, ver.id), mio = st.ver === st.turno && !fin, tj = jugPorId(st.turno) || ver;
    const chips = S.jug.map(x => `<button class="an-chip ${x.id === st.ver ? "sel" : ""} ${x.id === st.turno && !fin ? "turno" : ""}" data-act="ver" data-v="${x.id}"><span class="n">${esc(x.n)}</span><span class="t">${anTotal(st, x.id)}</span></button>`).join("");
    const aviso = fin ? "Partida terminada" : mio ? `Turno de ${esc(ver.n)}: toca una casilla para anotar` : `Viendo a ${esc(ver.n)} (turno de ${esc(tj.n)}). Puedes corregir.`;
    return `<div class="can">
      <div class="can-barra"><h1>Cacho</h1>
        <button class="can-ib" data-act="deshacer" aria-label="Deshacer" title="Deshacer (Ctrl+Z)" ${st.hist.length ? "" : "disabled"}>↶</button>
        <button class="can-ib" data-act="pos" aria-label="Posiciones" title="Posiciones">🏆</button>
        <button class="can-ib" id="canMenuBtn" aria-label="Menú" title="Menú">⋮</button>
        <div class="can-menu" id="canMenu" hidden><button data-act="nueva">Nueva partida</button><button data-motor="jugadores">Cambiar jugadores</button><button data-motor="reglas">Reglas del juego</button></div>
      </div>
      <div class="can-cuerpo">
        <aside class="can-lat"><p class="titulo-lat">JUGADORES</p><div class="an-chips">${chips}</div><div class="aviso ${mio ? "mio" : ""}">${aviso}</div>
          <div class="atajos"><kbd>Clic</kbd> en una casilla para anotar<br><kbd>1</kbd>–<kbd>5</kbd> cantidad de dados · <kbd>A</kbd> armada · <kbd>S</kbd> servida · <kbd>X</kbd> tachar<br><kbd>Ctrl</kbd>+<kbd>Z</kbd> deshacer · <kbd>Esc</kbd> cerrar</div></aside>
        <div class="can-prin">
          <div class="an-tablero"><h2 class="nombre-tab">${esc(ver.n)}</h2><div class="rejilla">${AN_FILAS.map(k => anCelda(k, hj[k])).join("")}</div><div class="grande-wrap">${anCelda("grande", hj.grande, "grande")}</div></div>
          <div class="total"><span class="c">${anLlenas(st, ver.id)}/10 casillas</span><span class="l">TOTAL</span><span class="v">${anTotal(st, ver.id)}</span></div>
        </div>
      </div>${anHojaHTML(st)}</div>`;
  },
  despues(raiz) {
    const cu = $("#jCuerpo"); if (cu) cu.classList.toggle("j-sobre", !!$(".can-velo", raiz));
    const b = $("#canMenuBtn", raiz), m = $("#canMenu", raiz);
    if (b && m) { b.onclick = e => { e.stopPropagation(); m.hidden = !m.hidden; sfx("click"); }; m.onclick = () => { m.hidden = true; }; }
    /* Con el menú abierto, tocar fuera solo lo cierra (no abre la casilla de abajo). */
    raiz.onclick = e => { const mm = $("#canMenu", raiz); if (mm && !mm.hidden && !e.target.closest("#canMenu,#canMenuBtn")) { mm.hidden = true; e.stopPropagation(); } };
  },
  alSalir() { const cu = $("#jCuerpo"); if (cu) cu.classList.remove("j-sobre"); },
  acc: {
    ver(st, id) { if (!jugPorId(id)) return false; st.ver = id; st.cas = null; st.hoja = null; },
    casilla(st, k) { if (!AN_CAS[k]) return false; anNormalizar(st); if (anTerminada(st)) { st.hoja = "pos"; return; } st.cas = k; st.hoja = null; },
    anotar(st, v) {
      anNormalizar(st); const k = st.cas, i = AN_CAS[k], j = jugPorId(st.ver); if (!i || !j) return false;
      const h = anHoja(st, j.id), ant = h[k] || null; v = String(v); let r;
      if (v === "-") r = null; else if (v === "x") r = { p: 0, x: true };
      else { const sv = /s$/.test(v), p = parseInt(v, 10);
        if (i.c ? (sv || p % i.c || p < i.c || p > 5 * i.c) : p !== i.a + (sv ? 5 : 0)) return false;
        r = sv ? { p, sv: true } : { p }; }
      st.cas = null; if (r === null && !ant) return;
      st.hist.push({ j: j.id, k, ant, turno: st.turno }); if (st.hist.length > 200) st.hist.shift();
      if (r === null) delete h[k]; else h[k] = r;
      if (st.ver === st.turno && !ant && r !== null) { st.turno = anSiguiente(st, st.turno); st.ver = st.turno; }
      vibrar(15);
      if (k === "grande" && r && r.sv) { st.ver = j.id; st.hoja = "pos"; sfx("win"); particulas("fuegos"); }
      else if (anTerminada(st)) { st.hoja = "pos"; sfx("win"); particulas("confeti", 90); }
      else sfx(r && r.x ? "no" : "ok");
    },
    deshacer(st) { const m = st.hist.pop(); if (!m) return false; const h = anHoja(st, m.j); if (m.ant) h[m.k] = m.ant; else delete h[m.k]; st.turno = m.turno; st.ver = m.j; st.cas = null; st.hoja = null; toast("Anotación deshecha"); },
    pos(st) { st.cas = null; st.hoja = "pos"; },
    cerrar(st) { st.cas = null; st.hoja = null; },
    nueva(st) { st.cas = null; st.hoja = "nueva"; },
    nuevaSi(st) { st.h = {}; st.hist = []; st.turno = S.jug.length ? S.jug[0].id : null; st.ver = st.turno; st.cas = null; st.hoja = null; toast("Nueva partida"); }
  }
});
/* Teclado en computadora: 1–5 dados · A armada · S servida · X tachar · Supr borrar · Ctrl+Z deshacer · Esc cerrar */
document.addEventListener("keydown", e => {
  if (M.id !== "anotador" || !M.st || !M.st.h || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector("#capas .capa") || (window.NET && NET.esInvitado())) return;
  const st = M.st, k = e.key.toLowerCase(), i = st.cas && AN_CAS[st.cas], mod = e.ctrlKey || e.metaKey; let act = null, v;
  if (k === "escape" && (st.cas || st.hoja)) act = "cerrar";
  else if (mod && k === "z") { if (!st.cas && !st.hoja) act = "deshacer"; }
  else if (i && !mod && !e.altKey) {
    if (i.c && k >= "1" && k <= "5") { act = "anotar"; v = String(+k * i.c); }
    else if (!i.c && k === "a") { act = "anotar"; v = String(i.a); }
    else if (!i.c && k === "s") { act = "anotar"; v = (i.a + 5) + "s"; }
    else if (k === "x") { act = "anotar"; v = "x"; }
    else if ((k === "delete" || k === "backspace") && anHoja(st, st.ver)[st.cas]) { act = "anotar"; v = "-"; }
  }
  if (act) { e.preventDefault(); sfx("click"); ejecutar(act, v); }
});

/* ─── Pasanaku de sorbos ─── */
registrar("pasanaku", {
  reglas: ["Como en el pasanaku de verdad: todos aportan y a uno le toca.", "En tu turno pones 1 sorbo en el pozo y tiras el dado.", "Si sale el número de la suerte, te llevas el pozo: te lo tomas tú o lo repartes."],
  inicio: () => ({ suerte: 1 + rnd(6), pozo: 0, d: null, gan: null }),
  vista(st) {
    const j = turnoJ();
    const cab = `<div class="marcador"><span>Número de la suerte: <b>${st.suerte}</b></span><span>Pozo: <b>${st.pozo} sorbos</b></span></div>`;
    if (st.gan) return cab + (st.d ? `<div class="dados">${dadoHTML(st.d, { anim: true, cls: "rojo" })}</div>` : "") + carta({ tipo: "¡Le tocó el pasanaku!", txt: `${st.gan.n} se lleva ${st.gan.pozo} sorbos`, sub: "¿Te lo tomas tú o lo repartes?", color: "t-oro", clave: "pg" + st.gan.n + st.gan.pozo }) +
      `<div class="fila-btn dos">${btn("tomar", "Me lo tomo", "b-no", "beer")}${btn("repartir", "Lo reparto", "b-ok", "share-2")}</div>`;
    return cab + (st.d ? `<div class="dados">${dadoHTML(st.d, { anim: true, cls: "rojo" })}</div>` + carta({ tipo: "Salió " + st.d, txt: "No te tocó… todavía.", color: "t-vio", clave: "pd" + st.pozo }) : vacia("Aporta tu sorbo y tira", `El número de la suerte es el ${st.suerte}`, "Pasanaku")) +
      `<div class="fila-btn">${btn("aportar", "Aportar 1 sorbo y tirar · " + esc(j.n), "b-sig xl full", "dices")}</div>`;
  },
  acc: {
    aportar(st) { const j = turnoJ(); st.pozo++; st.d = 1 + rnd(6); sfx("dado"); if (st.d === st.suerte) { st.gan = { id: j.id, n: j.n, pozo: st.pozo }; sfx("win"); particulas("confeti", 90); } else siguienteTurno(); },
    tomar(st) { const j = jugPorId(st.gan.id); sumarSorbos(j, st.gan.pozo); toast(`${j.n} se toma ${sorbosTxt(st.gan.pozo)}. ¡Salud!`); this._nuevo(st); },
    repartir(st) { toast(`${st.gan.n} reparte ${st.gan.pozo} sorbos como quiera.`); this._nuevo(st); },
    _nuevo(st) { siguienteTurno(); Object.assign(st, { suerte: 1 + rnd(6), pozo: 0, d: null, gan: null }); }
  }
});

/* ─── La Torre ─── */
registrar("torre", {
  reglas: ["Por turnos saca un bloque de la torre: cada bloque trae una carta (pregunta o reto) del nivel elegido.", "Si no la cumples, tomas los sorbos que dice la carta.", "Mientras más bloques faltan, más fácil se cae. Si la tumbas: 1 seco."],
  inicio: () => ({ fuera: [], c: null, cae: false }),
  vista(st) {
    const PISOS = 12;
    const torre = `<div class="torre ${st.cae ? "cae" : ""}">${Array.from({ length: PISOS }, (_, p) => `<div class="tpiso">${[0, 1, 2].map(b => { const k = p * 3 + b, f = st.fuera.includes(k); return `<button class="bloque ${f ? "fuera" : ""}" data-act="bloque" data-v="${k}" ${f || st.cae ? "disabled" : ""} aria-label="Bloque"></button>`; }).join("")}</div>`).join("")}</div>`;
    if (st.cae) return torre + carta({ tipo: "¡Se cayó la torre!", txt: `${turnoJ().n} la tumbó: 1 seco`, color: "t-rojo", clave: "cae" }) + `<div class="fila-btn">${btn("armar", "Armar de nuevo", "b-sig xl full", "rotate-ccw")}</div>`;
    return (st.c ? carta({ tipo: st.c.tipo, txt: st.c.txt, nivel: nivelActual(), color: /reto/i.test(st.c.tipo) ? "t-reto" : "t-verdad", sub: `Si no cumples: ${sorbosTxt(st.c.castigo)}`, quien: "Para " + turnoJ().n, clave: st.c.txt }) +
      `<div class="fila-btn dos">${btn("ok", "Cumplió", "b-ok", "check")}${btn("no", "No cumplió", "b-no", "circle-x")}</div>` : vacia("Pulso firme", `${turnoJ().n}, saca un bloque`, "La Torre")) + torre;
  },
  acc: {
    bloque(st, k) { if (st.c || st.cae) { toast("Primero cumple la carta"); return false; } k = +k; st.fuera.push(k); const prob = Math.max(0, (st.fuera.length - 8) * .035);
      if (Math.random() < prob) { st.cae = true; sumarSorbos(turnoJ(), 4); sfx("bum"); temblor(); evento("¡Se cayó!", `${turnoJ().n} toma 1 seco`, "#ff3d5a"); return; }
      const c = sacar("torre-" + nivelActual(), porNivel(CARTAS.torre)); st.c = { tipo: c.tipo, txt: llenar(c.texto), castigo: Math.max(1, Math.min(4, +c.castigo || 1)) }; sfx("carta"); },
    ok(st) { resultado(st, true); st.c = null; }, no(st) { resultado(st, false, { sorbos: st.c.castigo }); st.c = null; },
    armar(st) { siguienteTurno(); Object.assign(st, { fuera: [], c: null, cae: false }); }
  }
});
