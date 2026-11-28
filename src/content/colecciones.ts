// Texto de cada colección. Primera persona, hechos antes que adjetivos.
// Todo lo que se afirma sale de los pies de foto de Carmen o se ve en las fotos.
import { MENSAJES } from '../lib/site';

export interface TextoColeccion {
  entradilla: string;
  parrafos: string[];
  portada: { slug: string; n: number };
  cierre: { titulo: string; texto: string; boton: string; mensaje: string };
  pendiente?: string;
}

export const TEXTOS: Record<string, TextoColeccion> = {
  'cuadros-con-textura': {
    entradilla: 'Pinto con acrílico y con cosas que hay en cualquier cocina, como harina, azúcar y sal gorda, y a veces también con arena o escayola.',
    parrafos: [
      'En estos cuadros la pintura abulta de verdad, y por eso el relieve se nota hasta en las fotos. La mezclo con harina y azúcar y la voy poniendo por capas, otras veces lleva sal gorda o arena, y en “Cielo abierto” usé escayola.',
      'Empecé así en marzo de 2022, con un lienzo de 50 × 40 cm hecho con acrílico, harina y azúcar. Ese mismo año pinté dos trípticos de 60 × 90 cm con sal gorda, uno de ellos inspirado en el desierto, y en 2024 llegaron las orillas vistas desde arriba, en las que el relieve es la espuma.',
      'En la ficha de cada cuadro están apuntados sus materiales, que según el caso son acrílico con harina y sal, acrílico con harina y arena o acrílico con escayola.',
      'Nunca me canso de añadir capas, y por eso un cuadro con textura se aprecia mejor de cerca y de lado. Siempre que puedo le hago una foto a un detalle y otra al canto, que también va pintado.',
      'Si te gusta uno que ya tiene dueño, te pinto otro con tu lugar. Dime si lo quieres de mar, de campo o más abstracto, solo con un horizonte.',
    ],
    portada: { slug: 'cdr-2024-01', n: 2 },
    cierre: { titulo: '¿Un cuadro con textura para tu pared?', texto: 'Dime el lugar, la medida aproximada y los colores de la habitación.', boton: 'Cuéntame tu lugar', mensaje: MENSAJES.lugar },
    pendiente: 'Cuenta con tus palabras qué hace cada material y por qué empezaste con harina. Es lo que más se busca, porque “cuadros con textura” tiene unas 1.600 búsquedas al mes en España.',
  },
  marinas: {
    entradilla: 'El mar es lo que más he pintado, sobre todo el del norte.',
    parrafos: [
      'He pintado Berria y Arnía en Cantabria, Zarautz, Andrín en Asturias, y Os Castelos y Santo André de Teixido en Galicia. Casi siempre es el mar de alguien, porque es su playa favorita o el sitio donde una pareja se prometió.',
      'Lo pinto de dos maneras. Unas veces desde la orilla, con el horizonte, el cielo y a veces una barca varada o un velero, y otras desde arriba, como en una foto aérea, con el azul oscuro del agua, las líneas de espuma y la arena.',
      'En los dos casos trabajo sobre todo la escala, el horizonte y la textura, y la espuma suele ir en relieve.',
      'También hay mares que no son del norte. “Orilla viva” es una orilla africana, con barcas, mercado y ciudad al fondo. “Navegar es necesario, vivir no” es un velero de tres palos en mar abierto.',
      '¿Tienes una playa favorita? Mándame una foto y dime qué es lo que no puede faltar.',
    ],
    portada: { slug: 'que-grande-tu-mar-que-pequena-mi-barca', n: 2 },
    cierre: { titulo: 'Encarga tu playa favorita', texto: 'Mándame una foto del lugar y cuéntame en dos líneas por qué te importa, que con eso ya puedo empezar.', boton: 'Cuéntame tu playa', mensaje: MENSAJES.lugar },
  },
  paisajes: {
    entradilla: 'En diciembre de 2023 escribí en Instagram “Y después de tanto mar, primeros cuadros de montañas”.',
    parrafos: [
      'Era un tríptico de cordilleras en tonos tierra para un regalo de boda. Desde entonces he pintado a una familia entera esquiando en Formigal con su perro, Covadonga con la gruta y la basílica, unos corzos en Peñamellera Baja para un amante del campo y un valle que lleva el título en italiano, “Verso l’alto”.',
      'En un paisaje por encargo importa el detalle que solo reconoce quien lo pide. En el de Formigal son los padres, los siete hijos y el perro, todos en la misma bajada.',
      'Hay nieve, roca y mucho verde de Asturias, y casi siempre hay alguien pequeño dentro del paisaje, como unos esquiadores, unos corzos o un caminante.',
      'Si tu lugar es un monte, un valle o una casa en el campo, cuéntamelo.',
    ],
    portada: { slug: 'familia-de-esquiadores-en-formigal', n: 2 },
    cierre: { titulo: '¿Qué montaña es la tuya?', texto: 'Dime el lugar y quién tiene que salir en el cuadro.', boton: 'Cuéntame tu lugar', mensaje: MENSAJES.lugar },
  },
  abstractos: {
    entradilla: 'No son abstractos del todo, porque casi todos guardan un horizonte.',
    parrafos: [
      'Ese horizonte es una línea en la que el cielo cambia de color y la pintura se vuelve más espesa. Así eran mis primeros encargos, en 2022, que fueron dípticos y trípticos de 60 × 60 y de 60 × 90 cm inspirados en la calma del mar, en el atardecer o en los paisajes del desierto.',
      'Con el tiempo han ido ganando color. “Horizonte rojizo” está inspirado en los paisajes africanos y lleva unas figuras pequeñas que avanzan entre el polvo, “Reflejos del atardecer” tiene rojos y dorados, y “Cielo abierto” lleva escayola.',
      'En 2026 pinté tres piezas para una cafetería de Madrid, con tonos tierra, formas primitivas y referencias al arte rupestre.',
      'Quedan muy bien en conjuntos de dos o tres lienzos. Un tríptico de 60 × 60 cm ocupa 190 cm de pared, casi lo mismo que un sofá, y en cada ficha lo puedes ver dibujado a escala.',
      'Dime los colores de la habitación y el ancho de la pared, y te propongo formato.',
    ],
    portada: { slug: 'horizonte-rojizo', n: 2 },
    cierre: { titulo: '¿Qué colores tiene tu pared?', texto: 'Con el ancho de la pared y los tonos de la habitación te propongo medida y formato.', boton: 'Cuéntame tu pared', mensaje: MENSAJES.lugar },
  },
  'cuadros-grandes': {
    entradilla: 'Aquí están mis cuadros para una pared grande, los que miden 120 cm de ancho en adelante, ordenados de más a menos.',
    parrafos: [
      'Los más anchos son trípticos que ocupan 190 cm de pared. Tienen tres lienzos de 60 × 60 cm, como “Playa Os Castelos, Galicia”, o de 60 × 75 cm, como las tres piezas que pinté para una cafetería de Madrid.',
      'De una sola pieza, el más ancho es “Orilla viva”, que mide 150 × 50 cm. “Navegar es necesario, vivir no” mide 130 × 75 cm y está colgado sobre un sofá, y “Playa de Arnía, Cantabria” mide 130 × 73 cm.',
      'Un díptico también llena una pared, porque dos lienzos de 60 × 60 cm ocupan 125 cm contando el hueco, y dos de 80 × 80 cm ocupan 165 cm.',
      'En cada ficha el cuadro sale dibujado a escala sobre un sofá de 200 cm, para que veas cuánto ocupa.',
      'Lo habitual es que el cuadro, o el conjunto, ocupe entre dos tercios y tres cuartos del ancho del sofá.',
      'La mayoría fueron encargos y casi todos tienen ya casa. Si te gusta uno, te pinto otro a la medida de tu pared.',
    ],
    portada: { slug: 'playa-os-castelos', n: 4 },
    cierre: { titulo: '¿Cuánto mide tu pared?', texto: 'Dime el ancho del sofá o mándame una foto de la pared, y te digo qué medida le va.', boton: 'Mándame tu pared', mensaje: MENSAJES.pared },
  },
  'dipticos-y-tripticos': {
    entradilla: 'Aquí están mis cuadros de dos y de tres lienzos. Así fueron mis primeros encargos, en 2022, y los sigo pintando.',
    parrafos: [
      'Un díptico son dos lienzos y un tríptico son tres, y se cuelgan en fila con un hueco entre uno y otro. La imagen pasa de un lienzo al siguiente, así que se miran como un solo cuadro. En “Covadonga” la gruta queda en el lienzo de la izquierda y la basílica en el de la derecha, y en “Primeros cuadros de montañas” la cordillera sigue de un lienzo a otro.',
      'He pintado trípticos con lienzos de 60 × 60, de 60 × 75 y de 60 × 90 cm. Como cada lienzo mide 60 cm de ancho, los tres juntos ocupan 190 cm de pared contando los huecos, casi lo mismo que un sofá de tres plazas.',
      'En los dípticos hay más variedad. El más pequeño son dos lienzos de 30 × 30 cm, que ocupan 65 cm, y el más grande son dos de 80 × 80 cm, que ocupan 165 cm. Los que más he pintado son de 60 × 60 cm, que ocupan 125 cm.',
      'Me gusta mucho pintar los bordes de los lienzos, así que el cuadro sigue por el canto y se puede colgar sin marco.',
      'Varios de ellos fueron regalos. El díptico del santuario de Santo André de Teixido lo encargaron los hermanos de unos novios que se habían prometido allí, “Covadonga” fue un regalo de cumpleaños y el tríptico de las montañas fue un regalo de boda.',
      'Casi todas las fichas llevan el conjunto dibujado a escala sobre un sofá de 200 cm, con sus huecos, para que veas lo que ocupa.',
    ],
    portada: { slug: 'tres-piezas-para-un-cafe-de-madrid', n: 1 },
    cierre: { titulo: '¿Dos lienzos o tres?', texto: 'Dime el ancho de la pared o del sofá y el lugar que quieres, y te propongo cuántos lienzos y de qué medida.', boton: 'Mándame tu pared', mensaje: MENSAJES.pared },
    pendiente: 'Dime si el hueco de 5 cm entre lienzos es el que dejas tú, porque con él están hechas todas las cuentas. También faltan las medidas de “Primeros cuadros de montañas” y del díptico de Santo André de Teixido.',
  },
  acuarelas: {
    entradilla: 'Muchas de mis acuarelas las pinto del natural, en el cuaderno de viajes.',
    parrafos: [
      'En el cuaderno hay calas del norte, la cúpula de Florencia pintada delante de la cúpula y la playa de Andrín hecha desde la arena, y de ahí salen los encargos.',
      'Pinto en acuarela ciudades, iglesias y playas, sobre papel y, si quieres, enmarcadas. La Biblioteca y el Ayuntamiento de Lovaina fueron un regalo de boda, igual que la playa de Covas, en Viveiro, que pinté en formato A3 y entregué con un paspartú marrón.',
      'Estudié Arquitectura, y se nota en las fachadas.',
      'También hago letras e iniciales para regalo de nacimiento, flores para papelería y láminas para enmarcar.',
    ],
    portada: { slug: 'playa-de-andrin', n: 3 },
    cierre: { titulo: 'Encarga la acuarela de tu ciudad', texto: 'Dime el lugar, para quién es y si la quieres enmarcada.', boton: 'Cuéntame tu lugar', mensaje: MENSAJES.acuarela },
  },
};
