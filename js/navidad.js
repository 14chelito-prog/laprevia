/* =====================================================================
   MODO NAVIDEÑO · «Oh... Cañamos...!»
   Se enciende solo del 1 de diciembre al 6 de enero (o a mano en ☰ → Ajustes).
   Pone la clase html.navidad (gorro de Chopi, luces y colores en carta.css),
   nieve liviana en el inicio de sesión y en la mesa de categorías, y frases navideñas.
   La nieve se detiene en los juegos, con la pestaña oculta y con movimiento reducido.
   ===================================================================== */
"use strict";
window.NAVIDAD = (() => {
  const enTemporada = (d = new Date()) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
  const activo = () => { const o = S.opt && S.opt.navidad; return o == null ? enTemporada() : !!o; };
  const reducido = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Luces: una guirnalda que cuelga arriba del inicio de sesión y del encabezado ---------- */
  function luces() {
    const hacer = () => { const d = document.createElement("div"); d.className = "nav-luces"; d.setAttribute("aria-hidden", "true"); d.innerHTML = "<i></i>".repeat(40); return d; };
    const lg = $("#login"), top = $("#app .top");
    if (lg && !lg.querySelector(".nav-luces")) lg.insertBefore(hacer(), lg.querySelector(".login-foto") ? lg.querySelector(".login-foto").nextSibling : lg.firstChild);
    if (top && !top.querySelector(".nav-luces")) top.appendChild(hacer());
  }

  /* ---------- Nieve: un solo lienzo que se muda a la pantalla visible ---------- */
  const N = { c: null, x: null, copos: [], raf: 0, ult: 0, W: 0, H: 0, dpr: 1, salto: 0 };
  function lienzo() {
    if (N.c) return N.c;
    N.c = document.createElement("canvas"); N.c.className = "nav-nieve"; N.c.setAttribute("aria-hidden", "true"); N.x = N.c.getContext("2d");
    return N.c;
  }
  function ubicar() {
    const c = lienzo(), lg = $("#login"), stage = $("#rdStage");
    let padre = null, antes = null;
    if (lg && !lg.hidden) { padre = lg; const f = lg.querySelector(".login-foto"); antes = f ? f.nextSibling : lg.firstChild; }
    else if (stage && !$("#app").hidden) { padre = stage; const f = stage.querySelector(".rd-fondo"); antes = f ? f.nextSibling : stage.firstChild; }
    if (padre && c.parentNode !== padre) padre.insertBefore(c, antes);
    return !!padre;
  }
  function medir() {
    const r = N.c.getBoundingClientRect(); N.dpr = Math.min(2, devicePixelRatio || 1);
    N.W = Math.max(1, Math.round((r.width || innerWidth) * N.dpr)); N.H = Math.max(1, Math.round((r.height || innerHeight) * N.dpr));
    N.c.width = N.W; N.c.height = N.H;
    const liviano = document.documentElement.classList.contains("android");
    const n = Math.round(Math.min(liviano ? 30 : 85, (N.W * N.H) / (N.dpr * N.dpr) / (liviano ? 22000 : 12000)));
    while (N.copos.length < n) N.copos.push(copo(true));
    N.copos.length = n;
  }
  function copo(cualquierAltura) {
    const z = Math.random();                          // 0 = lejos (chico y lento), 1 = cerca
    return { x: Math.random() * N.W, y: cualquierAltura ? Math.random() * N.H : -8 * N.dpr, r: (.9 + z * 2.2) * N.dpr, v: (14 + z * 34) * N.dpr, f: Math.random() * 6.28, a: .3 + z * .5 };
  }
  function paso(t) {
    N.raf = requestAnimationFrame(paso);
    const liviano = document.documentElement.classList.contains("android");
    if (liviano && (N.salto = !N.salto)) return;      // en Modo Android, a 30 cuadros por segundo
    const dt = Math.min(.06, (t - N.ult) / 1000); N.ult = t;
    const x = N.x; x.clearRect(0, 0, N.W, N.H); x.fillStyle = "#fff";
    for (const p of N.copos) {
      p.y += p.v * dt; p.x += Math.sin(p.f + t / 1700) * 10 * N.dpr * dt;
      if (p.y > N.H + 8) Object.assign(p, copo(false));
      x.globalAlpha = p.a; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.2832); x.fill();
    }
    x.globalAlpha = 1;
  }
  function revisar() {
    const on = activo(), c = lienzo();
    const corre = on && !reducido.matches && !document.hidden && !document.body.classList.contains("en-juego") && ubicar();
    c.hidden = !corre;
    if (corre && !N.raf) { medir(); N.ult = performance.now(); N.raf = requestAnimationFrame(paso); }
    if (!corre && N.raf) { cancelAnimationFrame(N.raf); N.raf = 0; }
  }

  function aplicar() {
    const on = activo();
    document.documentElement.classList.toggle("navidad", on);
    try { localStorage.setItem("c2_navidad", on ? "1" : "0"); } catch (e) {}
    if (on) luces();
    revisar();
  }
  /* Frases: en temporada, una de cada dos es navideña */
  const frase = otra => activo() && FRASES.navidad && Math.random() < .5 ? fraseDe(FRASES.navidad) : otra;

  document.addEventListener("visibilitychange", revisar);
  try { reducido.addEventListener("change", revisar); } catch (e) {}
  addEventListener("resize", () => { if (N.raf) medir(); });
  const mira = new MutationObserver(revisar);
  ["#login", "#app"].forEach(s => { const el = $(s); if (el) mira.observe(el, { attributes: true, attributeFilter: ["hidden"] }); });
  mira.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  aplicar();
  return { activo, aplicar, enTemporada, frase };
})();
