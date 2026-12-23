/* =====================================================================
   CHOPI · la mascota del inicio de sesión
   Un chop de cerveza con cuernos de la Diablada de Oruro que asoma por encima
   del formulario y reacciona a lo que hace la persona.

   Máquina de estados: un solo estado activo, guardado en data-estado del SVG
   (#chopi, pegado en index.html). Todo cambio pasa por cambiarEstado().
     reposo   · nadie escribe: respira, parpadea y, en PC, sigue el cursor
     mirando  · foco en Usuario: las pupilas siguen el cursor de texto
     tapado   · foco en PIN: se tapa los ojos (nunca reacciona a los números)
     cargando · se revisa la cuenta: el vaso se llena
     feliz    · acceso correcto: brazos arriba y confeti (como máximo 600 ms)
     triste   · usuario o PIN incorrectos: le baja la cerveza y dice «no»
     espera   · demasiados intentos, cuenta pausada, acceso terminado o sin internet: se duerme
   Las poses (manos, boca, cejas, ojos, confeti) están en css/carta.css; aquí solo
   se elige el estado, el nivel de la cerveza y hacia dónde mira.
   Solo anima transform y opacity. Se detiene cuando el inicio de sesión no se ve.
   ===================================================================== */
"use strict";

window.Chopi = (() => {
  const svg = document.getElementById("chopi"), L = document.getElementById("login");
  const nada = () => {};
  if (!svg || !L) return { cambiarEstado: nada, resultado: nada, avisar: nada, despertar: nada, iniciar: nada, celebrar: () => Promise.resolve() };

  const parte = n => svg.querySelector("#chopi-" + n);
  const cerveza = parte("cerveza"), pupilas = parte("pupilas"), ojos = parte("ojos");
  const burbujas = Array.from(parte("burbujas").children), mueve = svg.querySelector(".chopi-mueve");
  const form = document.getElementById("lgForm"), user = document.getElementById("lgUser"), pin = document.getElementById("lgPin");
  const MQ = matchMedia("(prefers-reduced-motion: reduce)"), FINO = matchMedia("(hover: hover) and (pointer: fine)");
  const RM = () => MQ.matches;

  /* Nivel de la cerveza en cada estado (translate Y, en unidades del SVG): 0 llena · 40 a medias · 74 baja */
  const NIVEL = { reposo: 0, mirando: 0, tapado: 0, cargando: 0, feliz: 0, triste: 74, espera: 40 };
  const VB = { x: 0, y: -30, w: 240 };   // viewBox del SVG
  const OJOS = { x: 115, y: 92 };        // punto medio entre los dos ojos

  let estado = "";
  let fijo = false;    // triste, espera o aviso: se queda así hasta que la persona escriba
  let reloj = false;   // espera por demasiados intentos: despierta cuando termina la cuenta regresiva
  let mirarA = null;   // aviso de formato: mira hacia ese campo en vez del cursor de texto
  let activo = false;  // se ve en pantalla
  let tLlenar = 0, tParpadeo = 0, tFoco = 0, rafMirar = 0, gestoAnim = null, animsB = [];

  const lim = (v, m) => Math.max(-m, Math.min(m, v));
  const hayVentana = () => !!document.querySelector("#capas .capa");
  const segunCampo = () => { const a = document.activeElement; return a === user ? "mirando" : a === pin ? "tapado" : "reposo"; };

  /* ---------- La única puerta para cambiar de estado ---------- */
  function cambiarEstado(nuevo, op = {}) {
    if (!(nuevo in NIVEL)) return;
    const antes = estado;
    estado = nuevo; svg.dataset.estado = nuevo;
    fijo = !!op.fijo; reloj = !!op.reloj; mirarA = op.hacia || null;
    /* Cerveza: al revisar la cuenta baja un poco y se vuelve a llenar */
    clearTimeout(tLlenar);
    if (nuevo === "cargando") { nivel(74, 250); tLlenar = setTimeout(() => nivel(0, 500), 260); }
    else nivel(NIVEL[nuevo], 500);
    /* Mirada */
    if (nuevo === "triste") mirar(0, 4); else if (nuevo === "mirando") seguirCampo(); else mirar(0, 0);
    /* Gestos de una sola vez */
    if (nuevo === "triste" && antes !== "triste") gesto("no");
    if (nuevo === "cargando") burbujear(true); else if (antes === "cargando") pararBurbujas();
  }

  function nivel(y, ms) { cerveza.style.transitionDuration = (RM() ? 0 : ms) + "ms"; cerveza.style.transform = `translateY(${y}px)`; }
  function mirar(x, y) { pupilas.style.transform = `translate(${lim(x, 5).toFixed(2)}px,${lim(y, 4).toFixed(2)}px)`; }

  /* Mira hacia un punto de la pantalla (pupilas: máximo 5 en X y 4 en Y) */
  function haciaPunto(px, py, rango) {
    const r = svg.getBoundingClientRect(); if (!r.width) return;
    const k = r.width / VB.w, cx = r.left + (OJOS.x - VB.x) * k, cy = r.top + (OJOS.y - VB.y) * k;
    mirar((px - cx) / rango * 5, (py - cy) / rango * 4);
  }

  /* Posición real del cursor de texto dentro del campo Usuario */
  const lienzo = document.createElement("canvas").getContext("2d");
  function cursorDeTexto(inp) {
    const r = inp.getBoundingClientRect(), cs = getComputedStyle(inp);
    const pos = inp.selectionEnd == null ? inp.value.length : inp.selectionEnd, txt = inp.value.slice(0, pos);
    let w = 0;
    if (lienzo) { lienzo.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; w = lienzo.measureText(txt).width + (parseFloat(cs.letterSpacing) || 0) * txt.length; }
    const x = r.left + (parseFloat(cs.borderLeftWidth) || 0) + (parseFloat(cs.paddingLeft) || 0) + w - inp.scrollLeft;
    return { x: Math.max(r.left, Math.min(r.right, x)), y: r.top + r.height / 2 };
  }
  function seguirCampo() {
    if (estado !== "mirando") return;
    if (mirarA) { const r = mirarA.getBoundingClientRect(); haciaPunto(r.left + r.width / 2, r.top + r.height / 2, 150); return; }
    if (document.activeElement === user) { const p = cursorDeTexto(user); haciaPunto(p.x, p.y, 150); }
  }

  /* ---------- Parpadeo cada 4 a 7 segundos ---------- */
  function programarParpadeo() {
    clearTimeout(tParpadeo);
    if (!activo || RM()) return;
    tParpadeo = setTimeout(() => {
      if (activo && (estado === "reposo" || estado === "mirando") && ojos.animate)
        ojos.animate([{ transform: "scaleY(1)" }, { transform: "scaleY(.1)", offset: .4 }, { transform: "scaleY(1)" }], { duration: 180, easing: "ease-in-out" });
      programarParpadeo();
    }, 4000 + Math.random() * 3000);
  }

  /* ---------- Gestos cortos: «no» con la cabeza y salto al tocarlo ---------- */
  function gesto(tipo) {
    if (RM() || !activo || !mueve.animate) return;
    if (gestoAnim && gestoAnim.playState === "running") { if (tipo === "salto") return; gestoAnim.cancel(); }
    gestoAnim = tipo === "no"
      ? mueve.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(-5deg)", offset: .22 }, { transform: "rotate(4deg)", offset: .52 }, { transform: "rotate(-1.5deg)", offset: .78 }, { transform: "rotate(0deg)" }], { duration: 420, easing: "ease-in-out" })
      : mueve.animate([
          { transform: "translateY(0) scale(1,1)", easing: "cubic-bezier(.2,.8,.2,1)" },
          { transform: "translateY(-18px) scale(1,1)", offset: .42, easing: "cubic-bezier(.11,0,.5,0)" },
          { transform: "translateY(0) scale(1.04,.95)", offset: .8 },
          { transform: "translateY(0) scale(1,1)" }], { duration: 460 });
  }

  /* ---------- Burbujas: suben mientras se revisa la cuenta y cuando lo tocan ---------- */
  function burbujear(seguir) {
    if (RM() || !activo || !burbujas[0].animate) return;
    if (animsB.some(a => a.playState === "running")) {   // ya están subiendo: un toque no cambia nada
      if (seguir) animsB.forEach(a => a.effect.updateTiming({ iterations: Infinity }));
      return;
    }
    animsB = burbujas.map((b, i) => b.animate([
      { transform: "translateY(0px)", opacity: 1, easing: "cubic-bezier(.11,0,.5,0)" },
      { transform: "translateY(-80px)", opacity: 0, offset: .7 },
      { transform: "translateY(0px)", opacity: 0, offset: .71 },
      { transform: "translateY(0px)", opacity: 1 }], { duration: 1250, delay: i * 85 + (i % 3) * 40, iterations: seguir ? Infinity : 1 }));
  }
  const vueltaActual = a => Math.floor(a.effect.getComputedTiming().currentIteration || 0);
  /* Termina la vuelta que va (sin saltos) y se queda quieta */
  function pararBurbujas() { animsB.forEach(a => { if (a.playState === "running" || a.playState === "paused") a.effect.updateTiming({ iterations: vueltaActual(a) + 1 }); }); }

  /* ---------- Se pausa cuando no se ve (inicio de sesión oculto, «Ver imagen» o pestaña en segundo plano) ---------- */
  function revisarVisible() {
    const v = !L.hidden && !document.hidden && !L.classList.contains("ver-foto");
    if (v === activo) return;
    activo = v; svg.classList.toggle("pausa", !v);
    if (v) { programarParpadeo(); animsB.forEach(a => { if (a.playState === "paused") a.play(); }); }
    else { clearTimeout(tParpadeo); if (gestoAnim) gestoAnim.cancel(); animsB.forEach(a => { if (a.playState === "running") a.pause(); }); }
  }
  document.addEventListener("visibilitychange", revisarVisible);
  new MutationObserver(revisarVisible).observe(L, { attributes: true, attributeFilter: ["hidden", "class"] });

  /* ---------- Foco: Usuario → mirando · PIN → tapado · fuera → reposo ---------- */
  function alFoco() {
    clearTimeout(tFoco);
    tFoco = setTimeout(() => {      // espera al siguiente foco: de Usuario a PIN no pasa por reposo
      if (estado === "cargando" || estado === "feliz" || fijo || hayVentana()) return;
      const e = segunCampo(); if (e !== estado) cambiarEstado(e); else seguirCampo();
    }, 0);
  }
  form.addEventListener("focusin", alFoco);
  form.addEventListener("focusout", alFoco);

  /* Tras un error vuelve al estado del campo activo en cuanto la persona escribe */
  function alEscribir() {
    if (estado === "cargando" || estado === "feliz") return;
    if (fijo && !reloj) { cambiarEstado(segunCampo()); return; }
    seguirCampo();
  }
  user.addEventListener("input", alEscribir);
  pin.addEventListener("input", alEscribir);   // en el PIN solo sirve para salir de un error: nunca mira los números
  ["keyup", "click", "select"].forEach(t => user.addEventListener(t, () => { if (!mirarA) seguirCampo(); }));
  document.addEventListener("selectionchange", () => { if (document.activeElement === user && !mirarA) seguirCampo(); });

  /* «Tengo un código», «Quiero jugar» y «Pedir más tiempo»: queda en reposo detrás de la ventana */
  form.addEventListener("click", e => { if (e.target.closest("#lgCodigo,#lgQuiero,#lgPedir")) cambiarEstado("reposo"); });

  /* En PC, en reposo, sigue el cursor del mouse */
  let puntero = null;
  document.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || !activo || !FINO.matches || RM()) return;
    puntero = e;
    if (!rafMirar) rafMirar = requestAnimationFrame(() => { rafMirar = 0; if (estado === "reposo" && !fijo && !hayVentana()) haciaPunto(puntero.clientX, puntero.clientY, 260); });
  }, { passive: true });

  /* Si lo tocan: salta y hace burbujas. No abre nada y no le quita el foco al campo. */
  svg.addEventListener("mousedown", e => e.preventDefault());
  svg.addEventListener("pointerdown", e => { if (e.button) return; e.preventDefault(); gesto("salto"); burbujear(false); });

  /* ---------- Teclado del celular: Chopi baja a 85 px y se ven el campo activo y «Entrar a la previa» ---------- */
  const vv = window.visualViewport, btn = document.getElementById("lgBtn");
  let altoMax = 0, anchoRef = innerWidth;
  function revisarTeclado() {
    if (Math.abs(innerWidth - anchoRef) > 40) { anchoRef = innerWidth; altoMax = 0; }   // giró la pantalla
    const alto = vv ? vv.height : innerHeight;
    altoMax = Math.max(altoMax, alto, innerHeight);
    const a = document.activeElement, enCampo = !!a && a.tagName === "INPUT" && form.contains(a);
    const abierto = !L.hidden && enCampo && !FINO.matches && alto < altoMax - 150;
    L.classList.toggle("teclado", abierto);
    if (abierto) { L.style.setProperty("--vt", (vv ? vv.offsetTop : 0) + "px"); L.style.setProperty("--vh", alto + "px"); requestAnimationFrame(asegurarVisible); }
    else { L.style.removeProperty("--vt"); L.style.removeProperty("--vh"); }
  }
  function asegurarVisible() {
    const a = document.activeElement;
    if (!L.classList.contains("teclado") || !a || !form.contains(a)) return;
    /* El desplazamiento más chico que deja ver el botón, sin esconder el campo activo: así Chopi se ve lo más posible */
    const caja = L.getBoundingClientRect(), y0 = L.scrollTop;
    const finBoton = btn.getBoundingClientRect().bottom - caja.top + y0, iniCampo = a.getBoundingClientRect().top - caja.top + y0;
    const s = Math.min(Math.max(0, finBoton + 10 - L.clientHeight), Math.max(0, iniCampo - 8));
    if (Math.abs(s - y0) > 1) L.scrollTop = s;
  }
  if (vv) { vv.addEventListener("resize", revisarTeclado); vv.addEventListener("scroll", revisarTeclado); }
  addEventListener("resize", revisarTeclado);
  const tecladoLuego = () => { setTimeout(revisarTeclado, 60); setTimeout(revisarTeclado, 420); };
  form.addEventListener("focusin", tecladoLuego);
  form.addEventListener("focusout", tecladoLuego);

  /* ---------- Lo que usa js/cuentas.js ---------- */
  /* Resultado real de entrar(): ok · incorrecto · bloqueado · pausada · terminado · sinred · fuera (expulsar) */
  function resultado(motivo) {
    if (motivo === "ok") return;                                          // celebrar() ya lo puso feliz
    if (motivo === "incorrecto") cambiarEstado("triste", { fijo: true });
    else if (motivo === "bloqueado") cambiarEstado("espera", { fijo: true, reloj: true });
    else if (["pausada", "terminado", "sinred", "fuera"].includes(motivo)) cambiarEstado("espera", { fijo: true });
    else cambiarEstado(segunCampo());                                     // otro problema: vuelve al campo
  }
  /* Aviso de formato (usuario corto, PIN mal escrito): no se pone triste, solo mira hacia el campo */
  function avisar(campo) { cambiarEstado("mirando", { fijo: true, hacia: campo }); }
  /* Terminó la cuenta regresiva de la espera */
  function despertar() { if (estado === "espera" && reloj) cambiarEstado(segunCampo()); }
  /* Se abre el inicio de sesión */
  function iniciar() { cambiarEstado(segunCampo()); revisarVisible(); }
  /* Acceso correcto: brazos arriba y confeti; el juego se abre a los 520 ms (como máximo 600) */
  function celebrar() {
    if (L.hidden) return Promise.resolve();
    cambiarEstado("feliz");
    return new Promise(r => setTimeout(r, RM() ? 300 : 520));
  }

  cambiarEstado("reposo"); revisarVisible();
  return { cambiarEstado, resultado, avisar, despertar, iniciar, celebrar, get estado() { return estado; } };
})();
