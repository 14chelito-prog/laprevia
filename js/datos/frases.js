/* =====================================================================
   FRASES DE «Oh... Cañamos...!» · VERSIÓN 2
   Todas las frases que salen al azar, ordenadas por lugar:
     login · pantallaLogin · inicio · titulos · aleatorio · categorias ·
     juegos (una lista por juego) · mesa · cumplio · nocumplio · ganador
   Para agregar una frase: escríbela entre comillas y ponle coma al final.
   ===================================================================== */
"use strict";
const FRASES = {};

/* Al entrar (después del usuario y PIN) */
FRASES.login = [
  "Bienvenidos. Dejen su dignidad en la puerta, hoy no la van a necesitar.",
  "¿Seguros que quieren jugar? El Mentisan y el paracetamol de mañana no vienen incluidos.",
  "Adelante. Jueguen bajo su propio riesgo, después no lloren por los mensajes enviados a sus ex.",
  "¡Bienvenidos! Entran como grandes amigos, salen peleados o besándose. No hay punto medio.",
  "Acomódense. Hoy se revelan secretos y mañana echamos la culpa al alcohol.",
  "Regla número uno: lo que se dice en el juego, se niega mañana.",
  "Aviso: este juego no se hace responsable de confesiones, besos ni stickers vergonzosos.",
  "Esconde el celular. O mejor no, que alguien lo va a necesitar para un reto.",
  "Hoy descubrirás quién es tu verdadero amigo… y quién solo vino por los sorbos.",
  "El que se ríe primero, toma. El que se ríe último, también.",
  "Si mañana no te acuerdas de nada, fue un éxito.",
  "Prepárate: la ruleta no tiene piedad y la botella tampoco.",
  "Nivel de dificultad de hoy: explicarle a tu mamá las fotos de mañana.",
  "Comodines hay pocos, vergüenzas hay muchas. Úsalos con sabiduría.",
  "¿Verdad o reto? Spoiler: igual vas a terminar tomando.",
  "Hoy el que no cuenta su secreto, lo cuenta su mejor amigo.",
  "Bienvenido al único lugar donde mentir bien te da puntos.",
  "Se busca valiente para el primer reto. Requisito: cero vergüenza.",
  "Atención: el 'yo nunca' de hoy va a destapar más de un 'yo sí'.",
  "Que empiece la previa. La fiesta es solo una excusa.",
  "Recuerda: tomar agua entre rondas también es de valientes.",
  "El dado decide, tú cumples y el grupo se ríe. Así de simple.",
  "Esta noche nadie es inocente, solo algunos todavía no los descubren.",
  "Entraste con estilo. Saldrás con historias.",
  "Si te toca un reto difícil, recuerda que el grupo lo va a grabar igual.",
  "Pasar el turno se permite. Que te digan gallina, también.",
  "Ojo con el impostor: puede estar sentado justo a tu lado.",
  "Hoy la pareja se conoce más… para bien o para mal.",
  "Bienvenido. El hígado ya firmó el contrato, tú solo disfruta.",
  "Primera ronda de calentamiento. La segunda ya es otra historia.",
  "Aquí no hay perdedores, solo gente que toma más que otros.",
  "Advertencia: después de tres rondas, todos cantan bien.",
  "La bomba está por explotar y alguien todavía no sabe que le toca.",
  "Hoy se juega limpio. Bueno, casi limpio.",
  "Cuidado con los secretos: la paranoia nunca olvida.",
  "Si viniste a hacerte al santo, mejor andá a rezar al Socavón. ¡Aquí se chupa!",
  "Entras sano, sales en radiotaxi y sin dignidad. ¡Que empiece la previa!",
  "El que no toma, no juega, y el que se queja, le damos puro singani.",
  "Acomódense. Hoy se revelan secretos y mañana echamos la culpa a la mezcla.",
  "Preparen esos hígados. El Mentisan y el paracetamol no vienen incluidos.",
  "Hoy se toma 'seco y volteado'. Prohibido dejar lagrimitas en el vaso.",
  "¿'Una nomás y me voy'? Esa mentira ya no nos la creemos. ¡A jugar!",
  "Advertencia: Este juego puede causar ch'aqui severo y audios enviados a tu ex.",
  "Dejen el orgullo en la puerta. Hoy todos terminan cantando cumbia cortavenas.",
  "Si alguien dice 'una más y me voy', no le creas.",
  "Que gane el mejor. Y que el peor reparta la próxima vuelta.",
  "El juego empieza ahora. Las excusas, mañana.",
  "Bienvenido/a al gran preste de la previa: aquí se baila, se toma y se confiesa.",
  "Hoy la diablada es tuya: ¡al seco nomás, caserito!",
  "El que no llegó con ganas, se va con yapa de recuerdos.",
  "Esta noche, más vale chuflay en mano que arrepentimiento volando.",
  "Que no falte el api, la salteña ni el chisme de la noche.",
  "Ojo: quien se rinde primero, lava los vasos mañana.",
  "Como en Carnaval: se entra con miedo y se sale bailando.",
  "El Ekeko ya te bendijo: hoy te toca farra.",
  "Si pierdes, tomas; si ganas, repartes. ¡Así de justos somos!",
  "Hoy el singani habla y las excusas se quedan en la puerta.",
  "Aquí no se viene a ver, se viene a jugar.",
  "El que se enoja, pierde… y además toma.",
  "Hoy el ch'aqui es problema del yo de mañana.",
  "Entra sin miedo: lo peor que puede pasar es una buena anécdota.",
  "La mesa está servida y los retos también.",
  "Menos excusas y más salud.",
  "Amigo que no juega, amigo que sirve los sorbos.",
  "Hoy se juega hasta que cante el gallo o se acabe el hielo.",
  "Si no hay foto, no pasó; si hay foto, se niega.",
  "El que avisa no es traidor: aquí se viene a perder la vergüenza.",
  "Hoy se toma con fe: mañana vemos quién se acuerda.",
  "Bienvenido a la previa: aquí nadie se va sin contar un secreto.",
  "El que llega tarde paga la primera ronda. Así dice el reglamento que acabamos de inventar.",
  "Sírvete nomás, que el vaso vacío trae mala suerte.",
  "Aquí no se juzga a nadie… en voz alta.",
  "Dicen que la primera ronda es para calentar. La segunda ya es confesión.",
  "Hoy el que se ríe, paga; y el que no se ríe, también.",
  "Si tu vaso suena a hueco, algo estás haciendo mal.",
  "Entraste a la previa: lo que digas puede y será usado para molestarte toda la semana.",
  "La casera fía, pero este juego no perdona.",
  "Ya llegaste: ahora nadie se va temprano, ¿ya?",
  "Con calma y buena letra… hasta la tercera ronda. Después, que sea lo que Dios quiera.",
  "El que avisa no es traidor: hoy toca fondo blanco.",
  "Aquí se respeta la fila, la yapa y al que invita.",
  "Dejá el celular boca abajo. El único que mira pantalla es el que lee la carta.",
  "Hoy brindamos por los que están, por los que faltan y por el que va a pagar la próxima.",
  "No hay mal que dure cien años ni previa que termine a su hora.",
  "Se vino la noche: afinen la garganta y aflojen la lengua.",
  "Regla de oro: lo que se cuenta en la mesa, se queda en la mesa.",
  "Que no falte el hielo, la música ni el que cuenta los mismos chistes de siempre.",
  "Hoy nadie dice «una nomás». Ya nos conocemos.",
  "El que se enoja pierde… y además invita.",
  "A esta mesa se viene con sed y sin vergüenza.",
  "Tranquilo, que recién empieza: guardá fuerzas para la última ronda.",
  "Hoy se juega limpio: el que hace trampa, toma doble y baila solo.",
  "Como dice la abuela: primero se saluda, después se brinda.",
  "La noche es joven y tu hígado todavía no se ha quejado.",
  "Prohibido decir «mañana trabajo». Todos trabajamos mañana.",
  "Aquí el más callado termina cantando. Vas a ver.",
  "Arriba, abajo, al centro… y que empiece el juego.",
  "¡Llegaste, cumpa! La previa ya estaba aburrida sin ti.",
  "Entra nomás, que aquí nadie se va temprano.",
  "Bienvenido/a a la farra: el ch'aki de mañana corre por tu cuenta.",
  "¡Achachay! Ya llegó el que faltaba. Sirvan el primero.",
  "Aquí se viene a reír, a confesar y a tomar de a sorbitos.",
  "Deja tu vergüenza en la puerta, caserito, que aquí no sirve.",
  "¡Jallalla! Que empiece la previa y que nadie se arrugue.",
  "Hoy no se trabaja, hoy se juega. Mañana vemos.",
  "Entraste. Ahora ya no hay vuelta atrás, ¿ya?",
  "Tu hígado te saluda y te pide paciencia.",
  "Prepárate, que aquí los secretos salen como chuflay en fiesta.",
  "Bienvenido/a: el que llega último, sirve la primera ronda.",
  "¡Salucita! Que la noche sea larga y los sorbos cortos.",
  "Llegaste justo: la mesa ya estaba eligiendo a su primera víctima.",
  "Aquí la previa empieza cuando tú dices… o cuando el celular manda.",
  "¡Qué fue, pues! Entra y elige con qué empezamos.",
  "Hoy la consigna es clara: harta risa y nada de llorar por el ex.",
  "Que no te falte la yapa ni la buena compañía.",
  "Entra con fe, sal con anécdotas.",
  "Bienvenido/a al juego donde el más calladito termina cantando."
];

/* Debajo del logo en la pantalla de inicio de sesión (van cambiando) */
FRASES.navidad = [
  "Esta Navidad, el mejor regalo es la previa con los de siempre.",
  "Jo, jo, jo… ¿quién trajo la picana?",
  "Papá Noel ya revisó la lista: hoy todos se portan bien… más o menos.",
  "Noche de paz, noche de previa.",
  "Buñuelos, villancicos y un dado que no perdona.",
  "El amigo secreto ya se delató solito.",
  "Brindemos por los que están y por los que vienen en camino.",
  "El único que llega en trineo es Papá Noel: si tomas, no manejes."
];
FRASES.pantallaLogin = [
  "El juego de la previa",
  "Inicia sesión y que empiece la farra",
  "Cartas, dados, retos y confesiones",
  "Más de 60 juegos para la previa",
  "Para jugar en pareja o con amigos",
  "Toma con cabeza: sorbo a sorbo",
  "Juega en la mesa o a distancia",
  "Hecho en Bolivia, con harta yapa"
];

/* Saludo grande del inicio */
FRASES.inicio = [
  "Porque el hígado es joven y la noche también. Entras sano, sales gateando. Lo que pasa en el juego, se queda en el juego (hasta mañana).",
  "Junta a tu gente, sirvan los vasos y dejen que las cartas hagan el resto. Aquí nadie se aburre y nadie se salva.",
  "El juego que convierte una juntada tranquila en la anécdota de todo el año. Después no digan que no avisamos.",
  "Retos, confesiones y castigos al estilo de la casa. Se juega con ganas, se toma con cabeza y se ríe sin medida.",
  "Para la previa, el after y hasta el almuerzo familiar (con cuidado). Tú pones a los jugadores, nosotros el desorden.",
  "Una ronda para romper el hielo, dos para soltar la lengua y tres para bailar. De la cuarta en adelante ya nadie responde.",
  "Aquí se viene a reír, a confesar y a brindar. El que se porta bien, pierde.",
  "Más de cincuenta juegos y miles de cartas para que la noche no se acabe temprano. ¡Salud, caserito!",
  "Elige un juego, sirve los vasos y que la noche decida.",
  "¿Sin ideas? Toca «Sorpréndeme» y que la suerte elija por ti.",
  "La previa perfecta empieza con un buen juego y mejor compañía.",
  "Hoy la mesa manda: tú solo elige por dónde empezar."
];

/* Subtítulos que acompañan a cada título de la página */
FRASES.titulos = {
  "inicio": [
    "¿Qué jugamos hoy, cumpa?",
    "Elige tu juego",
    "La previa empieza aquí",
    "¿Con qué rompemos el hielo?",
    "Hoy se juega con todo",
    "Que empiece la farra"
  ],
  "categorias": [
    "Categorías",
    "Elige tu tipo de farra",
    "¿Por dónde empezamos?",
    "Escoge tu veneno",
    "Para todos los gustos"
  ],
  "juegos": [
    "Juegos de la categoría",
    "Escoge uno y dale nomás",
    "Los favoritos de la mesa",
    "Toca y juega"
  ],
  "jugadores": [
    "La mesa de hoy",
    "¿Quiénes juegan?",
    "Los valientes de la noche",
    "Anota a los cumpas"
  ],
  "distancia": [
    "Juega a distancia",
    "Cada uno desde su celular",
    "La farra sin fronteras",
    "Conectados y con vaso en mano"
  ],
  "ajustes": [
    "Ajustes",
    "A tu gusto, caserito",
    "Configura la farra"
  ],
  "ranking": [
    "El podio de la noche",
    "¿Quién va ganando?",
    "Resumen de la farra"
  ],
  "aleatorio": [
    "¡Sorpréndeme!",
    "Que decida la suerte",
    "Al azar nomás",
    "La ruleta del destino"
  ]
};

/* Cuando el botón «Sorpréndeme» elige juego y categoría */
FRASES.aleatorio = [
  "¡Te tocó! Y no hay devolución, ¿ya?",
  "La suerte habló: a jugar se ha dicho.",
  "Ni lo pienses, cumpa: dale nomás.",
  "El destino eligió por ti. Salud por eso.",
  "Cayó donde tenía que caer. ¡Jallalla!",
  "Esto no lo elegiste tú, lo eligió la farra."
];

/* Una lista por categoría */
FRASES.categorias = {
  "confesiones": [
    "Aquí se confiesa hasta el más callado, caserito.",
    "Carta en la mesa, secreto afuera.",
    "Lee fuerte y sin miedo: la carta no miente.",
    "Verdades que duelen y retos que dan risa.",
    "Baraja nueva, chismes nuevos.",
    "Aquí las cartas hablan más que tu ex.",
    "Una carta más y alguien termina contando todo.",
    "Lo que se dice en la previa, se queda en la previa… hasta el lunes."
  ],
  "retos": [
    "El que saca la carta, la cumple. Sin llorar.",
    "Aquí se manda y se obedece, ¿ya?",
    "Retos para valientes y castigos para flojos.",
    "El celular da las órdenes; tú solo cumple.",
    "Hoy manda el pasante y la mesa obedece.",
    "Brindis, castigos y órdenes al estilo de la casa.",
    "No hay excusa que valga: reto es reto.",
    "¡Salucita! Y que el castigo sea leve."
  ],
  "azar": [
    "La suerte es para el que se anima. ¡Salud nomás!",
    "Dado tirado, destino sellado.",
    "Hoy la suerte anda traviesa: cuiden sus vasos.",
    "El que tira primero, toma primero.",
    "A la suerte no se le discute, se le brinda.",
    "Gira, tira y que sea lo que tenga que ser.",
    "Aquí no gana el más vivo, gana el más suertudo.",
    "Sopla los dados, que la mesa está mirando."
  ],
  "barajas": [
    "Baraja en mano y cara de póker.",
    "El rey manda, la reina perdona y el As decide.",
    "Cartas, pirámides y faroles: aquí se miente con estilo.",
    "Mezcla bien, que la mesa sospecha.",
    "Una carta alta y te salvas; una baja y brindas.",
    "Lotería, póker y reyes: de todo como en la feria.",
    "El que reparte, no siempre gana.",
    "Juegos de siempre con trampa de ahora."
  ],
  "rapidos": [
    "Rapidito nomás, que la previa no espera.",
    "Piensa rápido o toma lento.",
    "Cinco segundos y ni uno más, ¿ya?",
    "El que duda, pierde. El que pierde, brinda.",
    "Para calentar motores antes del desorden.",
    "Cortito y al pie, como buen gol.",
    "Lengua rápida, vaso lleno.",
    "Aquí se juega a mil: no parpadees."
  ],
  "adivina": [
    "Adivina, adivinador: el que falla, invita.",
    "Aquí se ve quién estudió y quién solo farreó.",
    "Emojis, canciones y Bolivia en preguntas.",
    "Achunta la respuesta y manda tú.",
    "Celular en la frente y amigos gritando pistas.",
    "Dibujos feos, risas garantizadas.",
    "Cultura general y cultura chupística, todo en uno.",
    "¿Lo sabías o lo adivinaste? Igual cuenta."
  ],
  "pareja": [
    "Para los enamorados… y los que todavía no se animan, ¿ya?",
    "De a dos se juega mejor.",
    "Menos celular y más mirarse a los ojos.",
    "Aquí se conocen de nuevo, aunque lleven años.",
    "Un juego, dos corazones y cero testigos.",
    "Para reír juntos, abuenarse y lo que venga después.",
    "El amor también se juega… y se gana de a dos.",
    "Cierren la puerta: esta categoría es solo para ustedes."
  ]
};

/* Una lista por juego (se muestra al abrirlo) */
FRASES.juegos = {
  "vor": [
    "¿Verdad o reto? Elige bien, que la mesa no olvida.",
    "Verdad para los valientes, reto para los que no tienen nada que perder.",
    "El clásico que nunca falla y siempre delata a alguien.",
    "Aquí no hay término medio, cumpa: o cantas o cumples.",
    "Elige rápido, que la mesa ya está afilando los dientes."
  ],
  "mix": [
    "Todo revuelto, como buen plato paceño.",
    "No sabes qué viene, y esa es la gracia.",
    "Un poco de todo y nadie se salva.",
    "Hoy toca un poco de todo, como la yapa de la casera.",
    "Ni tú sabes qué carta viene, ¿ya?"
  ],
  "haz": [
    "Cumple y suma, o toma y calla.",
    "Los puntos se ganan con valor, no con excusas.",
    "Haz el reto o hazte amigo del vaso.",
    "Valiente suma puntos; flojito suma sorbos.",
    "Al que se achica, la mesa no le perdona."
  ],
  "yonunca": [
    "Yo nunca… ajá, claro, cuéntame otra.",
    "El que baja el vaso sin tomar, miente.",
    "Aquí se descubren los santos de mentira.",
    "Yo nunca… y ahí nomás todos se miran.",
    "Confiesa con el vaso, que la boca miente."
  ],
  "quien": [
    "A la cuenta de tres, todos señalan. Sin rencores.",
    "La mesa ya sabe quién es. Solo falta confirmarlo.",
    "El dedo no miente, caserito.",
    "Todos ya saben a quién apuntar, solo falta el valor.",
    "Uno, dos, tres… ¡y el dedo acusador!"
  ],
  "paranoia": [
    "Alguien dijo tu nombre y no sabes por qué.",
    "El que quiere saber la pregunta, que pague con 1 sorbo.",
    "Susurros, miradas y mucha curiosidad.",
    "¿Qué habrán dicho de ti? La curiosidad cuesta un sorbo.",
    "Susurro va, susurro viene, y tú ahí sin saber nada."
  ],
  "cartas": [
    "La carta manda y la mesa obedece.",
    "Reglas, brindis y duelos: saca una y que tiemble el resto.",
    "Hoy la baraja viene con ganas de mandar.",
    "La baraja tiene más mañas que tu tío en Navidad.",
    "Saca la carta y que la mesa obedezca, nomás."
  ],
  "piropos": [
    "Dilo sin reírte, si puedes.",
    "Piropos de los buenos y de los que dan vergüenza.",
    "Con cariño y un poquito de atrevimiento.",
    "Ponle sentimiento, como serenata a la imilla.",
    "Piropo bien dicho, cachete colorado."
  ],
  "detector": [
    "La mesa decide si le creemos o no.",
    "Cuenta la historia sin que te tiemble la voz.",
    "Aquí se cae el mentiroso antes que el borracho.",
    "Cara de santo, historia de diablo.",
    "El que miente rápido se pilla solito."
  ],
  "dictadura": [
    "Aquí manda 1 sorbo solo, y los demás obedecen.",
    "La ley es la ley, aunque la haya inventado hace un minuto.",
    "Poder absoluto por una ronda. Úsalo con maldad.",
    "Aquí no hay democracia, hay celular.",
    "Orden dada, orden cumplida, cumpa."
  ],
  "sinfiltro": [
    "Se dice todo y sin anestesia.",
    "Lo que pienses, dilo. Después arreglan.",
    "Para amistades fuertes y egos resistentes.",
    "Sin filtro y sin abogado.",
    "Lo que se dice aquí, mañana es chisme del barrio."
  ],
  "juerga": [
    "Empieza tranqui y termina en descontrol.",
    "Cada nivel sube la temperatura de la mesa.",
    "La juerga no se explica, se juega.",
    "La juerga empieza suave y termina en ch'aki.",
    "Tranqui al principio, descontrol al final: así es la farra."
  ],
  "malcuates": [
    "Los amigos de verdad te votan primero.",
    "Con cuates así, ¿quién necesita enemigos?",
    "Señalen sin pena: aquí todos son culpables.",
    "Con cuates así, el chisme está garantizado.",
    "Vota sin miedo: igual te van a votar a ti."
  ],
  "botella": [
    "Gira, gira… y que le toque al más callado.",
    "La botella no tiene favoritos, pero tiene puntería.",
    "Donde apunta, alguien suda.",
    "La botella sabe más secretos que el cantinero.",
    "Gira, gira… ¡achachay, te tocó!"
  ],
  "tablero": [
    "Tira el dado y avanza… o retrocede con dignidad.",
    "Sesenta y cuatro casillas para llegar entero a la meta.",
    "El camino es largo y los vasos están llenos.",
    "Paso a paso, sorbo a sorbo.",
    "El dado manda y el tablero cobra."
  ],
  "ludo": [
    "Cuatro colores, un dado y cero piedad.",
    "Aquí la amistad dura hasta que te comen la ficha.",
    "Sale con seis y vuelve a casa con sorbos.",
    "En los rombos estás a salvo; afuera, que sea lo que el dado quiera.",
    "El que come, tira otra vez. El comido, brinda."
  ],
  "ruleta": [
    "Dale vuelta y que la suerte decida.",
    "La ruleta siempre cae donde más duele.",
    "Gira sin miedo: lo peor ya lo conoces.",
    "La ruleta tiene q'encha para alguien esta noche.",
    "Dale vuelta con fe, caserito."
  ],
  "reyes": [
    "Cada carta, una orden. El cuarto rey se toma todo.",
    "El juego de los reyes y los que mañana no se acuerdan.",
    "Saca la carta y cumple, majestad.",
    "Reina la fiesta, manda el rey.",
    "El cuarto rey no perdona ni al jailón."
  ],
  "piramide": [
    "Sube la pirámide y reparte sorbos sin piedad.",
    "El que miente sobre su carta, lo paga doble.",
    "Fila por fila, la cosa se pone seria.",
    "Mentir con cara de póker también es un arte.",
    "Arriba en la pirámide, arriba los sorbos."
  ],
  "mayor": [
    "¿Mayor o menor? Piensa bien, que cada error se toma.",
    "Racha larga, castigo grande.",
    "Tan fácil que da miedo equivocarse.",
    "¿Sube o baja? Como la pasaje del minibús.",
    "Achunta tres seguidas y te vuelves leyenda."
  ],
  "todys": [
    "Tira los dados y cumple lo que salga.",
    "Cuidado con el doce: nadie lo quiere.",
    "Dados de previa: aquí manda el número.",
    "Dados en la mano y la mesa temblando.",
    "Cada número tiene su castigo, ¿ya?"
  ],
  "cacho": [
    "¡Dormida! Y que nadie mueva la mesa.",
    "El cacho de toda la vida, versión para apurados.",
    "Sacude el cubilete con fe, caserito.",
    "¡Grande servida y que se caiga la casa!",
    "Cubilete en mano, honor en juego."
  ],
  "anotador": [
    "Aquí se anota todo y no se perdona nada.",
    "El cuadrito no miente: el que perdió, perdió.",
    "Papel y lápiz ya no hacen falta.",
    "Tus dados, tu cubilete, nuestra cuenta.",
    "Que nadie se haga el loco con los puntos."
  ],
  "pasanaku": [
    "Hoy le toca a uno, mañana a otro. Así es el pasanaku.",
    "El pozo crece y alguien se lo va a tomar todo.",
    "Aporta tu sorbo, que ya te llegará el turno.",
    "El pozo crece como la cuota del pasanaku.",
    "Hoy pones, mañana te toca."
  ],
  "rusa": [
    "Seis vasitos, una sorpresa. ¿Quién se anima?",
    "Elige con cuidado: uno de esos pica.",
    "La suerte está servida en chupitos.",
    "Click, click… ¿y si el siguiente es el tuyo?",
    "Seis vasitos y un solo valiente."
  ],
  "torre": [
    "Saca una pieza y cumple lo que diga.",
    "Pulso firme, que la torre no perdona.",
    "El que la tumba, se toma las consecuencias.",
    "Mano de cirujano, nervios de acero.",
    "Si se cae, que sea con estilo."
  ],
  "strip": [
    "Mala mano, menos ropa.",
    "Aquí se apuesta lo que traes puesto.",
    "Póker entre valientes: el farol sale caro.",
    "Buena mano, buena ropa; mala mano, a quitarse algo.",
    "El farol más caro es el que se ve."
  ],
  "mini": [
    "Juegos cortitos para que nadie se enfríe.",
    "Uno rapidito mientras llegan los que faltan.",
    "Cinco minutos de puro relajo.",
    "Juegos cortitos para la mesa impaciente.",
    "Uno rapidito y seguimos con la farra."
  ],
  "cinco": [
    "Cinco segundos: piensa menos y habla más.",
    "El reloj corre y tu mente se queda en blanco.",
    "Tres respuestas, cinco segundos, cero excusas.",
    "Piensa rápido, cumpa, que el reloj no espera.",
    "Cinco segundos dan para mucho… o para nada."
  ],
  "impostor": [
    "Uno de ustedes no sabe de qué hablamos.",
    "Disimula bien, que todos te están mirando.",
    "Encuentren al impostor antes de que se ría.",
    "Alguien aquí está chamuyando.",
    "Cara de inocente, corazón de impostor."
  ],
  "cultura": [
    "Nombra uno y pasa. El que repite, toma.",
    "Aquí se mide la cultura… chupística.",
    "Rápido, que la lista se acaba y los vasos no.",
    "Palmas arriba y cerebro despierto.",
    "Cultura chupística: el que se tranca, brinda."
  ],
  "bomba": [
    "La bomba está por explotar y alguien no sabe que le toca.",
    "Pásala rápido, que suena cada vez más fuerte.",
    "Responde y suelta: no te quedes con ella.",
    "Tic, tac, tic, tac… ¿a quién le explota?",
    "Pásala rápido, que esta bomba no es de carnaval."
  ],
  "papa": [
    "La papa quema: pásala antes de que suene.",
    "Responde y entrega, sin quedarte pensando.",
    "El que se queda con la papa, se queda con el sorbo.",
    "La papa quema más que el ají de la casera.",
    "Que no se te quede la papa, que te cobra todo."
  ],
  "maneras": [
    "Maneras de… lo que sea. La creatividad se premia.",
    "El que se queda sin ideas, se queda con el vaso.",
    "Ingenio rápido para respuestas absurdas.",
    "Creatividad boliviana al poder.",
    "El que se queda en blanco, se queda con el castigo."
  ],
  "futbol": [
    "Si sabes de fútbol, demuéstralo. Si no, a tomar.",
    "Del Tigre de La Paz a Messi: el que falla, toma.",
    "Hincha que se respeta, sabe la alineación de memoria."
  ],
  "trivia": [
    "Demuestra que sabes algo más que brindar.",
    "El que falla, toma. El que acierta, manda.",
    "Preguntas difíciles… ¿de verdad sabes tanto?",
    "Aquí se ve quién estudió y quién solo farreó.",
    "Acierta y manda; falla y brinda."
  ],
  "emojis": [
    "Adivina la película antes de que se te acabe el sorbo.",
    "Dibujitos que hasta tu tía entendería. ¿O no?",
    "Mira bien: la respuesta está en los emojis.",
    "Dibujitos que hasta la abuelita adivina.",
    "Mira bien, que la respuesta te está guiñando el ojo."
  ],
  "canta": [
    "El que no se la sabe, la tararea y toma.",
    "Afinen la garganta, que hoy hay concierto.",
    "Aquí se canta con el alma y sin oído.",
    "Canción descrita en formal, cantada en informal.",
    "Si la sabes, cántala con todo el corazón."
  ],
  "frente": [
    "Celular en la frente y a adivinar con las pistas.",
    "Tus amigos gritan, tú adivinas.",
    "Inclina para acertar, pero no te caigas.",
    "Celular en la frente y amigos gritando: así se juega.",
    "Inclina, adivina y no te hagas lío."
  ],
  "pareja": [
    "Preguntas para conocerse un poquito más.",
    "Respondan con el corazón y sin apuro.",
    "De lo tierno a lo picante, ustedes eligen.",
    "Preguntas para mirarse a los ojos sin el celular.",
    "Conocerse también es un juego bonito."
  ],
  "conocete": [
    "Cientos de preguntas para redescubrirse.",
    "Escuchar sin juzgar también es querer.",
    "Una pregunta más y ya no son los mismos.",
    "Cada pregunta, un pedacito nuevo de ti.",
    "Hablen despacito, que esto va en serio."
  ],
  "jpareja": [
    "Juegos para dos, sin nadie que moleste.",
    "Un ratito de juego y muchas risas juntos.",
    "Para cuando quieren jugar pero no salir.",
    "Juegos para dos y risas para toda la noche.",
    "Ustedes dos y ninguna excusa."
  ],
  "mentiras": [
    "Tres frases, una trampa. ¿Me conoces o no?",
    "Miente bonito, que te están mirando a los ojos.",
    "La verdad siempre se esconde entre dos cuentos.",
    "Miente con cariño, que te están mirando.",
    "Tres frases y un corazón que no sabe mentir."
  ],
  "dado": [
    "Tira los dados y deja que el amor decida.",
    "Una acción, un lugar y nada de quejas.",
    "Lo que salga, se cumple despacito.",
    "Tira el dado y que la suerte los junte.",
    "Acción, zona y tiempo: el resto lo ponen ustedes."
  ],
  "conoces": [
    "¿Cuánto me conoces? Ahora vamos a ver.",
    "Cada error se paga con un beso o 1 sorbo.",
    "Adivina mi respuesta y gana el punto.",
    "¿Me conoces o solo me miras bonito?",
    "Acierta y gana; falla y paga con cariño."
  ],
  "cupones": [
    "Vale por un mimo, sin fecha de vencimiento.",
    "Regalos chiquitos que se cobran cuando quieras.",
    "Guarda tu cupón: algún día lo vas a necesitar.",
    "Vale por un mimo, cobrable cuando quieras.",
    "Guárdalo bien, que estos cupones no vencen."
  ],
  "placer": [
    "Reglas claras, noche larga.",
    "Cada regla dura lo que ustedes aguanten.",
    "Se obedece con una sonrisa.",
    "Reglas para dos y una noche larga.",
    "Se cumple con ganas o no se cumple."
  ],
  "fuego": [
    "Fuego cruzado: el que pierde, entrega algo.",
    "Reto contra reto, mirada contra mirada.",
    "Aquí la temperatura sube sola.",
    "Fuego que se enciende de a dos.",
    "Aquí la temperatura sube sin pedir permiso."
  ],
  "doble": [
    "Suena mal, pero no es lo que piensas… ¿o sí?",
    "La mente sucia siempre adivina primero.",
    "Frases inocentes para gente que no lo es.",
    "Suena mal, pero piensas peor.",
    "Doble sentido, triple risa."
  ],
  "llama": [
    "Lo que se cuida, vuelve a encenderse.",
    "Para abuenarse, escucharse y volver a elegirse.",
    "Hoy no gana nadie: ganan los dos.",
    "Un paso a la vez, pero de la mano.",
    "Hablar, escuchar y volver a elegirse.",
    "Lo que se riega, florece."
  ],
  "tabamor": [
    "Casilla a casilla, más cerquita.",
    "Un tablero largo para una noche sin apuro.",
    "Avancen juntos y cumplan lo que toque.",
    "Casilla a casilla, corazón a corazón.",
    "Avancen juntitos, sin apuro."
  ],
  "clasicos": [
    "Los juegos de siempre, explicados para que nadie haga trampa.",
    "Solo necesitas vasos, cartas y amigos.",
    "Los que jugaban tus tíos, pero mejor contados.",
    "Los juegos de siempre, con reglas claras.",
    "Para que nadie diga «así no se juega»."
  ],
  "mis": [
    "Tus propias cartas, tus propias reglas.",
    "Escribe lo que la mesa se merece.",
    "Las cartas caseras siempre son las más crueles.",
    "Tus cartas, tus reglas, tu desorden.",
    "Escribe la carta que tu mesa se merece."
  ],
  "ranking": [
    "Aquí se ve quién vino a jugar y quién a mirar.",
    "Los números no mienten: alguien va primero en sorbos.",
    "El podio de la noche, para presumir o esconderse.",
    "El podio de la noche, sin trampas.",
    "Aquí se ve quién vino a jugar."
  ],
  "confesionario": [
    "Escribe sin firmar: nadie sabrá que fuiste tú.",
    "Confesiones anónimas que la mesa va a adivinar.",
    "Lo que no te animas a decir, escríbelo.",
    "Escribe sin miedo, nadie sabrá que fuiste tú.",
    "Confesiones anónimas y miradas sospechosas."
  ],
  "castigos": [
    "El que la debe, la paga. Gira la ruleta.",
    "Castigos para todos los gustos y todas las culpas.",
    "No hay escapatoria: solo queda girar.",
    "El que la debe, la paga. Así nomás es.",
    "Gira y acepta tu destino, caserito."
  ],
  "entrada": [
    "De la Avenida Cívica al Socavón: nadie llega sobrio.",
    "Cada personaje tiene su poder. Úsalo con cariño… o sin piedad.",
    "Esto no es una entrada, es una peregrinación al vaso.",
    "¡Jallalla Oruro! Que empiece la entrada.",
    "Con matraca o con plumas, todos bailan hasta el Socavón."
  ],
  "loteria": [
    "¡El diablo, el que te lleva al baile!",
    "Tablilla llena, garganta seca: grita ¡Lotería!",
    "Aquí la suerte canta y el que pierde, brinda.",
    "Atenta la tablilla, que la figura ya viene.",
    "¡Lotería! y que la mesa pague el brindis."
  ],
  "dudo": [
    "Dados escondidos y caras de póker.",
    "Si dudas, dudas. Si mientes, tomas.",
    "El que miente mejor, toma menos.",
    "Si dudas, que sea con razón.",
    "Dados tapados, caras de santos."
  ],
  "pasante": [
    "El pasante manda, la mesa obedece.",
    "Pasar la fiesta es un honor… y una cuenta.",
    "Hoy mandas tú. Mañana, a pagar la banda.",
    "El pasante manda y la banda toca.",
    "Hoy mandas tú; mañana, a pagar la fiesta."
  ],
  "subasta": [
    "Todo secreto tiene un precio. ¿Cuánto vale el tuyo?",
    "El que más puja, más escucha.",
    "Aquí se venden secretos, no se fían.",
    "Todo secreto tiene precio en esta mesa.",
    "¡A la una, a las dos… vendido!"
  ],
  "temporada": [
    "Para cada fecha, su mazo.",
    "Todos Santos, carnaval o cumpleaños: siempre hay motivo.",
    "El calendario boliviano es una excusa para brindar.",
    "Cada fecha tiene su farra.",
    "Carnaval, Todos Santos o cumpleaños: siempre hay motivo."
  ],
  "termometro": [
    "Del 1 al 10, ¿qué tan bien conoces a tu gente?",
    "Tu pista dice más de ti que el número.",
    "Ni muy frío ni muy caliente: justo en el sorbo.",
    "Ni frío ni caliente: tibio como la chela olvidada.",
    "Del 1 al 10, ¿qué tan bien conoces a tus cuates?"
  ],
  "dibuja": [
    "Si nadie entiende tu dibujo, el arte toma.",
    "Picasso también empezó dibujando llamas mal hechas.",
    "Una línea vale más que mil gritos.",
    "Dibuja como puedas, adivinen como quieran.",
    "Picasso hubiera tomado harto con estos dibujos."
  ],
  "preguntados": [
    "¿Cuánto sabes de tu Bolivia?",
    "Folklore, fútbol, comida e historia: aquí se ve quién estudió.",
    "Respuesta mala, sorbo bueno.",
    "¿Bolivianísimo o turista? Aquí se sabe.",
    "Del Illimani al Chaco, pregunta por pregunta."
  ],
  "reflejos": [
    "El más lento de la mesa, invita.",
    "Dedo listo, vaso lleno.",
    "Aquí no gana el más rápido: pierde el más lento.",
    "Dedo listo y ojo atento.",
    "El último en tocar paga la ronda."
  ],
  "karaoke": [
    "Canta fuerte, que el micrófono no perdona.",
    "Si desafinas, que sea con ganas.",
    "El que canta su mal espanta… y el que no, toma.",
    "Micrófono en mano y vergüenza en la puerta.",
    "Canta como en la boda de tu prima."
  ],
  "challa": [
    "Para la Pachamama primero, después para nosotros.",
    "Cada ocasión tiene su brindis.",
    "¡Jallalla! Que nunca falte.",
    "Primero para la Pachamama, después para nosotros.",
    "¡Salucita! Que nunca falte."
  ]
};

/* Entre turnos */
FRASES.mesa = [
  "La bomba está por explotar y alguien todavía no sabe que le toca.",
  "El que mucho pregunta, mucho toma.",
  "Ojo: el que se hace el dormido igual juega.",
  "Vaso servido no se desprecia.",
  "Aquí el que pestañea, pierde.",
  "No es chisme, es información de la mesa.",
  "Si dudás, tomá. Si no dudás, tomá igual.",
  "La mesa todo lo ve y todo lo comenta.",
  "El que elige verdad tiene algo que esconder.",
  "El que elige reto no sabe en lo que se mete.",
  "Dicen que el último sorbo es el que cuenta. Mentira: cuentan todos.",
  "Se busca voluntario para el próximo reto. No hace falta experiencia.",
  "A falta de valor, buen sorbo.",
  "El que canta mal, canta dos veces.",
  "Hay yapa para el que cumple sin quejarse.",
  "Que levante la mano el que ya perdió la cuenta.",
  "Ronda nueva, vida nueva.",
  "El que se ríe del castigo ajeno, se prepara para el propio.",
  "Más vale reto cumplido que cien excusas.",
  "Al que le toca, le toca. Así es la suerte, caserito.",
  "No busquen culpables: fue la carta.",
  "Un brindis por el valiente que va a leer la próxima.",
  "El que no arriesga, no cuenta nada mañana.",
  "Paciencia, que a todos les llega su turno… y su castigo.",
  "Acomódense, que esto se pone bueno.",
  "Aviso parroquial: el que se levante al baño pierde su asiento.",
  "Hoy las cartas están con ganas de hacer hablar a alguien.",
  "Se permite reír, gritar y negar todo.",
  "Mesa que brinda unida, amanece unida.",
  "El que reparte la peor carta siempre dice «yo no fui».",
  "Calma, calma: nadie se salva, solo se demora.",
  "Si te tiembla la mano, que no sea la del vaso.",
  "Dato curioso: nadie ha ganado nunca este juego. Igual seguimos.",
  "El silencio también es una respuesta… y vale 1 sorbo.",
  "Suban el volumen y bajen la vergüenza.",
  "Lo prometido es deuda, y lo tomado, también.",
  "El que escoge, después no reclama.",
  "Cuenta la leyenda que alguien cumplió todos los retos. Nadie lo conoce.",
  "A mal reto, buena cara.",
  "Vayan sirviendo, que la próxima viene picante.",
  "El que avisa que no va a tomar, toma primero.",
  "No se aceptan devoluciones de cartas.",
  "Quien bien te quiere te hará tomar.",
  "Atentos: la mesa huele el miedo.",
  "Sin apuro, pero sin pausa: ¡siguiente!",
  "Si hoy no pasa nada raro, no fue previa.",
  "Siguiente, que la noche es corta y la mesa larga.",
  "Pasa el celular, cumpa, que no es tuyo nomás.",
  "¡Atatau! Eso estuvo fuerte. Siguiente.",
  "El que se hace el dormido también juega.",
  "Sorbo a sorbo se llega lejos.",
  "¿Ya ves? Te dije que esta carta era tuya.",
  "La mesa no olvida, solo perdona con un brindis.",
  "¡Ichi! Eso no se cuenta en casa."
];
FRASES.cumplio = [
  "¡Eso, carajo! Así se juega.",
  "¡Bien ahí, cumpa! La mesa te aplaude.",
  "¡Valiente! Esa no la cumple cualquiera.",
  "¡Achachay! Con todo nomás.",
  "¡Grande! Te ganaste el respeto de la mesa.",
  "¡Jallalla! Cumplido y con estilo."
];
FRASES.nocumplio = [
  "¡Uuuh! Flojito nos saliste.",
  "La mesa no perdona: a pagar se ha dicho.",
  "¡Puchica! Se arrugó el valiente.",
  "Ni modo, cumpa: el castigo es el castigo.",
  "¿Y así querías jugar? A tomar, nomás.",
  "Te arrugaste, pero con dignidad… más o menos."
];
FRASES.ganador = [
  "¡Tenemos campeón! Que alguien le sirva.",
  "¡Ganó y se pone jailón! Sírvanle con respeto.",
  "¡Rey/Reina de la previa! Elige quién brinda por ti.",
  "Victoria total. La mesa se inclina."
];

/* Cuando se termina una regla o un virus */
FRASES.reglaTerminada = [
  [
    "¡Libres! El hígado agradece y el vaso se despide. Salud, caserito.",
    "La regla murió joven, como el chuflay en fiesta de colla… ¡a brindar!",
    "Regla eliminada: ahora el sorbo vuelve a ser libre, como la yapa de la casera."
  ],
  [
    "Ya pueden volver a decir sus nombres; los apodos quedan para el chisme.",
    "Fin de los apodos: el que se llamaba «Pelado» sigue siendo pelado."
  ],
  [
    "Las manos vuelven a ser libres… menos para pagar la cuenta.",
    "Los codos se jubilaron: ya pueden señalar con el dedo y con la mirada."
  ],
  [
    "Las palabras vuelven a ser libres; los chismes también.",
    "Se acabó la dictadura de las palabras: hablen como quieran, menos mentir."
  ],
  [
    "Se acabó el romance obligatorio: los besos ahora son por amor… o por reto.",
    "Fin de la regla amorosa: los corazones descansan, las miradas siguen."
  ],
  [
    "Se terminó la pista: los pies descansan y el chisme sigue bailando."
  ],
  [
    "El celular vuelve a la mano: ya pueden stalkear a su ex en paz."
  ]
];

/* Títulos de la noche y niveles de la cuenta */
FRASES.titulosNoche = [
  {
    "id": "garganta",
    "nombre": "Garganta de Lata"
  },
  {
    "id": "piedra",
    "nombre": "Corazón de Piedra"
  },
  {
    "id": "padrino",
    "nombre": "El Padrino"
  },
  {
    "id": "valiente",
    "nombre": "Valiente"
  },
  {
    "id": "comodinero",
    "nombre": "Comodinero"
  },
  {
    "id": "reycacho",
    "nombre": "Rey del Cacho"
  }
];
FRASES.nivelesCuenta = [
  {
    "desde": 0,
    "nombre": "Chango de la previa"
  },
  {
    "desde": 150,
    "nombre": "Previero de barrio"
  },
  {
    "desde": 400,
    "nombre": "Caserito fiel"
  },
  {
    "desde": 800,
    "nombre": "Garganta curtida"
  },
  {
    "desde": 1500,
    "nombre": "Rey de la farra"
  },
  {
    "desde": 3000,
    "nombre": "Leyenda del Carnaval"
  },
  {
    "desde": 6000,
    "nombre": "Patrimonio de la previa"
  }
];
