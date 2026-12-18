/* Se carga antes que todo: si ya hay sesión, evita que parpadee la pantalla de inicio de sesión. */
try { if (sessionStorage.getItem("c2_sesion")) document.documentElement.classList.add("con-sesion"); } catch (e) {}
/* Tema: oscuro elegante por defecto; si se eligió «Tema claro» en Ajustes, se enciende la hoja clara antes de pintar. */
try { if (localStorage.getItem("c2_tema") === "claro") { const l = document.getElementById("cssPlata"), m = document.querySelector('meta[name="theme-color"]'); if (l) l.media = "all"; if (m) m.content = "#f4efe7"; document.documentElement.classList.add("claro"); } } catch (e) {}
/* Modo Android antes de pintar: en Android (o si se eligió en Ajustes) se apagan los efectos pesados desde el primer cuadro. */
try { const o = (JSON.parse(localStorage.getItem("c2_estado") || "null") || {}).opt || {}; if (o.android != null ? o.android : /Android/i.test(navigator.userAgent)) document.documentElement.classList.add("android"); } catch (e) {}
