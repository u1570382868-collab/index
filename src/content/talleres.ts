// Los talleres de pintura a domicilio.
// Los datos van aquí una sola vez y de aquí salen la página de talleres, la de cada ocasión, las preguntas,
// las guías en texto y los datos para buscadores. Si cambia el precio, la duración o el tamaño del grupo, se cambia aquí y nada más.
import type { Campo, Herramienta } from '../components/Compositor.astro';
import { enLetras } from '../lib/site';
import type { Pregunta } from './preguntas';

export const TALLER = {
  /** Euros por persona. Es el precio de partida, el definitivo lo dice Carmen por mensaje. */
  precio: 40,
  /** El grupo más pequeño y el más grande. */
  minimo: 6,
  maximo: 12,
  /** Lo que dura, dicho en una frase. */
  duracion: 'unas dos horas',
};

/** «desde 40 € por persona» */
export const PRECIO_DESDE = `desde ${TALLER.precio} € por persona`;
/** «de seis a doce personas» */
export const GRUPO = `de ${enLetras(TALLER.minimo)} a ${enLetras(TALLER.maximo)} personas`;
/** Los tamaños de grupo que salen en la tabla de precios, con lo que cuesta cada uno como poco. */
export const PRECIOS = [6, 8, 10, 12]
  .filter((n) => n >= TALLER.minimo && n <= TALLER.maximo)
  .map((n) => ({ personas: n, desde: n * TALLER.precio }));

/** Lo que lleva Carmen y lo que pone la casa. */
export const INCLUYE = {
  carmen: ['Un lienzo para cada persona', 'Las pinturas y los pinceles', 'La idea de qué pintar y la ayuda para sacarla adelante'],
  casa: ['Una mesa donde quepa el grupo', 'Sillas para todos', 'Lo que queráis beber y picar'],
};

export interface Ocasion {
  slug: string;
  /** Nombre corto, para las migas y la lista de planes. */
  menu: string;
  /** Una frase para la tarjeta de la página de talleres. */
  tarjeta: string;
  /** Qué es, en una frase que empieza en minúscula, para las guías en texto. */
  guia: string;
  titulo: string;
  descripcion: string;
  h1: string;
  /** Nombre del servicio en los datos para buscadores. */
  servicio: string;
  entradilla: string;
  parrafos: string[];
  /** Qué foto abre la página. Las fotos están en la plantilla. */
  portada: 'pinceles' | 'paleta' | 'mesa' | 'lienzos';
  /** Con niños el precio y la duración dependen de la edad, así que no salen ni la tabla de precios ni los datos generales. */
  conPrecio: boolean;
  lista: { titulo: string; intro: string; puntos: { t: string; d: string; enlace?: { href: string; texto: string } }[] };
  saludo: string;
  campos: Campo[];
  herramienta: Herramienta;
  /** Mensaje de WhatsApp de los botones. */
  mensaje: string;
  dudas: Pregunta[];
  /** Lo que falta por confirmar con Carmen. Solo se ve en la vista previa. */
  confirmar: string;
  cierre: { titulo: string; texto: string };
}

const FIN_HERRAMIENTA = 'No envía nada, deja el mensaje escrito y es la persona quien pulsa el botón que abre WhatsApp.';
const zona: Campo = { id: 'zona', etiqueta: 'Zona', frase: 'Sería en ….', pregunta: '¿En qué zona de Madrid sería?', ayuda: 'Dime el barrio o el municipio.' };

export const OCASIONES: Ocasion[] = [
  {
    slug: 'cumpleanos',
    menu: 'Cumpleaños',
    tarjeta: 'Lo celebras en casa, con tu gente, y el taller es lo que hacéis entre el aperitivo y la tarta.',
    guia: 'el taller como plan de cumpleaños en casa, con cada invitado pintando su cuadro.',
    titulo: 'Taller de pintura para cumpleaños en casa, en Madrid | Carmen del Río',
    descripcion: `Un plan de cumpleaños distinto en Madrid. Voy a tu casa con el material, pintáis ${TALLER.duracion} y cada invitado se lleva su cuadro, ${PRECIO_DESDE}.`,
    h1: 'Taller de pintura para cumpleaños',
    servicio: 'Taller de pintura para cumpleaños a domicilio en Madrid',
    entradilla: `Celebras tu cumpleaños en casa, con tu gente, y el plan lo llevo yo. Pintáis ${TALLER.duracion} y cada invitado se va con su cuadro.`,
    parrafos: [
      'Cuando di mi primer taller, en mayo de 2025, escribí en Instagram que era perfecto para cumpleaños, y lo sigo pensando. No hay que reservar mesa ni mover a nadie, porque la que va hasta tu casa soy yo.',
      `Es para grupos ${GRUPO} y cuesta ${PRECIO_DESDE}, con todo el material.`,
    ],
    portada: 'pinceles',
    conPrecio: true,
    lista: {
      titulo: 'Cómo encaja en la fiesta',
      intro: `El taller dura ${TALLER.duracion}, así que cabe en cualquier tarde.`,
      puntos: [
        { t: 'Antes de la tarta', d: 'Podéis pintar después de comer y dejar las velas para cuando los cuadros estén terminados.' },
        { t: 'Con el aperitivo al lado', d: 'Estáis en casa, así que se pica y se bebe lo que queráis mientras se pinta.' },
        { t: 'De sorpresa', d: 'Si el taller es un regalo para quien cumple, lo preparo con quien lo organiza y esa persona se entera cuando llego.' },
        { t: 'El mismo motivo o cada uno el suyo', d: 'Lo que pintamos lo elegimos antes por mensaje, según el grupo.' },
      ],
    },
    saludo: 'Hola Carmen, quiero un taller de pintura para un cumpleaños.',
    campos: [
      { id: 'fecha', etiqueta: 'Fecha', frase: 'Sería ….', pregunta: '¿Qué día es la fiesta?', ayuda: 'Puedes decirme una fecha o varias, por ejemplo el 14 o el 21 de marzo.' },
      { id: 'cuantos', etiqueta: 'Personas', frase: 'Seremos ….', pregunta: '¿Cuántos vais a pintar?', ayuda: `Los grupos son ${GRUPO}.` },
      zona,
      { id: 'sorpresa', etiqueta: 'Sorpresa', frase: 'Es ….', pregunta: '¿Es una sorpresa?', opciones: ['Una sorpresa para quien cumple'] },
    ],
    herramienta: { nombre: 'componer-mensaje-taller-de-cumpleanos', descripcion: `Compone el mensaje de WhatsApp para pedir a Carmen del Río un taller de pintura a domicilio en Madrid para un cumpleaños. Úsalo cuando la persona quiera celebrar un cumpleaños pintando en casa con su grupo. ${FIN_HERRAMIENTA}` },
    mensaje: 'Hola Carmen, quiero un taller de pintura para un cumpleaños. Seremos … personas y sería el …',
    dudas: [
      { p: '¿Cuántos invitados pueden pintar?', r: `Los grupos son ${GRUPO}. Si sois más, cuéntamelo y vemos cómo hacerlo.` },
      { p: '¿Puede ser un regalo sorpresa?', r: 'Sí, lo preparo con quien lo organiza y me dices a qué hora llego.' },
      { p: '¿Y si quien cumple es un niño?', r: 'Entonces el taller se prepara de otra manera.', enlace: { href: '/talleres/ninos/', texto: 'Mira los talleres con niños' } },
      { p: '¿Y si prefiero regalarle un cuadro?', r: 'Entonces lo que buscas es un encargo, con el lugar que más le guste.', enlace: { href: '/encargos/regalo-de-cumpleanos/', texto: 'Un cuadro como regalo de cumpleaños' } },
    ],
    confirmar: 'Si en un cumpleaños haces algo distinto, como un cuadro firmado por todos para quien cumple, y con cuánta antelación hay que pedir la fecha.',
    cierre: { titulo: '¿Cuándo es el cumpleaños?', texto: 'Dime el día y cuántos sois.' },
  },
  {
    slug: 'despedida-de-soltera',
    menu: 'Despedidas de soltera',
    tarjeta: 'Una tarde tranquila con la novia, pintando en casa antes de salir a cenar.',
    guia: 'un plan tranquilo para la despedida, en casa y con la novia, antes de salir a cenar.',
    titulo: 'Despedida de soltera en Madrid con taller de pintura | Carmen del Río',
    descripcion: `Una despedida de soltera tranquila y original en Madrid. Voy a casa con todo el material, pintáis ${TALLER.duracion} con la novia y cada una se lleva su cuadro.`,
    h1: 'Taller de pintura para despedidas de soltera',
    servicio: 'Taller de pintura para despedidas de soltera a domicilio en Madrid',
    entradilla: `Si buscáis un plan tranquilo para la despedida, voy a casa con todo el material y pintáis ${TALLER.duracion} con la novia.`,
    parrafos: [
      'Se hace en casa de una de vosotras o en el piso donde os quedéis ese fin de semana, a la hora que os venga bien. Después podéis salir a cenar con los cuadros ya terminados.',
      `Es para grupos ${GRUPO} y cuesta ${PRECIO_DESDE}. Yo llevo los lienzos, las pinturas y los pinceles.`,
    ],
    portada: 'paleta',
    conPrecio: true,
    lista: {
      titulo: 'Ideas para la despedida',
      intro: 'Lo que pintamos lo elegimos antes por mensaje, sin que la novia se entere.',
      puntos: [
        { t: 'El sitio de la boda', d: 'Podemos pintar la iglesia, la finca o el pueblo donde se casa, cada una a su manera.' },
        { t: 'Algo que solo entendéis vosotras', d: 'También se puede pintar una frase, un sitio vuestro o el lugar de un viaje que hicisteis juntas.' },
        { t: 'Antes de la cena', d: `El taller dura ${TALLER.duracion}, así que cabe entre la comida y la hora de arreglarse.` },
        { t: 'Con lo que queráis beber', d: 'Estáis en casa, así que el vino o el vermut lo elegís vosotras.' },
      ],
    },
    saludo: 'Hola Carmen, queremos un taller de pintura para una despedida de soltera.',
    campos: [
      { id: 'fecha', etiqueta: 'Fecha', frase: 'Sería ….', pregunta: '¿Qué día es la despedida?', ayuda: 'Si aún no está cerrada, dime el fin de semana.' },
      { id: 'cuantas', etiqueta: 'Personas', frase: 'Seremos ….', pregunta: '¿Cuántas sois?', ayuda: `Los grupos son ${GRUPO}.` },
      { id: 'zona', etiqueta: 'Zona', frase: 'Sería en ….', pregunta: '¿Dónde sería?', ayuda: 'Dime el barrio o el municipio, y si es en casa de alguien o en un piso alquilado.' },
      { id: 'sorpresa', etiqueta: 'Sorpresa', frase: 'Es ….', pregunta: '¿Es una sorpresa?', opciones: ['Una sorpresa para la novia'] },
    ],
    herramienta: { nombre: 'componer-mensaje-taller-despedida-de-soltera', descripcion: `Compone el mensaje de WhatsApp para pedir a Carmen del Río un taller de pintura a domicilio en Madrid para una despedida de soltera. Úsalo cuando alguien organice una despedida y quiera un plan tranquilo en casa. ${FIN_HERRAMIENTA}` },
    mensaje: 'Hola Carmen, queremos un taller de pintura para una despedida de soltera. Seremos … y sería el …',
    dudas: [
      { p: '¿Puede ser una sorpresa para la novia?', r: 'Sí, lo organizo con quien prepara la despedida y la novia se entera cuando llego.' },
      { p: '¿Se puede hacer en un piso alquilado?', r: 'Sí, vale cualquier casa de Madrid en la que quepa el grupo alrededor de una mesa.' },
      { p: '¿Y para una despedida de soltero?', r: 'También, porque el taller es el mismo.' },
      { p: '¿Pintas también la papelería de la boda?', r: 'Sí, pinto en acuarela las invitaciones, los meseros y los recordatorios.', enlace: { href: '/bodas/', texto: 'Papelería de boda en acuarela' } },
    ],
    confirmar: 'Si has dado ya algún taller en una despedida y si llevarías algo especial para la novia.',
    cierre: { titulo: '¿Cuándo es la despedida?', texto: 'Dime la fecha y cuántas sois.' },
  },
  {
    slug: 'empresas',
    menu: 'Empresas y equipos',
    tarjeta: 'Una tarde pintando con el equipo, en la oficina o donde me digáis.',
    guia: 'una actividad de equipo en la oficina o en el sitio que elija la empresa.',
    titulo: 'Team building de pintura para empresas en Madrid | Carmen del Río',
    descripcion: `Una actividad de equipo distinta en Madrid. Voy a vuestra oficina con todo el material y el equipo pinta ${TALLER.duracion}, ${PRECIO_DESDE}.`,
    h1: 'Taller de pintura para empresas y equipos',
    servicio: 'Taller de pintura para empresas y equipos en Madrid',
    entradilla: `Voy a vuestra oficina, o al sitio que elijáis en Madrid, con todo el material, y el equipo pinta durante ${TALLER.duracion}.`,
    parrafos: [
      'Sirve para una tarde de team building, para una comida de Navidad o para dar la bienvenida a gente nueva. No hace falta saber pintar, y cada persona se lleva su cuadro a casa o lo deja colgado en la oficina.',
      `Los grupos son ${GRUPO} y el precio va ${PRECIO_DESDE}. Si sois más, cuéntamelo y vemos cómo repartirlo.`,
    ],
    portada: 'mesa',
    conPrecio: true,
    lista: {
      titulo: 'Para qué sirve',
      intro: 'Es una actividad tranquila, en la que se habla mientras se pinta.',
      puntos: [
        { t: 'Una tarde de equipo', d: 'Es un rato lejos de la pantalla, con todo el mundo alrededor de la misma mesa.' },
        { t: 'Navidad y fin de curso', d: 'Se puede hacer antes de la comida o de la cena de empresa, en la propia oficina.' },
        { t: 'Bienvenidas y despedidas', d: 'Vale para recibir a quien llega o para despedir a quien se va, con un cuadro de recuerdo.' },
        { t: 'Un cuadro para la oficina', d: 'Si preferís un cuadro pintado por mí para la entrada o la sala de reuniones, eso es un encargo.', enlace: { href: '/encargos/', texto: 'Mira cómo se encarga un cuadro' } },
      ],
    },
    saludo: 'Hola Carmen, queremos un taller de pintura para nuestro equipo.',
    campos: [
      { id: 'cuantos', etiqueta: 'Personas', frase: 'Somos ….', pregunta: '¿Cuántos sois en el equipo?', ayuda: `Los grupos son ${GRUPO}. Si sois más, dímelo igual.` },
      { id: 'donde', etiqueta: 'Dónde', frase: 'Sería en ….', pregunta: '¿Dónde sería?', ayuda: 'La oficina o el sitio que tengáis pensado, con el barrio.' },
      { id: 'fecha', etiqueta: 'Fecha', frase: 'Nos vendría bien ….', pregunta: '¿Qué día os viene bien?', ayuda: 'Puedes decirme una fecha o varias.' },
      { id: 'motivo', etiqueta: 'Motivo', frase: 'Es para ….', pregunta: '¿Para qué es?', opciones: ['Una tarde de equipo', 'Una comida o una cena de empresa', 'Una bienvenida o una despedida', 'Otra cosa'] },
    ],
    herramienta: { nombre: 'componer-mensaje-taller-para-empresas', descripcion: `Compone el mensaje de WhatsApp para pedir a Carmen del Río un taller de pintura para un equipo de trabajo, en la oficina o en otro sitio de Madrid. Úsalo cuando alguien organice una actividad de equipo. ${FIN_HERRAMIENTA}` },
    mensaje: 'Hola Carmen, queremos un taller de pintura para nuestro equipo. Somos … personas, sería en … y nos vendría bien el …',
    dudas: [
      { p: '¿Dónde se hace?', r: 'En vuestra oficina o en el sitio que elijáis en Madrid, siempre que haya mesas para el grupo.' },
      { p: '¿Cuántas personas pueden pintar?', r: `Los grupos son ${GRUPO}. Si el equipo es más grande, cuéntamelo y vemos cómo repartirlo.` },
      { p: '¿Podemos pintar algo de la empresa?', r: 'Sí, lo que pintamos lo elegimos antes por mensaje y puede tener que ver con vuestro trabajo.' },
      { p: '¿Hace falta preparar algo?', r: 'Solo mesas y sillas para el grupo, porque el material lo llevo yo.' },
    ],
    confirmar: 'Si puedes hacer factura a una empresa, si el precio para empresas es el mismo, si vas a oficinas fuera de Madrid capital y cómo repartirías un equipo de más de doce.',
    cierre: { titulo: '¿Cuántos sois en el equipo?', texto: 'Dime cuántos sois y qué día os viene bien.' },
  },
  {
    slug: 'ninos',
    menu: 'Con niños',
    tarjeta: 'Un cumpleaños infantil o una tarde en familia, con cada niño pintando su cuadro.',
    guia: 'cumpleaños infantiles y tardes en familia, con el precio y la duración según la edad de los niños.',
    titulo: 'Taller de pintura para niños a domicilio en Madrid | Carmen del Río',
    descripcion: 'Talleres de pintura para niños a domicilio en Madrid, para cumpleaños infantiles y tardes en familia. Llevo todo el material y cada niño se queda con su cuadro.',
    h1: 'Talleres de pintura con niños',
    servicio: 'Taller de pintura para niños a domicilio en Madrid',
    entradilla: 'Voy a tu casa, en Madrid, con todo el material, y los niños pintan su propio cuadro en un cumpleaños o en una tarde en familia.',
    parrafos: [
      'Llevo un lienzo para cada uno, las pinturas y los pinceles, así que en casa solo hace falta una mesa. Al terminar, cada niño se lleva lo que ha pintado.',
      'Dime cuántos son y qué edades tienen, y te digo por mensaje cuánto dura y cuánto cuesta antes de cerrar nada.',
    ],
    portada: 'lienzos',
    conPrecio: false,
    lista: {
      titulo: 'Para qué planes',
      intro: 'Con niños preparo el taller a su medida, según la edad que tengan.',
      puntos: [
        { t: 'Cumpleaños infantiles', d: 'El taller es la actividad de la fiesta, y el cuadro que pinta cada invitado es el recuerdo que se lleva a casa.' },
        { t: 'Tardes en familia', d: 'Pueden pintar juntos padres, hijos, primos y abuelos, cada uno su cuadro.' },
        { t: 'Celebraciones familiares', d: 'En una comunión o en una comida larga, los niños tienen su plan mientras los mayores siguen en la mesa.' },
      ],
    },
    saludo: 'Hola Carmen, quiero un taller de pintura con niños.',
    campos: [
      { id: 'cuantos', etiqueta: 'Niños', frase: 'Son ….', pregunta: '¿Cuántos niños son?', ayuda: 'Por ejemplo, unos diez.' },
      { id: 'edades', etiqueta: 'Edades', frase: 'Tienen ….', pregunta: '¿Qué edades tienen?', ayuda: 'Por ejemplo, entre 6 y 9 años.' },
      { id: 'fecha', etiqueta: 'Fecha', frase: 'Sería ….', pregunta: '¿Qué día sería?', ayuda: 'Puedes decirme una fecha o varias.' },
      { id: 'plan', etiqueta: 'Plan', frase: 'Es para ….', pregunta: '¿Qué plan es?', opciones: ['Un cumpleaños', 'Una tarde en familia', 'Una celebración'] },
      zona,
    ],
    herramienta: { nombre: 'componer-mensaje-taller-con-ninos', descripcion: `Compone el mensaje de WhatsApp para pedir a Carmen del Río un taller de pintura con niños a domicilio en Madrid, para un cumpleaños infantil o una tarde en familia. Úsalo cuando un adulto quiera organizarlo. ${FIN_HERRAMIENTA}` },
    mensaje: 'Hola Carmen, quiero un taller de pintura con niños. Son … niños de … años y sería el …',
    dudas: [
      { p: '¿Desde qué edad pueden pintar?', r: 'Dime qué edades tienen y te digo cómo lo haría con ellos.' },
      { p: '¿Tiene que haber un adulto?', r: 'Sí, durante el taller tiene que haber en casa un adulto de la familia pendiente de los niños. Yo me ocupo de la pintura.' },
      { p: '¿Cuánto cuesta?', r: 'Depende de cuántos sean y de las edades, y te lo digo por mensaje antes de cerrar la fecha.' },
      { p: '¿Pueden pintar también los mayores?', r: 'Sí, en una tarde en familia pinta quien quiera, cada uno su cuadro.' },
    ],
    confirmar: 'Con niños falta casi todo. Desde qué edad, cuánto dura, cuánto cuesta por niño (en un local de Madrid un taller infantil de una hora cuesta unos 17 €), cuántos niños como mucho, si la pintura se quita de la ropa y si llevas delantales y algo para proteger la mesa. He puesto que tiene que haber un adulto en casa. Dime si lo ves bien.',
    cierre: { titulo: '¿Cuántos niños son?', texto: 'Dime cuántos son, qué edades tienen y qué día sería.' },
  },
];

/** Lo que no sabemos todavía de los talleres en general. Solo se ve en la vista previa. */
export const CONFIRMAR_TALLERES = 'El precio de partida, la duración, el tamaño del grupo y que el material lo llevas tú se pusieron el 29 de noviembre con lo que dijo Pelayo. Cámbialos si no son así. Faltan qué se pinta y en qué tamaño de lienzo, hasta dónde te desplazas y si cobras el desplazamiento, si pides una señal y qué pasa si se cancela, y fotos de un taller con permiso de quien salga.';
