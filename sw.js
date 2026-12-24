/* Service worker de «Oh... Cañamos...!» v2: guarda el juego en el celular para que abra sin internet.
   Cuando hagas cambios grandes, sube el número de VERSION (canamos-v2-2, canamos-v2-3…). */
const VERSION = "canamos-v3-6";
const BASE = ["./", "index.html", "css/estilo.css", "css/carta.css", "manifest.json",
  "js/datos/catalogo.js", "js/datos/frases.js", "js/datos/cartas.js", "js/nucleo.js", "js/efectos.js", "js/interfaz.js", "js/cuentas.js", "js/chopi.js", "js/navidad.js", "js/distancia.js",
  "js/juegos/confesiones.js", "js/juegos/retos.js", "js/juegos/azar.js", "js/juegos/barajas.js", "js/juegos/rapidos.js", "js/juegos/adivina.js", "js/juegos/pareja.js", "js/juegos/extras.js", "js/juegos/ludo.js", "js/arranque.js", "js/previo.js",
  "fonts/orbitron-latin-600-normal.woff2", "fonts/orbitron-latin-800-normal.woff2", "fonts/orbitron-latin-900-normal.woff2", "fonts/exo-2-latin-400-normal.woff2", "fonts/exo-2-latin-400-italic.woff2", "fonts/exo-2-latin-600-normal.woff2", "fonts/exo-2-latin-800-normal.woff2", "fonts/rajdhani-latin-600-normal.woff2", "fonts/rajdhani-latin-700-normal.woff2", "fonts/yellowtail-latin-400-normal.woff2", "fonts/alfa-slab-one-latin-400-normal.woff2", "fonts/nunito-sans-latin-600-normal.woff2", "fonts/nunito-sans-latin-700-normal.woff2", "fonts/nunito-sans-latin-800-normal.woff2", "fonts/nunito-sans-latin-900-normal.woff2",
  "fonts/playfair-display-latin-400-normal.woff2", "fonts/playfair-display-latin-400-italic.woff2", "fonts/playfair-display-latin-600-normal.woff2", "fonts/playfair-display-latin-700-normal.woff2",
  "img/fondo-v.jpg", "img/fondo-h.jpg", "icons/icono-192.png", "icons/icono-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return; // Firebase y lo externo van siempre por internet
  if (/\.(mp4|webm)$/.test(u.pathname)) return; // el video se pide por partes: lo maneja el navegador
  if (/\.(webp|png|jpe?g|woff2)$/.test(u.pathname)) { // imágenes y letras: primero la copia guardada
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return res; })));
    return;
  }
  e.respondWith(fetch(e.request).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return res; }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
