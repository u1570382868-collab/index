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
    entradilla: 'Pinto con acrílico y con lo que hay en una cocina: harina, azúcar, sal gorda. A veces arena. A veces escayola.',
    parrafos: [
      'El relieve de estos cuadros no es un efecto de la foto. Es materia. Mezclo la pintura con harina y azúcar y la pongo por capas hasta que la espuma de una ola tiene borde. Otras veces lleva sal gorda o arena. En «Cielo abierto» usé escayola.',
      'Empecé así en marzo de 2022, con un lienzo de 50 × 40 cm: acrílico, harina y azúcar. Ese mismo año pinté dos trípticos de 60 × 90 cm con sal gorda, uno de ellos inspirado en el desierto. En 2024 llegaron las orillas vistas desde arriba, donde el relieve es la espuma.',
      'Los materiales van escritos en cada ficha, tal cual, como en una receta: acrílico, harina y sal; acrílico, harina y arena; acrílico y escayola.',
      'Nunca me canso de añadir capas. Por eso un cuadro con textura pide que lo mires de lado y de cerca. Cuando puedo, fotografío un detalle y el canto, que también pinto.',
      'Si te gusta uno que ya tiene casa, te pinto otro con tu lugar. Dime si lo quieres de mar, de campo o sin nada reconocible, solo horizonte.',
    ],
    portada: { slug: 'cdr-2024-01', n: 2 },
    cierre: { titulo: '¿Un cuadro con textura para tu pared?', texto: 'Dime el lugar, la medida aproximada y los colores de la habitación.', boton: 'Cuéntame tu lugar', mensaje: MENSAJES.lugar },
    pendiente: 'Cuenta con tus palabras qué hace cada material y por qué empezaste con harina. Es lo que más se busca: «cuadros con textura» tiene unas 1.600 búsquedas al mes en España.',
  },
  marinas: {
    entradilla: 'El mar es lo que más he pintado. Sobre todo el del norte.',
    parrafos: [
      'Berria y Arnía en Cantabria. Zarautz. Andrín en Asturias. Os Castelos y Santo André de Teixido en Galicia. Casi siempre es el mar de alguien: su playa favorita, o el sitio donde una pareja se prometió.',
      'Lo pinto de dos maneras. Desde la orilla, con horizonte, cielo y a veces una barca varada o un velero. O desde arriba, como en una foto aérea: azul oscuro, líneas de espuma y arena.',
      'En los dos casos trabajo lo mismo: la escala, el horizonte y la textura. La espuma suele ir en relieve.',
      'También hay mares que no son del norte. «Orilla viva» es una orilla africana, con barcas, mercado y ciudad al fondo. «Navegar es necesario, vivir no» es un velero de tres palos en mar abierto.',
      '¿Tienes una playa? Mándame una foto y dime qué es lo que no puede faltar.',
    ],
    portada: { slug: 'que-grande-tu-mar-que-pequena-mi-barca', n: 2 },
    cierre: { titulo: 'Encarga tu playa favorita', texto: 'Una foto del lugar y dos líneas sobre por qué importa. Con eso empiezo.', boton: 'Cuéntame tu playa', mensaje: MENSAJES.lugar },
  },
  paisajes: {
    entradilla: 'Y después de tanto mar, primeros cuadros de montañas. Lo escribí en diciembre de 2023.',
    parrafos: [
      'Era un tríptico de cordilleras en tonos tierra, un regalo de boda. Desde entonces he pintado a una familia entera esquiando en Formigal, con el perro; Covadonga, con la gruta y la basílica; unos corzos en Peñamellera Baja para un amante del campo; y un valle con título en italiano, «Verso l’alto».',
      'En un paisaje por encargo importa el detalle que solo reconoce quien lo pide. En el de Formigal son los padres, los siete hijos y el perro, todos en la misma bajada.',
      'Hay nieve, roca y mucho verde de Asturias. Y casi siempre alguien pequeño dentro: unos esquiadores, unos corzos, un caminante.',
      'Si tu lugar es un monte, un valle o una casa en el campo, cuéntamelo.',
    ],
    portada: { slug: 'familia-de-esquiadores-en-formigal', n: 2 },
    cierre: { titulo: '¿Qué montaña es la tuya?', texto: 'Dime el lugar y quién tiene que salir en el cuadro.', boton: 'Cuéntame tu lugar', mensaje: MENSAJES.lugar },
  },
  abstractos: {
    entradilla: 'No son abstractos del todo. Casi todos guardan un horizonte.',
    parrafos: [
      'Una línea donde el cielo cambia de color y la pintura se espesa. Así eran mis primeros encargos, en 2022: dípticos y trípticos de 60 × 60 y de 60 × 90 cm, inspirados en la calma del mar, en el atardecer o en los paisajes del desierto.',
      'Con el tiempo han ganado color. «Horizonte rojizo» nace de los paisajes africanos y lleva figuras pequeñas que avanzan entre polvo y horizonte. «Reflejos del atardecer» tiene rojos y dorados. «Cielo abierto» lleva escayola.',
      'En 2026 pinté tres piezas para una cafetería de Madrid: tonos tierra, formas primitivas y referencias al arte rupestre.',
      'Funcionan bien en conjunto. Un tríptico de 60 × 60 cm ocupa 190 cm de pared, casi lo que un sofá. En cada ficha lo ves dibujado a escala.',
      'Dime los colores de la habitación y el ancho de la pared, y te propongo formato.',
    ],
    portada: { slug: 'horizonte-rojizo', n: 2 },
    cierre: { titulo: '¿Qué colores tiene tu pared?', texto: 'Con el ancho de la pared y los tonos de la habitación te propongo medida y formato.', boton: 'Cuéntame tu pared', mensaje: MENSAJES.lugar },
  },
  'cuadros-grandes': {
    entradilla: 'Para una pared grande: mis cuadros de 120 cm de ancho en adelante, de más a menos.',
    parrafos: [
      'Los conjuntos más anchos ocupan 190 cm de pared. Son trípticos: tres lienzos de 60 × 60 cm, como «Playa Os Castelos, Galicia», o de 60 × 75 cm, como las tres piezas que pinté para una cafetería de Madrid.',
      'De una sola pieza, el más ancho es «Orilla viva»: 150 × 50 cm. «Navegar es necesario, vivir no» mide 130 × 75 cm y está colgado sobre un sofá. «Playa de Arnía, Cantabria», 130 × 73 cm.',
      'Un díptico también llena una pared. Dos lienzos de 60 × 60 cm ocupan 125 cm, contando el hueco. Dos de 80 × 80 cm, 165 cm.',
      'En cada ficha el cuadro sale dibujado a escala sobre un sofá de 200 cm, para que veas cuánto ocupa.',
      'La regla que uso: el cuadro, o el conjunto, queda bien cuando ocupa entre dos tercios y tres cuartos del ancho del sofá.',
      'La mayoría fueron encargos y casi todos tienen ya casa. Si te gusta uno, te pinto otro a la medida de tu pared.',
    ],
    portada: { slug: 'playa-os-castelos', n: 4 },
    cierre: { titulo: '¿Cuánto mide tu pared?', texto: 'Dime el ancho del sofá o mándame una foto de la pared. Te digo qué medida le va.', boton: 'Mándame tu pared', mensaje: MENSAJES.pared },
  },
  acuarelas: {
    entradilla: 'Llevo las acuarelas a todas partes.',
    parrafos: [
      'En el cuaderno de viajes hay calas del norte, la cúpula de Florencia pintada delante de la cúpula y la playa de Andrín hecha desde la arena. De ahí salen los encargos.',
      'Pinto en acuarela ciudades, iglesias y playas, en papel y, si quieres, enmarcadas. La Biblioteca y el Ayuntamiento de Lovaina fueron un regalo de boda. La playa de Covas, en Viveiro, también: formato A3 con paspartú marrón.',
      'Estudié Arquitectura, y se nota en las fachadas.',
      'También hago letras e iniciales para regalo de nacimiento, flores para papelería y láminas para enmarcar.',
    ],
    portada: { slug: 'playa-de-andrin', n: 3 },
    cierre: { titulo: 'Encarga la acuarela de tu ciudad', texto: 'Dime el lugar, para quién es y si la quieres enmarcada.', boton: 'Cuéntame tu lugar', mensaje: MENSAJES.acuarela },
  },
};
