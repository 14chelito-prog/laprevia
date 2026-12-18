/* =====================================================================
   EXTRAS (en el menú ☰): Mis cartas · Ranking de la noche
   ===================================================================== */
"use strict";
const TIPOS_CUSTOM = [["verdad", "Verdad"], ["reto", "Reto"], ["yonunca", "Yo nunca"], ["quien", "¿Quién es más probable?"], ["accion", "Carta de acción"]];

/* ─── Mis cartas ─── */
registrar("mis", {
  reglas: ["Escribe tus propias cartas: se mezclan con las del juego en Verdad o reto, Modo fiesta, Yo nunca, ¿Quién es más probable? y Cartas de acción.", "Elige el nivel en el que deben salir (o «todos»).", "Se guardan en este celular."], sinTurno: true,
  inicio: () => ({ tipo: "verdad", nivel: "todos" }),
  vista(st) {
    const L = S.custom || [];
    return `<div class="panel"><h3>Nueva carta</h3><div class="lista-sel" style="justify-content:flex-start">${TIPOS_CUSTOM.map(([k, l]) => `<button class="${st.tipo === k ? "on" : ""}" data-act="tipo" data-v="${k}">${l}</button>`).join("")}</div>
      <div class="seg" style="margin:12px 0">${[["todos", "Todos"]].concat(NIVELES).map(([k, l]) => `<button class="${st.nivel === k ? "on" : ""} niv-${k}" data-act="nivel" data-v="${k}">${l}</button>`).join("")}</div>
      <label class="campo"><span>Texto ({otro} = otro jugador)</span><textarea id="misTxt" maxlength="240" placeholder="Ej. Cuéntale a {otro} tu peor cita"></textarea></label>${btn("guardar", "Guardar carta", "b-sig full", "check", { input: "#misTxt" })}</div>
      <div class="jug-lista" style="margin-top:14px">${L.map((c, i) => `<div class="jug-item"><span class="chip">${esc((TIPOS_CUSTOM.find(t => t[0] === c.tipo) || [0, c.tipo])[1])}</span><b style="font:600 15px var(--f-tx)">${esc(c.txt)} <small style="color:var(--tx3)">· ${esc(c.nivel === "todos" ? "todos los niveles" : NIV_NOMBRE[c.nivel])}</small></b><button class="del" data-act="borrar" data-v="${i}">${ico("trash-2")}</button></div>`).join("") || `<p class="info">Todavía no escribiste cartas. Las caseras siempre son las más crueles.</p>`}</div>`;
  },
  acc: {
    tipo(st, k) { st.tipo = k; }, nivel(st, k) { st.nivel = k; },
    guardar(st, v) { S.custom = S.custom || []; S.custom.push({ tipo: st.tipo, nivel: st.nivel, txt: String(v).slice(0, 240) }); guardar(); sfx("ok"); toast("Carta guardada"); },
    borrar(st, i) { S.custom.splice(+i, 1); guardar(); }
  }
});

/* ─── Ranking de la noche ─── */
function titulosNoche() {
  if (!nJug()) return []; const t = [], by = (f, d = 1) => S.jug.slice().sort((a, b) => d * (f(b) - f(a)))[0];
  const g = by(j => j.sorbos || 0); if (g && g.sorbos) t.push(["Garganta de Lata", g.n, `${g.sorbos} sorbos`]);
  const v = by(j => j.ok || 0); if (v && v.ok) t.push(["Valiente de la noche", v.n, `${v.ok} retos cumplidos`]);
  const p = by(j => j.no || 0); if (p && p.no) t.push(["Corazón de Piedra", p.n, `se negó ${p.no} veces`]);
  const k = by(j => j.pts || 0); if (k && k.pts) t.push(["Rey de los puntos", k.n, `${k.pts} puntos`]);
  const c = by(j => j.com || 0); if (c && c.com > 2) t.push(["Comodinero", c.n, `${c.com} comodines`]);
  return t;
}
registrar("ranking", {
  reglas: ["Se actualiza solo mientras juegan: sorbos, retos cumplidos, negados y puntos.", "Toca un jugador abajo para sumarle un sorbo a mano.", "«Empezar una noche nueva» deja todo en cero."], sinTurno: true,
  inicio: () => ({}),
  vista() {
    const ord = S.jug.slice().sort((a, b) => (b.sorbos || 0) - (a.sorbos || 0)), max = Math.max(1, ...S.jug.map(j => j.sorbos || 0));
    const tit = titulosNoche();
    return (tit.length ? `<div class="naipes" style="gap:12px">${tit.map(([t, n, d]) => `<div class="panel" style="min-width:150px;text-align:center"><h3>${esc(t)}</h3><div style="font:900 20px var(--f-tit)">${esc(n)}</div><small style="color:var(--tx3)">${esc(d)}</small></div>`).join("")}</div>` : vacia("Todavía no hay datos", "Jueguen un rato y vuelvan aquí", "Ranking")) +
      `<div class="panel"><h3>Sorbos de la noche</h3>${ord.map((j, i) => `<div style="display:flex;align-items:center;gap:10px;margin:10px 0">${avatarHTML(j)}<b style="width:110px;overflow:hidden;text-overflow:ellipsis;font-family:var(--f-ui)">${i + 1}. ${esc(j.n)}</b><div class="medidor" style="flex:1;height:22px"><i style="--v:${Math.round(100 * (j.sorbos || 0) / max)}"></i></div><b style="width:34px;text-align:right">${j.sorbos || 0}</b></div>`).join("")}</div>
       <div class="panel" style="overflow-x:auto"><table class="tabla"><tr><th>Jugador</th><th>Cumplió</th><th>Se negó</th><th>Puntos</th></tr>${ord.map(j => `<tr><td>${esc(j.n)}</td><td>${j.ok || 0}</td><td>${j.no || 0}</td><td>${j.pts || 0}</td></tr>`).join("")}</table></div>
       <div class="fila-btn dos">${btn("copiar", "Copiar resumen", "b-vidrio", "copy")}${btn("nueva", "Noche nueva", "b-sig", "rotate-ccw")}</div>`;
  },
  acc: {
    copiar() { const t = "Oh... Cañamos...! · Resumen de la noche\n" + titulosNoche().map(([a, b, c]) => `${a}: ${b} (${c})`).join("\n") + "\n" + S.jug.map(j => `${j.n}: ${j.sorbos || 0} sorbos`).join("\n"); compartirTexto(t); return false; },
    nueva() { confirmar("¿Noche nueva?", "Se reinician sorbos, puntos y comodines.", () => { S.jug.forEach(j => Object.assign(j, { sorbos: 0, pts: 0, ok: 0, no: 0, com: 2 })); guardar(); dibujar(); }, "Empezar"); return false; }
  }
});
