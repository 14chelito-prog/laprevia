/* =====================================================================
   ARRANQUE · se ejecuta al final, cuando todo lo demás ya cargó
   ===================================================================== */
"use strict";
(function () {
  /* Modo Android (antes de iniciar sesión se lee lo guardado sin tocar nada) */
  { const o = (ls.get("c2_estado", null) || {}).opt || {}; document.documentElement.classList.toggle("android", o.android != null ? !!o.android : ES_ANDROID); }
  /* El inicio se congela mientras hay un juego o una ventana encima: así no gasta batería ni se traba */
  const jg = $("#juego"), capas = $("#capas"), estado = () => { const dentro = !jg.hidden, antes = document.body.classList.contains("en-juego");
    /* Al jugar, el inicio sale de la pantalla (no gasta memoria ni procesador); al volver, regresa al mismo lugar */
    if (dentro && !antes) estado.y = window.scrollY;
    document.body.classList.toggle("en-juego", dentro); if (!dentro && antes) { if (estado.y) window.scrollTo(0, estado.y); if (window.rdVolvio) rdVolvio(); } document.body.classList.toggle("con-capa", !!capas.querySelector(".capa")); };
  new MutationObserver(estado).observe(jg, { attributes: true, attributeFilter: ["hidden"] });
  new MutationObserver(estado).observe(capas, { childList: true }); estado();
  $("#btnMenu").onclick = abrirMenu;
  $("#btnJugadoresTop").onclick = () => abrirJugadores();
  $("#btnFav").onclick = () => abrirFavoritos();
  iniciarRueda();
  document.addEventListener("keydown", e => { if (e.key === "Escape") { const c = $$("#capas .capa").pop(); if (c && c.cerrar) c.cerrar(); else if (c) c.remove(); else if (M.id && !(NET.esInvitado())) cerrarJuego(); else if (!M.id && H.vista === "juegos") verCategorias(); } });
  /* Botón «atrás» del celular: cierra paneles y juegos antes de salir */
  try { history.pushState({ c2: 1 }, ""); } catch (e) {}
  window.addEventListener("popstate", () => { const c = $$("#capas .capa").pop(); if (c) { c.cerrar ? c.cerrar() : c.remove(); } else if (M.id && !NET.esInvitado()) cerrarJuego(); else if (!M.id && H.vista === "juegos") verCategorias(); else { toast("Toca atrás otra vez para salir"); setTimeout(() => { try { history.pushState({ c2: 1 }, ""); } catch (e) {} }, 2500); return; } try { history.pushState({ c2: 1 }, ""); } catch (e) {} });

  const s = sesionLeer();
  if (s) iniciarSesion(s, false); else mostrarLogin();
  setTimeout(() => { const c = $("#carga"); c.classList.add("fuera"); setTimeout(() => c.remove(), 700); }, s ? 500 : 900);

  if ("serviceWorker" in navigator && location.protocol === "https:" && window.top === window) {
    const habia = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (habia) toast("Hay una versión nueva: se actualizará al recargar.", 6000); });
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();
