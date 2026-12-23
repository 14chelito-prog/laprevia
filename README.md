# Oh... Cañamos...! · Versión 3

Juego de la previa para jugar en pareja o con amigos: 64 juegos + «Mis cartas» y «Ranking», en la mesa o a distancia en tiempo real.

## Novedades de la versión 3 (rediseño)

Se reorganizó y animó la presentación **sin tocar** juegos, preguntas, cartas, tests ni su lógica.

- **Inicio tipo menú de café:** rueda de categorías y juegos guiada por scroll (o deslizando en el celular) y un panel fijo con nombre, frase corta y «Jugar».
- **Estilo:** oscuro elegante (por defecto) o azul marino con plata y filos de neón (Ajustes → Tema azul marino), títulos con letra serif y sin íconos.
- **Efectos** (en `js/efectos.js`, con el nombre de cada uno en los comentarios): 01 carrusel guiado por scroll, 02 split text, 03 odómetro, 04 botón magnético, 05 hover image reveal, 06 fly to cart.
- **Cartas:** cara y dorso con las imágenes de `img/carnaval`, giro 3D y color según la intensidad; al descartar vuelan a la pila.
- **Tests:** una pregunta por pantalla, barra de progreso y resultado con porcentaje animado.
- **Admin:** panel animado y más seguro (ver «Seguridad»).
- Respeta «reducir movimiento» del celular o la computadora.

## Configuración de esta app

Esta versión es una app aparte de la anterior: tiene su propia base de datos, sus propias cuentas y su propio paquete de Android.

| Qué | Dónde |
|---|---|
| Base de datos | Firebase, proyecto `previaor` · `https://previaor-default-rtdb.firebaseio.com` |
| Reglas de la base | `firebase/reglas.json`. Antes de pegarlas en Firebase, cambia `UID_DEL_ADMIN` (2 veces) por el UID del usuario admin de Authentication |
| Página | https://laprevia-sandy.vercel.app (Vercel publica sola cada cambio en `main`) |
| APK | Releases → `LaPrevia.apk` · paquete `com.canamos.or` · nombre en el celular «Oh! Cañamos!» |
| Super admin del juego | Usuario `zeus`. Su PIN no se guarda: en `js/cuentas.js` solo está su hash |
| Panel admin | Pide el correo y la contraseña del usuario de Firebase Authentication |

## Cómo está organizado

```
index.html            Estructura de la página (inicio, login, menú ☰, pantalla de juego)
css/estilo.css        Diseño base (versión 2)
css/carta.css         Diseño de la versión 3: tema oscuro y azul marino, rueda, cartas, tests, menú, login y admin
js/datos/cartas.js    TODAS las cartas, ordenadas por secciones y por juego
js/datos/frases.js    Frases aleatorias: login, títulos, categorías, juegos, mesa, ganador…
js/datos/catalogo.js  Lista de categorías y juegos (nombre, descripción, mínimo de jugadores, +18)
js/nucleo.js          Motor: jugadores, mazos sin repetir, sorbos/castigos, jerga, efectos, sonidos
js/efectos.js         Los 6 efectos de la versión 3 y el reparto animado de cartas (no cambia la lógica de los juegos)
js/interfaz.js        Inicio (rueda + panel + «La carta»), menú, favoritos, ventanas (jugadores, nivel, reglas), «Sorpréndeme»
js/cuentas.js         Inicio de sesión, cuentas de Firebase y panel de administrador
js/chopi.js           Chopi, la mascota del inicio de sesión: estados (reposo, mirando, tapado, cargando, feliz, triste, espera)
js/distancia.js       Juego a distancia en tiempo real (salas con código de 4 letras)
js/juegos/*.js        Cada categoría con sus juegos
js/arranque.js        Arranque de la app
firebase/reglas.json  Reglas de seguridad de la base de datos (se pegan a mano en Firebase)
img/                  juegos/ (una foto por juego), fondos-juego/ (fotos de fondo: grupo y pareja), personajes/ (figuras recortadas de la ruleta), fondo-h.jpg y fondo-v.jpg (inicio de sesión), chopi-mascota.svg (la mascota; va pegada en index.html con el prefijo «chopi-»), categorias/, extra/, carnaval/
video/                inicio.mp4 e inicio.webm: video de fondo del inicio de sesión (sin sonido)
fonts/  icons/        Letras (incluida Playfair Display, licencia OFL) e íconos de instalación de la app (no dependen de internet)
sw.js  manifest.json  Para instalarla en el celular y que abra sin internet
.github/workflows/build.yml  Arma la app de Android (APK) en GitHub
```

## Cambiar o agregar cartas

Abre `js/datos/cartas.js`, busca la sección del juego (por ejemplo `CARTAS.yonunca`) y agrega una línea con el mismo formato. Las palabras `{yo}` y `{otro}` se cambian solas por nombres de jugadores.

Regla de castigos: suave = 2 sorbos, picante = 3 sorbos y solo los castigos fuertes (extremo/hot) = 1 seco.

## Instalar el juego (menú ☰)

Arriba del menú está **Instalar el juego**. En Chrome de Android instala con un toque; en iPhone, en WhatsApp o en la computadora muestra los pasos. Para que aparezcan también los botones **Descargar el APK** y **Google Play**, pega sus enlaces al final de `js/datos/catalogo.js`, en `DESCARGAS`.

## Fluidez y modo ligero

Las animaciones corren en la tarjeta gráfica y el inicio se congela mientras juegas. En celulares con poco procesador o memoria, o si el juego detecta que se traba, se activa solo el **modo ligero** (menos efectos). Cada uno puede cambiarlo en ☰ → Ajustes → **Modo ligero**.

## Publicar en Vercel

1. Sube todo el contenido de esta carpeta al repositorio de GitHub (reemplazando la versión 1).
2. Vercel lo publica solo; no hace falta configurar nada (es una página estática).
3. Cada vez que hagas cambios grandes, sube el número en `sw.js` → `VERSION = "canamos-v3-2"`, para que los celulares descarguen lo nuevo.

## Dónde se juega

| Dónde | Cómo |
|---|---|
| **Android (app)** | Descarga **LaPrevia.apk** desde *Releases* del repositorio y ábrelo. Trae todo el juego adentro: abre sin internet (las cuentas y el juego a distancia sí usan internet). |
| **Android (navegador)** | Chrome → ☰ → **Instalar el juego** (un toque). |
| **iPhone / iPad** | Safari → ☰ → **Instalar el juego** muestra los pasos: Compartir → «Agregar a inicio». |
| **Computadora** | Chrome, Edge o Firefox. En Chrome/Edge también se puede instalar con el ícono de la barra de direcciones. |

## App de Android (APK) con `build.yml`

Cada vez que subes cambios a GitHub, **Actions → Construir APK** arma el APK con los mismos archivos de la página y lo publica en **Releases** con el nombre `LaPrevia.apk`. El enlace directo siempre es el mismo:
`https://github.com/TU_USUARIO/TU_REPOSITORIO/releases/download/apk/LaPrevia.apk`
(pégalo en `DESCARGAS.apk` de `js/datos/catalogo.js` para que aparezca el botón «Descargar el APK»).

- No crea nada para Google Play.
- **Firma:** si creas los 4 secretos (`KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`) en *Settings → Secrets and variables → Actions*, cada APK nuevo se instala encima del anterior sin perder los jugadores. Sin secretos, el APK funciona igual, pero para actualizar hay que desinstalar primero.
- Si GitHub dice que no tiene permiso para publicar: *Settings → Actions → General → Workflow permissions → Read and write*.
- La versión 3 usa el paquete `com.canamos.or`, así que se instala como una app aparte de la anterior.

## Seguridad

- `index.html` trae una política de contenido (CSP): solo se ejecuta el código del juego y solo se conecta a Firebase.
- `vercel.json` agrega cabeceras de seguridad: la misma CSP completa, sin marcos, HTTPS obligatorio, cámara y ubicación apagadas, recursos solo del propio sitio.
- El juego a distancia limpia todo lo que llega de otro celular y el anfitrión solo acepta toques válidos.
- Inicio de sesión: tras 5 fallos hay que esperar (30 s, 2, 10 y 30 min); la sesión dura 14 horas; el pase de administrador no queda guardado.
- El permiso de administrador se vuelve a calcular al abrir la página: no basta con editar la sesión guardada en el navegador.
- Panel de admin: tras 3 contraseñas incorrectas la espera crece (1, 5, 15 y 60 min); se bloquea solo tras 10 minutos sin uso (con cuenta regresiva visible) y el pase dura como máximo 8 horas.
- Borrar una cuenta o un código (y aprobar un pedido de borrado) pide escribir su nombre; cerrar la sesión de alguien pide confirmar.
- El PIN de una cuenta nueva ya no aparece en un aviso: queda oculto y solo se muestra o copia si el admin lo pide. La clave web de Firebase se escribe oculta.
- El QR de pago solo se acepta como imagen PNG, JPG, WEBP o GIF incrustada; cualquier otra cosa se ignora.
- Límite importante: todo lo anterior corre en el navegador. La protección real de los datos son las **reglas de Firebase**: solo el correo del administrador debe poder escribir en `acceso/` (salvo `solicitudes`, `pedidos` y `stats` del propio usuario) y leer `acceso/stats`, `acceso/solicitudes` y `acceso/pedidos`. Revísalas en la consola de Firebase.
- El APK no permite respaldos y solo abre páginas del propio juego.

## Más adelante, para Google Play (todavía no)

- Habrá que agregar al `build.yml` el paquete AAB y abrir la app con `?tienda=play` (oculta precios y QR).
