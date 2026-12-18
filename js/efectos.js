/* =====================================================================
   EFECTOS · solo presentación: no cambian ningún juego, carta ni regla.
     01 · CARRUSEL GUIADO POR SCROLL ........ js/interfaz.js (la rueda del inicio)
     02 · SPLIT TEXT ........................ splitText()
     03 · ODÓMETRO .......................... odo()
     04 · BOTÓN MAGNÉTICO ................... iniciarMagnetico()
     05 · HOVER IMAGE REVEAL ................ iniciarReveal()
     06 · FLY TO CART (adaptado) ............ volar(), y las cartas mazo → centro → descarte
   Todo anima solo transform y opacity (el círculo del reveal usa clip-path, como se pidió).
   Con «reducir movimiento» activo no hay giros ni vuelos: solo cambios simples.
   ===================================================================== */
"use strict";

const FX = (() => {
  const MQ = matchMedia("(prefers-reduced-motion: reduce)");
  const RM = () => MQ.matches;
  const FINO = matchMedia("(hover: hover) and (pointer: fine)");
  const raf2 = fn => requestAnimationFrame(() => requestAnimationFrame(fn));

  /* Cartas personalizadas (img/carnaval): caras según la intensidad y dorsos con los personajes */
  const DORSOS = ["angel", "caporal", "condor", "condor_foto", "cullaguada", "diabla", "diablo", "diablo_dragon", "inti", "llamerada", "morenada", "moreno", "oso", "toba", "toba_oruro"];
  const dorsoUrl = k => `img/carnaval/${k}.webp`;
  const dorsoAzar = (sin) => { const l = DORSOS.filter(d => d !== sin); return l[rnd(l.length)]; };
  const MARCO_NIVEL = { suave: "hielo", picante: "dorada", extremo: "rayos", hot: "fuego" };

  /* ------------------------------------------------------------- 02 · SPLIT TEXT
     Cada letra en su propio span: entra desde abajo (translateY(105%) → 0) con un retraso de índice × 22 ms. */
  function splitText(el, texto, sinAnim) {
    if (!el) return;
    texto = String(texto == null ? el.textContent : texto).replace(/\s+/g, " ").trim();
    let i = 0;
    const palabras = texto.split(" ").map(w => `<span class="st-p">${[...w].map(ch => `<span class="st-l" style="--i:${i++}">${esc(ch)}</span>`).join("")}</span>`).join(" ");
    el.innerHTML = `<span class="sr">${esc(texto)}</span><span class="st" aria-hidden="true">${palabras}</span>`;
    el.dataset.st = texto;
    el.classList.remove("st-on");
    if (RM() || sinAnim) { el.classList.add("st-on"); return; }
    raf2(() => el.classList.add("st-on"));
  }

  /* ------------------------------------------------------------- 03 · ODÓMETRO
     Cada dígito es una columna 0–9 que se desliza con translateY, como un cuentakilómetros. */
  const COL = Array.from({ length: 10 }, (_, d) => `<span>${d}</span>`).join("");
  function odo(el, valor, desde) {
    if (!el) return;
    const a = String(valor);
    const prev = desde != null ? String(desde) : el.dataset.odo != null ? el.dataset.odo : a.replace(/\d/g, "0");
    if (el.dataset.odo === a && el.querySelector(".odo-w") && desde == null) return;
    el.dataset.odo = a; el.classList.add("odo");
    const pd = [...prev].filter(c => c >= "0" && c <= "9").reverse();
    const chars = [...a]; let r = chars.filter(c => c >= "0" && c <= "9").length;
    const celdas = chars.map(c => {
      if (c < "0" || c > "9") return `<span class="odo-c">${c === " " ? "&nbsp;" : esc(c)}</span>`;
      r--; const f = +(pd[r] || 0);
      return `<span class="odo-d"><span class="odo-col" data-a="${c}" style="transform:translateY(-${f * 10}%);--k:${r}">${COL}</span></span>`;
    }).join("");
    el.innerHTML = `<span class="sr">${esc(a)}</span><span class="odo-w" aria-hidden="true">${celdas}</span>`;
    const cols = el.querySelectorAll(".odo-col");
    if (RM()) { cols.forEach(c => { c.style.transform = `translateY(-${c.dataset.a * 10}%)`; }); return; }
    raf2(() => cols.forEach(c => { c.classList.add("va"); c.style.transform = `translateY(-${c.dataset.a * 10}%)`; }));
  }

  /* ------------------------------------------------------------- 04 · BOTÓN MAGNÉTICO
     Con mouse: el botón se pega al cursor cuando se acerca (28 % en X y 35 % en Y) y vuelve suave al soltarlo.
     En pantallas táctiles (sin hover): se hunde un poco al presionarlo y rebota al soltar. */
  const MAG = ".magnetic";
  function iniciarMagnetico() {
    document.addEventListener("pointerdown", e => {
      if (e.pointerType === "mouse") return;
      const b = e.target.closest(MAG); if (b && !b.disabled) { b.classList.remove("rebota"); b.classList.add("presiona"); }
    }, { passive: true });
    const soltar = () => document.querySelectorAll(`${MAG}.presiona`).forEach(b => {
      b.classList.remove("presiona"); if (RM()) return;
      b.classList.add("rebota"); setTimeout(() => b.classList.remove("rebota"), 480);
    });
    document.addEventListener("pointerup", soltar, { passive: true });
    document.addEventListener("pointercancel", soltar, { passive: true });

    let px = -1e4, py = -1e4, enCola = false;
    const pegados = new Set();
    const cuadro = () => {
      enCola = false;
      if (!FINO.matches || RM()) return;
      const cerca = new Set(); let mejor = null, md = 1e9;
      /* solo se pega el botón más cercano al cursor (así dos botones vecinos nunca se montan) */
      document.querySelectorAll(MAG).forEach(b => {
        if (b.disabled) return;
        const r = b.getBoundingClientRect(); if (!r.width) return;
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = px - cx, dy = py - cy;
        if (Math.abs(dx) < r.width / 2 + 40 && Math.abs(dy) < r.height / 2 + 40) {
          const fuera = Math.max(0, Math.abs(dx) - r.width / 2) + Math.max(0, Math.abs(dy) - r.height / 2);
          if (fuera < md) { md = fuera; mejor = { b, dx, dy }; }
        }
      });
      if (mejor) {
        const { b, dx, dy } = mejor; cerca.add(b); b.classList.add("mag-on");
        b.style.translate = `${(dx * .28).toFixed(1)}px ${(dy * .35).toFixed(1)}px`;
      }
      pegados.forEach(b => { if (!cerca.has(b)) { b.classList.remove("mag-on"); b.style.translate = ""; } });
      pegados.clear(); cerca.forEach(b => pegados.add(b));
    };
    document.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      px = e.clientX; py = e.clientY;
      if (!enCola) { enCola = true; requestAnimationFrame(cuadro); }
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { px = py = -1e4; requestAnimationFrame(cuadro); });
    addEventListener("scroll", () => { if (pegados.size && !enCola) { enCola = true; requestAnimationFrame(cuadro); } }, { passive: true });
  }

  /* ------------------------------------------------------------- 05 · HOVER IMAGE REVEAL
     Al pasar el mouse por un nombre con data-reveal aparece su vista previa: sigue al cursor y se abre con clip-path: circle().
     En el celular aparece al mantener presionado y se oculta al soltar (sin abrir nada). */
  let _sinClic = false;
  function iniciarReveal() {
    const caja = document.createElement("div");
    caja.className = "reveal"; caja.setAttribute("aria-hidden", "true"); caja.innerHTML = "<i></i><b></b>";
    document.body.appendChild(caja);
    const img = caja.firstChild, txt = caja.lastChild;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, on = false, src = "";
    const bucle = () => {
      x += (tx - x) * .2; y += (ty - y) * .2;
      caja.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      raf = on || Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(bucle) : 0;
    };
    const ver = (el, cx, cy) => {
      const s = el.dataset.reveal; if (!s) return;
      if (s !== src) { src = s; img.style.backgroundImage = `url("${s}")`; }
      txt.textContent = el.dataset.revealTxt || "";
      if (!on) { x = tx = cx; y = ty = cy; }
      on = true; caja.classList.add("on");
      if (!raf) raf = requestAnimationFrame(bucle);
    };
    const ocultar = () => { on = false; caja.classList.remove("on"); };
    document.addEventListener("pointerover", e => {
      if (e.pointerType !== "mouse") return;
      const el = e.target.closest("[data-reveal]"); if (el) ver(el, e.clientX, e.clientY);
    });
    document.addEventListener("pointermove", e => { if (e.pointerType === "mouse" && on) { tx = e.clientX; ty = e.clientY; } }, { passive: true });
    document.addEventListener("pointerout", e => {
      if (e.pointerType !== "mouse") return;
      const el = e.target.closest("[data-reveal]");
      if (el && !el.contains(e.relatedTarget)) ocultar();
    });
    addEventListener("scroll", () => { if (on && FINO.matches) ocultar(); }, { passive: true });
    /* Táctil: mantener presionado */
    let timer = 0, sx = 0, sy = 0;
    document.addEventListener("touchstart", e => {
      const el = e.target.closest("[data-reveal]"); if (!el) return;
      const t = e.touches[0]; sx = t.clientX; sy = t.clientY;
      clearTimeout(timer);
      timer = setTimeout(() => { _sinClic = true; ver(el, sx, sy - 90); vibrar(12); }, 380);
    }, { passive: true });
    document.addEventListener("touchmove", e => {
      const t = e.touches[0];
      if (on) { tx = t.clientX; ty = t.clientY - 90; }
      else if (Math.hypot(t.clientX - sx, t.clientY - sy) > 10) clearTimeout(timer);
    }, { passive: true });
    const fin = () => { clearTimeout(timer); if (on) ocultar(); if (_sinClic) setTimeout(() => { _sinClic = false; }, 450); };
    document.addEventListener("touchend", fin, { passive: true });
    document.addEventListener("touchcancel", fin, { passive: true });
    /* Al soltar después de mantener presionado no se abre el juego */
    document.addEventListener("click", e => { if (_sinClic && e.target.closest("[data-reveal]")) { _sinClic = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    document.addEventListener("contextmenu", e => { if (e.target.closest("[data-reveal]")) e.preventDefault(); });
  }

  /* Tests: la letra de cada opción se abre con un círculo (clip-path) al pasar el mouse o al presionarla */
  document.addEventListener("pointerover", e => {
    const o = e.target.closest && e.target.closest(".opcion"); if (!o) return;
    const r = o.getBoundingClientRect(); o.style.setProperty("--rx", `${Math.round(e.clientX - r.left)}px`); o.style.setProperty("--ry", `${Math.round(e.clientY - r.top)}px`);
  }, { passive: true });

  /* ------------------------------------------------------------- 06 · FLY TO CART (adaptado)
     Un elemento vuela en arco (curva hecha con Math.sin) de un punto a otro con element.animate(), en unos 850 ms. */
  function volar(nodo, de, a, o = {}) {
    const { dur = 850, arco = .32, giro = 0, giroDe = 0, medida = "de", desvanece = false, z = 140 } = o;
    const A = de instanceof Element ? de.getBoundingClientRect() : de;
    const B = a instanceof Element ? a.getBoundingClientRect() : a;
    if (RM() || !A || !B || !nodo.animate || !A.width || !B.width) return Promise.resolve();
    const P = medida === "a" ? B : A;
    nodo.classList.add("volador");
    nodo.style.cssText += `;--cw:${P.width}px;position:fixed;left:${P.left}px;top:${P.top}px;width:${P.width}px;height:${P.height}px;margin:0;z-index:${z};pointer-events:none;transform-origin:50% 50%;`;
    document.body.appendChild(nodo);
    const pc = { x: P.left + P.width / 2, y: P.top + P.height / 2 };
    const ca = { x: A.left + A.width / 2 - pc.x, y: A.top + A.height / 2 - pc.y }, cb = { x: B.left + B.width / 2 - pc.x, y: B.top + B.height / 2 - pc.y };
    const sa = A.width / P.width, sb = B.width / P.width;
    const H = Math.max(60, Math.hypot(cb.x - ca.x, cb.y - ca.y) * arco);
    const cuadros = [], N = 30;
    for (let i = 0; i <= N; i++) {
      const t = i / N, e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const x = ca.x + (cb.x - ca.x) * e;
      const y = ca.y + (cb.y - ca.y) * e - Math.sin(Math.PI * e) * H;   // el arco
      const s = sa + (sb - sa) * e, r = giroDe + (giro - giroDe) * e;
      cuadros.push({ transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${s.toFixed(3)})`, opacity: desvanece ? 1 - Math.max(0, (t - .7) / .3) : 1 });
    }
    const an = nodo.animate(cuadros, { duration: dur, easing: "linear", fill: "forwards" });
    nodo._an = an;
    return an.finished.catch(() => {}).then(() => nodo.remove());
  }
  /* Rebote corto del destino al recibir algo */
  function rebote(el) {
    if (!el || RM() || !el.animate) return;
    el.animate([{ transform: "scale(1)" }, { transform: "scale(1.22)" }, { transform: "scale(.95)" }, { transform: "scale(1)" }], { duration: 480, easing: "ease-out" });
  }

  return { RM, FINO, raf2, splitText, odo, iniciarMagnetico, iniciarReveal, volar, rebote, DORSOS, dorsoUrl, dorsoAzar, MARCO_NIVEL };
})();

/* =====================================================================
   DECORADOR DE LA PANTALLA DE JUEGO
   Mira lo que pinta cada juego y le suma las animaciones. No toca la lógica:
   envuelve pintarEscena, sacar, abrirJuego y cerrarJuego solo para observar.
   ===================================================================== */
const JFX = { dorso: "moreno", previa: null, vuelo: null, pts: {}, marc: {}, mazo: null, fraseT: 0, fraseLista: [], prog: null };

/* Cartas que quedan en el mazo que se está usando (lo lee el contador del mazo y el panel del inicio) */
const VISTAS = ls.get("c2_vistas", {});
let _vistasT = 0;
{
  const _sacar = sacar;
  sacar = function (clave, arr) {
    const r = _sacar(clave, arr);
    try {
      if (M.id && arr && arr.length && typeof clave === "string" && !/^fr-\d+-/.test(clave) && clave !== "waska") {
        const m = MAZOS[clave + "#" + arr.length];
        JFX.mazo = { quedan: Array.isArray(m) ? m.length : 0, total: arr.length };
        const tot = totalCartas(M.id); VISTAS[M.id] = (VISTAS[M.id] || 0) + 1; if (tot && VISTAS[M.id] >= tot) VISTAS[M.id] = 0;
        clearTimeout(_vistasT); _vistasT = setTimeout(() => ls.set("c2_vistas", VISTAS), 600);
      }
    } catch (e) {}
    return r;
  };
}
/* Cuántas cartas tiene cada juego (se cuentan una vez) */
const _totCartas = {};
function totalCartas(id) {
  if (_totCartas[id] != null) return _totCartas[id];
  const contar = o => typeof o === "string" ? 1 : Array.isArray(o) ? o.reduce((s, x) => s + (typeof x === "string" || Array.isArray(x) ? 1 : contar(x)), 0) : o && typeof o === "object" ? Object.values(o).reduce((s, x) => s + contar(x), 0) : 0;
  let n = 0; try { n = (window.CARTAS && CARTAS[id]) ? contar(CARTAS[id]) : 0; } catch (e) {}
  return (_totCartas[id] = n);
}
const cartasRestantes = id => { const t = totalCartas(id); return t ? Math.max(0, t - (VISTAS[id] || 0)) : 0; };

/* Marco de la carta: según el nivel de intensidad de la carta (o el color del juego si no tiene nivel) */
function marcoDe(c) {
  const n = c.querySelector(".c-niv"); const m = n && /niv-(suave|picante|extremo|hot)/.exec(n.className);
  if (m) return FX.MARCO_NIVEL[m[1]];
  if (/\bt-(verdad|hielo|lima)\b/.test(c.className)) return "hielo";
  if (/\bt-(oro|naranja)\b/.test(c.className)) return "dorada";
  if (/\bt-(reto|rojo)\b/.test(c.className)) return "fuego";
  if (/\bt-rosa\b/.test(c.className)) return "pareja";
  if (/\bt-vio\b/.test(c.className)) return "rayos";
  return FX.MARCO_NIVEL[nivelActual()] || "dorada";
}

function pilasHTML() {
  const d = urlImg(FX.dorsoUrl(JFX.dorso)).replace(/"/g, "'"); // URL completa: dentro de una variable CSS la ruta relativa se leería desde css/
  return `<div class="pila mazo"><span class="pila-cartas" style="--dorso:${d}"><i></i><i></i><i></i></span><span class="pila-txt"><b class="pila-n" id="pnMazo">0</b><small>en el mazo</small></span></div>
    <div class="pila descarte vacia"><span class="pila-txt"><b class="pila-n" id="pnDesc">0</b><small>jugadas</small></span><span class="pila-cartas" style="--dorso:${d}"><i></i><i></i></span></div>`;
}

/* La carta anterior vuela a la pila de descarte; la nueva sale del mazo, gira en el aire y se voltea (rotateY). */
function repartir(nueva, previa) {
  const pilas = $("#jPilas"); const mazo = pilas && $(".mazo .pila-cartas", pilas), desc = pilas && $(".descarte .pila-cartas", pilas);
  if (JFX.vuelo) { try { JFX.vuelo.finish(); } catch (e) {} JFX.vuelo = null; }
  $$(".volador.fx-carta").forEach(n => n.remove());
  /* 1) La anterior al descarte */
  if (previa && desc && !FX.RM()) {
    const n = previa.nodo; n.classList.add("fx-carta", "fx-descarta");
    FX.volar(n, previa.rect, desc, { giro: 14, arco: .22, z: 60, dur: 760 }).then(() => FX.rebote(desc));
  }
  if (!nueva) return;
  /* 2) La nueva: vuela desde el mazo y se voltea al llegar */
  const fin = () => { nueva.classList.remove("fx-llega"); };
  if (FX.RM() || !mazo) { fin(); return; }
  const b = nueva.getBoundingClientRect(); if (!b.width) { fin(); return; }
  const g = document.createElement("div"); g.className = "fx-carta fx-dorso"; g.style.setProperty("--dorso", urlImg(FX.dorsoUrl(JFX.dorso)));
  nueva.classList.add("fx-llega");
  const p = FX.volar(g, mazo, b, { medida: "a", giroDe: -24, giro: 0, arco: .4, z: 65 });
  JFX.vuelo = g._an || null;
  p.then(() => {
    JFX.vuelo = null; if (!nueva.isConnected) return;
    fin();
    const persp = "perspective(1100px)";
    try {
      nueva.animate([{ transform: `${persp} rotateY(-92deg)`, opacity: .4 }, { transform: `${persp} rotateY(8deg)`, opacity: 1, offset: .7 }, { transform: `${persp} rotateY(0deg)`, opacity: 1 }], { duration: 520, easing: "cubic-bezier(.2,.8,.2,1)" });
      /* el dorso se cierra mientras la cara se abre */
      const v = g.cloneNode(true); v.style.cssText = `position:fixed;left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px;z-index:66;pointer-events:none`;
      document.body.appendChild(v);
      v.animate([{ transform: `${persp} rotateY(0deg)`, opacity: 1 }, { transform: `${persp} rotateY(90deg)`, opacity: 0 }], { duration: 260, easing: "ease-in", fill: "forwards" }).finished.then(() => v.remove(), () => v.remove());
    } catch (e) {}
  });
}

/* Barra de progreso y resultado de los tests (¿Cuánto me conoces? y el Test de pareja de Conócete mejor) */
function decorarTest() {
  const pg = $("#jProg"), rs = $("#jRes"); if (!pg || !rs) return;
  let p = null, res = null; const st = M.st || {};
  try {
    if (M.id === "conoces") {
      if (st.n >= 10) { const g = S.jug.slice().sort((a, b) => (b.pts || 0) - (a.pts || 0))[0]; if (g) res = { tit: `¡${g.n} gana!`, pct: Math.round(Math.min(1, (g.pts || 0) / 5) * 100), sub: `de aciertos de ${g.n}` }; p = { n: 10, de: 10 }; }
      else if (st.q) p = { n: st.n + 1, de: 10 };
    } else if (M.id === "conocete" && st.modo === "test") {
      p = { n: (st.t % 10) + 1, de: 10 };
      if (st.fase === "fin" && st.hechas) res = { tit: st.a === st.r ? "¡Se conocen!" : "Casi…", pct: Math.round(st.pts / st.hechas * 100), sub: `de afinidad · ${st.pts} de ${st.hechas}` };
    }
  } catch (e) {}
  pg.hidden = !p;
  if (p) {
    const k = p.n + "/" + p.de; if (pg.dataset.k !== k) { pg.dataset.k = k; pg.querySelector("u").style.transform = `scaleX(${(p.n / p.de).toFixed(3)})`; FX.odo(pg.querySelector("b"), p.n); pg.querySelector("small").textContent = `de ${p.de}`; }
  } else pg.dataset.k = "";
  const k2 = res ? res.tit + res.pct + res.sub : "";
  if (rs.dataset.k === k2) return; rs.dataset.k = k2; rs.hidden = !res; if (!res) { rs.innerHTML = ""; return; }
  rs.innerHTML = `<h3 class="res-tit"></h3><div class="res-pct"><b></b><span>%</span></div><small>${esc(res.sub)}</small>`;
  FX.splitText($(".res-tit", rs), res.tit); FX.odo($(".res-pct b", rs), res.pct, 0);
}

/* Valor de un número (si ya tiene odómetro, se lee el guardado y no las columnas 0–9) */
const valorDe = el => el.querySelector(".odo-w") ? (el.dataset.odo || "") : el.textContent.trim();
/* Odómetro en los puntajes (sorbos y puntos de abajo, marcadores de cada juego) */
function decorarPuntajes() {
  $$("#jPie .pj").forEach(b => { const i = b.dataset.v; $$("em", b).forEach((em, k) => { const key = i + ":" + k, v = valorDe(em); if (em.querySelector(".odo-w") && JFX.pts[key] === v) return; const prev = JFX.pts[key]; JFX.pts[key] = v; FX.odo(em, v, prev != null ? prev : v); }); });
  $$("#escena .marcador b").forEach((b, k) => { const v = valorDe(b); if (!/\d/.test(v) || (b.querySelector(".odo-w") && JFX.marc[k] === v)) return; const prev = JFX.marc[k]; JFX.marc[k] = v; FX.odo(b, v, prev != null ? prev : v); });
}

/* La carta que está en la mesa ahora */
function cartaEnMesa() { return $$("#escena .carta").find(c => !c.closest(".secreto-box")) || null; }
/* Antes de cada pintada se guarda la carta que estaba en la mesa (para mandarla al descarte) */
function capturarPrevia() {
  const vieja = cartaEnMesa();
  if (!vieja || vieja.classList.contains("vacia") || vieja.classList.contains("deslizando")) return null;
  const r = vieja.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return null;
  const n = vieja.cloneNode(true); n.classList.remove("anim", "fx-llega"); n.removeAttribute("style"); n.removeAttribute("id");
  return { clave: vieja.dataset.clave, rect: r, nodo: n };
}
function decorar(previa) {
  const e = $("#escena"); if (!e) return;
  $$(".fx-llega", e).forEach(x => x.classList.remove("fx-llega"));
  /* Cara de cada carta según su intensidad; las cartas «vacías» se ven boca abajo (dorso) */
  $$(".carta", e).forEach(c => { if (!c.dataset.marco) c.dataset.marco = marcoDe(c); if (c.classList.contains("vacia")) c.style.setProperty("--dorso", urlImg(FX.dorsoUrl(JFX.dorso))); });
  /* Botones principales: magnéticos (o con presión en el celular) */
  $$(".btn.xl, .btn.b-sig, .btn.b-reto, .btn.b-verdad, .btn.b-play", e).forEach(b => b.classList.add("magnetic"));
  /* Pilas de mazo y descarte, con contador (odómetro) */
  const hay = cartaEnMesa(), pilas = $("#jPilas");
  if (pilas) {
    const ver = !!hay && !hay.classList.contains("f-trivia") && !!JFX.mazo;
    pilas.hidden = !ver;
    if (ver) {
      if (!pilas.firstChild) pilas.innerHTML = pilasHTML();
      const q = JFX.mazo.quedan, j = JFX.mazo.total - JFX.mazo.quedan;
      FX.odo($("#pnMazo", pilas), q); FX.odo($("#pnDesc", pilas), j);
      $(".descarte", pilas).classList.toggle("vacia", !j);
    }
  }
  $$(".carta[data-marco]", e).forEach(ajustarCarta);
  /* ¿Salió una carta nueva? */
  const nueva = $$(".carta.anim", e).find(c => !c.classList.contains("vacia") && !c.closest(".secreto-box"));
  const sigue = previa && $$("[data-clave]", e).some(x => x.dataset.clave === previa.clave);
  if (pilas && !pilas.hidden) { if (nueva) repartir(nueva, sigue ? null : previa); else if (previa && !sigue) repartir(null, previa); }
  /* Pregunta nueva que quedó fuera de la vista (p. ej. debajo de la ruleta de Preguntados): se desliza hasta ella */
  if (nueva && !sigue && nueva.matches(".c-panel,.f-trivia")) {
    const r = nueva.getBoundingClientRect(), pie = $("#jPie"), fondo = pie ? pie.getBoundingClientRect().top : innerHeight;
    if (r.bottom > fondo || r.top < 0) nueva.scrollIntoView({ block: "nearest", behavior: FX.RM() ? "auto" : "smooth" });
  }
  /* Ya respondió: que el botón para seguir quede a la vista */
  const hecha = sigue && $(":is(.carta.c-panel,.carta.f-trivia) .opcion.bien", e);
  if (hecha) {
    const c = hecha.closest(".carta"), b = $$(".fila-btn", e).find(f => (c.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING) && f.querySelector("button:not([disabled])"));
    const pie = $("#jPie"), fondo = pie ? pie.getBoundingClientRect().top : innerHeight;
    if (b && b.getBoundingClientRect().bottom > fondo) b.scrollIntoView({ block: "nearest", behavior: FX.RM() ? "auto" : "smooth" });
  }
  decorarPuntajes(); decorarTest();
}
/* Cartas con marco: siempre con la proporción de su imagen (2:3), del tamaño que entra en la pantalla
   y con la letra justa para que el texto se lea completo, sin estirar la imagen. */
const CTL_CARTA = ".opciones,input,textarea,.lista-sel,.fila-btn,canvas";
function ajustarCarta(c) {
  if (!c.dataset.marco || c.classList.contains("f-trivia") || !c.isConnected || !c.parentElement) return;
  const cuerpo = c.closest(".j-cuerpo"), anchoPadre = c.parentElement.clientWidth || 400;
  c.classList.toggle("crece", false);
  const letras = $$(".c-txt,.c-sub,.opcion", c); letras.forEach(x => { x.style.fontSize = ""; });
  /* Cartas para responder: panel con su alto natural (estilo en carta.css) */
  const panel = !!c.querySelector(CTL_CARTA);
  c.classList.toggle("c-panel", panel);
  if (panel) { c.style.setProperty("--cw", Math.min(560, anchoPadre) + "px"); return; }
  /* Ancho: lo que permita el alto libre (lo de arriba y lo de abajo de la carta siguen a la vista) */
  let w = Math.min(400, anchoPadre);
  if (cuerpo) {
    let top = 0, n = c; while (n && n !== cuerpo && cuerpo.contains(n)) { top += n.offsetTop; n = n.offsetParent; }
    if (n === cuerpo) {
      const debajo = Math.max(0, cuerpo.scrollHeight - (top + c.offsetHeight));
      w = Math.min(w, (cuerpo.clientHeight - top - debajo - 12) / 1.5);
    }
  }
  w = Math.round(Math.max(Math.min(240, anchoPadre), w));
  c.style.setProperty("--cw", w + "px");
  /* Letra: se achica de a poco hasta que todo entra dentro del marco */
  const cs = getComputedStyle(c), libre = c.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const usado = () => { const h = [...c.children].filter(x => { const st = getComputedStyle(x); return st.display !== "none" && st.position !== "absolute" && st.position !== "fixed"; }); return h.length ? h[h.length - 1].offsetTop + h[h.length - 1].offsetHeight - h[0].offsetTop : 0; };
  const base = letras.map(x => [x, parseFloat(getComputedStyle(x).fontSize) || 16, x.classList.contains("c-txt") ? 15 : 12]);
  let k = 1;
  for (let i = 0; i < 14 && usado() > libre + 1; i++) { k *= .93; base.forEach(([x, f, min]) => { x.style.fontSize = Math.max(min, f * k).toFixed(1) + "px"; }); }
  c.classList.toggle("crece", usado() > libre + 1);
}
{
  let t = 0; const todas = () => $$("#escena .carta[data-marco]").forEach(ajustarCarta);
  addEventListener("resize", () => { clearTimeout(t); t = setTimeout(todas, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(todas);
}
{
  const _pintar = pintarEscena;
  pintarEscena = function (html, partes) {
    let previa = null; try { previa = capturarPrevia(); } catch (er) {}
    _pintar(html, partes);
    try { decorar(previa); } catch (er) { console.error(er); }
  };
}

/* ---------- Frases del juego: salen al azar y cambian solas, con tiempo para leerlas completas ---------- */
const tiempoLectura = t => Math.max(6500, 2600 + String(t || "").split(/\s+/).length * 380);
function ponerFrase(t, sinAnim) {
  const f = $("#jFrase"); if (!f) return;
  FX.splitText(f, t, sinAnim);
  f.classList.toggle("sin", !t);
}
function rotarFrase() {
  clearTimeout(JFX.fraseT);
  if (!M.id || (window.NET && NET.esInvitado())) return;
  const L = (FRASES.juegos && FRASES.juegos[M.id]) || [];
  if (L.length < 2) return;
  JFX.fraseT = setTimeout(function paso() {
    if (!M.id) return;
    if (document.hidden || document.querySelector(".evento")) { JFX.fraseT = setTimeout(paso, 2000); return; }
    let n = fraseJuego(M.id); if (n === M.frase) n = fraseJuego(M.id);
    M.frase = n; ponerFrase(n);
    if (window.NET && NET.esAnfitrion()) NET.publicar();
    JFX.fraseT = setTimeout(paso, tiempoLectura(n));
  }, tiempoLectura(M.frase));
}
{
  const _abrir = abrirJuego;
  abrirJuego = function (id, o) {
    const antes = M.id; JFX.dorso = FX.dorsoAzar(JFX.dorso); JFX.mazo = null; JFX.pts = {}; JFX.marc = {};
    _abrir(id, o);
    if (M.id !== id || (antes === id && $("#jPilas"))) return;
    const cuerpo = $("#jCuerpo"), esc_ = $("#escena");
    if (cuerpo && esc_ && !$("#jPilas")) {
      esc_.insertAdjacentHTML("beforebegin", `<div class="j-pilas" id="jPilas" hidden></div><div class="j-prog" id="jProg" hidden><span><b>1</b><small>de 10</small></span><i><u></u></i></div><div class="j-res" id="jRes" hidden></div>`);
    }
    const f = $("#jFrase");
    if (f) {
      ponerFrase(M.frase || "");
      /* A distancia: la frase llega del anfitrión y aquí solo se anima */
      new MutationObserver(() => { if (f.querySelector(".st")) return; const t = f.textContent.replace(/^\s*«|»\s*$/g, "").trim(); ponerFrase(t, t === f.dataset.st); }).observe(f, { childList: true, characterData: true });
    }
    rotarFrase();
    /* La primera carta ya se pintó antes de crear las pilas: se decora ahora */
    try { decorar(null); } catch (e) {}
  };
  const _cerrar = cerrarJuego;
  cerrarJuego = function () { clearTimeout(JFX.fraseT); if (JFX.vuelo) { try { JFX.vuelo.cancel(); } catch (e) {} } $$(".volador").forEach(n => n.remove()); _cerrar(); };
}

/* ---------- 02 · Split text en títulos de ventanas y avisos grandes (¡Ganador!, ¡BUM!, Waska…) ---------- */
new MutationObserver(ms => {
  for (const m of ms) for (const n of m.addedNodes) {
    if (n.nodeType !== 1) continue;
    if (n.classList.contains("evento")) { const h = n.querySelector("h2"); if (h) FX.splitText(h); }
  }
}).observe(document.body, { childList: true, subtree: false });
new MutationObserver(ms => {
  for (const m of ms) for (const n of m.addedNodes) {
    if (n.nodeType !== 1 || !n.classList.contains("capa")) continue;
    const h = n.querySelector(".modal-cab h3"); if (h && h.textContent.trim()) FX.splitText(h);
  }
}).observe($("#capas"), { childList: true });

FX.iniciarMagnetico();
FX.iniciarReveal();
