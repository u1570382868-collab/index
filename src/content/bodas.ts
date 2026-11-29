// Las tres piezas de papelería de boda, cada una con su página. Todo lo que dicen sale de las fichas y de lo que Carmen ha contado.
import type { Pregunta } from './preguntas';

export interface Pieza {
  slug: string;
  /** Nombre corto, para las migas. */
  menu: string;
  h1: string;
  titulo: string;
  descripcion: string;
  entradilla: string;
  parrafos: string[];
  portada: { obra: string; n: number };
  /** Fichas que sirven de ejemplo. Cada una enlaza de vuelta con esta página. */
  ejemplos: string[];
  lista: { titulo: string; intro?: string; puntos: { t: string; d: string }[] };
  necesito: string[];
  dudas: Pregunta[];
  /** Nombre del servicio en los datos estructurados. */
  servicio: string;
  /** El mensaje de WhatsApp, ya empezado. */
  mensaje: string;
  cierre: { titulo: string; texto: string };
  /** Si el botón principal lleva al formulario de “Cuéntame vuestra boda”. */
  compositor: boolean;
  /** Lo que falta por confirmar con Carmen. Solo se ve en la vista previa. */
  confirmar: string;
}

const plazo: Pregunta = { p: '¿Con cuánto tiempo hay que pedirlo?', r: 'Cuanto antes mejor, así que decidme la fecha y os digo si llego a tiempo.' };

export const PIEZAS: Pieza[] = [
  {
    slug: 'invitaciones', menu: 'Invitaciones',
    h1: 'Invitaciones de boda en acuarela',
    titulo: 'Invitaciones de boda originales en acuarela | Carmen del Río',
    descripcion: 'Invitaciones de boda originales y personalizadas, con la acuarela de vuestra iglesia y del lugar de la celebración. Mira ejemplos reales y cómo encargarlas.',
    entradilla: 'Hago invitaciones de boda personalizadas con la acuarela de vuestra iglesia y, si queréis, con la del lugar de la celebración.',
    parrafos: [
      'Para una boda en Madrid pinté la parroquia de Santa Bárbara y la escalera del Real Casino. Para otra, en El Puerto de Santa María, pinté la Iglesia Prioral.',
      'La de la Prioral era un tríptico que, al cerrarse, formaba la fachada con sus dos hojas, e iba en un sobre verde con los nombres impresos.',
    ],
    portada: { obra: 'invitacion-iglesia-prioral', n: 1 },
    ejemplos: ['invitacion-iglesia-prioral', 'invitacion-santa-barbara-real-casino', 'flores-en-acuarela'],
    lista: {
      titulo: 'Tres maneras de hacerla',
      puntos: [
        { t: 'La fachada que se cierra', d: 'La invitación es un tríptico y, cuando se cierra, las dos hojas forman la fachada de la iglesia.' },
        { t: 'La iglesia y la celebración', d: 'Lleva dos acuarelas, la de la iglesia y la del lugar de la celebración.' },
        { t: 'Con flores', d: 'También pinto flores en acuarela para la invitación, el programa y el menú.' },
      ],
    },
    necesito: ['La fecha de la boda', 'La iglesia y el lugar de la celebración', 'Fotos de los dos sitios'],
    dudas: [
      { p: '¿Puedes pintar cualquier iglesia?', r: 'Sí, la pinto a partir de fotos, así que mandadme las que tengáis de la fachada.' },
      { p: '¿Se puede pintar también el lugar de la celebración?', r: 'Sí, para una invitación pinté la iglesia y además la escalera del Real Casino de Madrid.' },
      plazo,
    ],
    servicio: 'Invitaciones de boda en acuarela',
    mensaje: 'Hola Carmen, nos casamos el … en … y nos interesan las invitaciones en acuarela.',
    cierre: { titulo: '¿Os casáis?', texto: 'Decidme la fecha y la iglesia.' },
    compositor: true,
    confirmar: 'Esta página sale de tus fichas. Dime si falta algo de lo que ofreces, como los tamaños, el papel, los sobres o si te encargas de imprimir.',
  },
  {
    slug: 'meseros-y-seating-plan', menu: 'Meseros y seating plan',
    h1: 'Meseros de boda y seating plan en acuarela',
    titulo: 'Meseros de boda y seating plan en acuarela | Carmen del Río',
    descripcion: 'Meseros de boda originales pintados en acuarela, en los que cada mesa lleva un lugar. Con ideas reales para nombrar las mesas y llevarlas al seating plan.',
    entradilla: 'Los meseros son las tarjetas que dan nombre a cada mesa del banquete. En los míos cada mesa lleva el nombre de un lugar, y yo pinto ese lugar en acuarela.',
    parrafos: [
      'Los he pintado de temática extremeña, de ciudades y monumentos, y de montañas.',
      'Los de ciudades y los de montañas los hacemos entre Almas de Norte y yo.',
      'Las mismas acuarelas pueden ir en el seating plan, para que cada mesa salga con su lugar.',
    ],
    portada: { obra: 'meseros-de-tematica-extremena', n: 1 },
    ejemplos: ['meseros-de-tematica-extremena', 'meseros-y-recordatorios-de-ciudades'],
    lista: {
      titulo: 'Ideas para nombrar las mesas',
      intro: 'Dos las he pintado ya y la tercera os la propongo.',
      puntos: [
        { t: 'Una tierra', d: 'En una boda las mesas llevaban nombres de Extremadura, como Cáceres, Zafra, Almendralejo, las migas, el jamón ibérico o el Carnaval de Badajoz.' },
        { t: 'Ciudades y monumentos', d: 'En otra cada mesa era una ciudad, como El Escorial, Barcelona, Madrid, Vitoria o Florencia.' },
        { t: 'Vuestros lugares', d: 'Pueden ser los sitios de vuestra historia, uno por mesa. Decidme cuáles son y los pinto.' },
      ],
    },
    necesito: ['La fecha de la boda', 'Cuántas mesas hay y cómo queréis llamarlas', 'Fotos de los lugares, si son sitios concretos'],
    dudas: [
      { p: '¿Qué es un mesero de boda?', r: 'Es la tarjeta que identifica cada mesa del banquete, con su nombre o con su número. Los míos llevan además la acuarela del lugar que da nombre a la mesa.' },
      { p: '¿Cuántos meseros hacen falta?', r: 'Hace falta uno por mesa, y otro para la presidencial si la hay, así que decidme cuántas mesas tenéis.' },
      { p: '¿Llevan el número de la mesa?', r: 'Si queréis pueden llevarlo, y de hecho en los de ciudades cada acuarela va con su número de mesa.' },
      { p: '¿Y el seating plan?', r: 'Las acuarelas de los meseros pueden ir también en el seating plan, para que cada mesa salga con su lugar. Contadme cómo lo queréis.' },
      plazo,
    ],
    servicio: 'Meseros de boda y seating plan en acuarela',
    mensaje: 'Hola Carmen, nos casamos el … Tenemos … mesas y nos interesan los meseros en acuarela.',
    cierre: { titulo: '¿Os casáis?', texto: 'Decidme la fecha y cuántas mesas tenéis.' },
    compositor: true,
    confirmar: 'Dime si haces también el seating plan, el panel con todas las mesas, o solo los meseros. Y cómo quieres nombrar a Almas de Norte.',
  },
  {
    slug: 'recordatorios', menu: 'Recordatorios',
    h1: 'Recordatorios de comunión y de boda en acuarela',
    titulo: 'Recordatorios de comunión y de boda en acuarela | Carmen del Río',
    descripcion: 'Recordatorios de Primera Comunión pintados en acuarela, con el niño, su nombre y la fecha, y recordatorios de boda con ciudades y paisajes.',
    entradilla: 'Pinto recordatorios a mano, con el niño el día de su Primera Comunión o con los lugares de una boda.',
    parrafos: [
      'Los de Primera Comunión llevan por delante al niño vestido de monaguillo, con su nombre, la parroquia y la fecha, y por detrás la oración de la comunión espiritual y un cáliz.',
      'Los de boda llevan ciudades, monumentos y paisajes, como los meseros, y los hacemos entre Almas de Norte y yo.',
    ],
    // De portada va el reverso, porque en la foto del anverso se leen el nombre del niño, la parroquia y la fecha.
    portada: { obra: 'recordatorios-de-primera-comunion', n: 2 },
    ejemplos: ['recordatorios-de-primera-comunion', 'meseros-y-recordatorios-de-ciudades'],
    lista: {
      titulo: 'Qué lleva un recordatorio',
      puntos: [
        { t: 'Por delante', d: 'En los de comunión va el niño pintado en acuarela, con su nombre, la parroquia y la fecha.' },
        { t: 'Por detrás', d: 'Va una oración, que en los que pinté era la de la comunión espiritual, con un cáliz.' },
        { t: 'En una boda', d: 'Llevan ciudades, monumentos y paisajes pintados en acuarela.' },
      ],
    },
    necesito: ['La fecha y la parroquia', 'Una foto del niño, o los lugares que queréis para una boda', 'Cuántos recordatorios hacen falta'],
    dudas: [
      { p: '¿Qué texto llevan?', r: 'En los de comunión llevan el nombre, la parroquia y la fecha por delante, y una oración por detrás.' },
      { p: '¿Haces también recordatorios de boda?', r: 'Sí, con ciudades, monumentos y paisajes, y esos los hacemos entre Almas de Norte y yo.' },
      plazo,
    ],
    servicio: 'Recordatorios de comunión y de boda en acuarela',
    mensaje: 'Hola Carmen, me interesan unos recordatorios en acuarela. Son para … y la fecha es el …',
    cierre: { titulo: '¿Una comunión o una boda?', texto: 'Decidme la fecha y cuántos recordatorios necesitáis.' },
    compositor: false,
    confirmar: 'Esta página sale de tus fichas. Dime si falta algo, como los tamaños, el papel, cuántos haces como mínimo o si te encargas de imprimir.',
  },
];

/** La página de pieza de la que una ficha es ejemplo, si la hay. */
export const piezaDe = (obraSlug: string) => PIEZAS.find((p) => p.ejemplos.includes(obraSlug));
