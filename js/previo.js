/* Se carga antes que todo: si ya hay sesión, evita que parpadee la pantalla de inicio de sesión. */
try { if (sessionStorage.getItem("c2_sesion")) document.documentElement.classList.add("con-sesion"); } catch (e) {}
/* Tema: oscuro elegante por defecto; si se eligió «Tema azul marino» en Ajustes (antes «Tema claro»), se aplica antes de pintar. */
try { const t = localStorage.getItem("c2_tema"); if (t === "marino" || t === "claro") { const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = "#1a2946"; document.documentElement.classList.add("marino"); } } catch (e) {}
/* Modo navideño antes de pintar: lo elegido en Ajustes o, si no se eligió, del 1 de diciembre al 6 de enero */
try { const v = localStorage.getItem("c2_navidad"), d = new Date(); if (v === "1" || (v == null && (d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6)))) document.documentElement.classList.add("navidad"); } catch (e) {}
/* Modo Android antes de pintar: en Android (o si se eligió en Ajustes) se apagan los efectos pesados desde el primer cuadro. */
try { const o = (JSON.parse(localStorage.getItem("c2_estado") || "null") || {}).opt || {}; if (o.android != null ? o.android : /Android/i.test(navigator.userAgent)) document.documentElement.classList.add("android"); } catch (e) {}
