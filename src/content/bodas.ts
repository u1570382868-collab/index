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
  /** Si el botón principal lleva al formulario de «Cuéntame vuestra boda». */
  compositor: boolean;
  /** Lo que falta por confirmar con Carmen. Solo se ve en la vista previa. */
  confirmar: string;
}

const plazo: Pregunta = { p: '¿Con cuánto tiempo hay que pedirlo?', r: 'Cuanto antes, mejor. Dime la fecha y te digo si llego.' };

export const PIEZAS: Pieza[] = [
  {
    slug: 'invitaciones', menu: 'Invitaciones',
    h1: 'Invitaciones de boda en acuarela',
    titulo: 'Invitaciones de boda originales en acuarela · Carmen del Río',
    descripcion: 'Invitaciones de boda originales y personalizadas: la acuarela de vuestra iglesia y del lugar de la celebración, pintada a mano. Ejemplos reales y cómo encargarlas.',
    entradilla: 'Invitaciones de boda personalizadas: pinto en acuarela vuestra iglesia y, si queréis, el lugar de la celebración.',
    parrafos: [
      'Para una boda en Madrid pinté la parroquia de Santa Bárbara y la escalera del Real Casino. Para otra, en El Puerto de Santa María, la Iglesia Prioral.',
      'La de la Prioral era un tríptico: al cerrarla, las dos hojas formaban la fachada. Iba en sobre verde, con los nombres impresos.',
    ],
    portada: { obra: 'invitacion-iglesia-prioral', n: 1 },
    ejemplos: ['invitacion-iglesia-prioral', 'invitacion-santa-barbara-real-casino', 'flores-en-acuarela'],
    lista: {
      titulo: 'Tres maneras de hacerla',
      puntos: [
        { t: 'La fachada que se cierra.', d: 'Un tríptico: las dos hojas, al cerrarse, forman la fachada de la iglesia.' },
        { t: 'La iglesia y la celebración.', d: 'Dos acuarelas para una misma invitación: la iglesia y el lugar de la celebración.' },
        { t: 'Con flores.', d: 'Flores en acuarela para la invitación, el programa y el menú.' },
      ],
    },
    necesito: ['La fecha de la boda.', 'La iglesia y el lugar de la celebración.', 'Fotos de los dos sitios.'],
    dudas: [
      { p: '¿Puedes pintar cualquier iglesia?', r: 'Sí, a partir de fotos. Mándame las que tengáis de la fachada.' },
      { p: '¿Se puede pintar también el lugar de la celebración?', r: 'Sí. Para una invitación pinté la iglesia y, además, la escalera del Real Casino de Madrid.' },
      plazo,
    ],
    servicio: 'Invitaciones de boda en acuarela',
    mensaje: 'Hola Carmen, nos casamos el … en … Nos interesan las invitaciones en acuarela.',
    cierre: { titulo: '¿Os casáis?', texto: 'Decidme la fecha y la iglesia.' },
    compositor: true,
    confirmar: 'Esta página sale de tus fichas. Dime si falta algo de lo que ofreces: tamaños, papel, sobres y si te encargas de imprimir.',
  },
  {
    slug: 'meseros-y-seating-plan', menu: 'Meseros y seating plan',
    h1: 'Meseros de boda y seating plan en acuarela',
    titulo: 'Meseros de boda y seating plan en acuarela · Carmen del Río',
    descripcion: 'Meseros de boda originales pintados en acuarela: cada mesa, un lugar. Ideas reales para nombrar las mesas y llevarlas al seating plan.',
    entradilla: 'Cada mesa, un lugar. Lo pinto en acuarela y ese es el mesero.',
    parrafos: [
      'Los he pintado de temática extremeña, de ciudades y monumentos, y de montañas.',
      'Los de ciudades y los de montañas los hacemos entre dos: Almas de Norte y yo.',
      'Las mismas acuarelas pueden ir en el seating plan, para que cada mesa salga con su lugar.',
    ],
    portada: { obra: 'meseros-de-tematica-extremena', n: 1 },
    ejemplos: ['meseros-de-tematica-extremena', 'meseros-y-recordatorios-de-ciudades'],
    lista: {
      titulo: 'Ideas para nombrar las mesas',
      intro: 'Dos que ya he pintado y una más.',
      puntos: [
        { t: 'Una tierra.', d: 'Extremadura en las mesas: Cáceres, Zafra, Almendralejo, las migas, el jamón ibérico y el Carnaval de Badajoz.' },
        { t: 'Ciudades y monumentos.', d: 'El Escorial, Barcelona, Madrid, Vitoria, Florencia. Cada mesa, una ciudad.' },
        { t: 'Vuestros lugares.', d: 'Los sitios de vuestra historia, uno por mesa. Decidme cuáles y los pinto.' },
      ],
    },
    necesito: ['La fecha de la boda.', 'Cuántas mesas hay y cómo queréis llamarlas.', 'Fotos de los lugares, si son sitios concretos.'],
    dudas: [
      { p: '¿Cuántos meseros hacen falta?', r: 'Uno por mesa, y otro para la presidencial si la hay. Decidme cuántas mesas tenéis.' },
      { p: '¿Llevan el número de la mesa?', r: 'Pueden llevarlo. En los de ciudades, cada acuarela va con su número de mesa.' },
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
    titulo: 'Recordatorios de comunión y de boda en acuarela · Carmen del Río',
    descripcion: 'Recordatorios de Primera Comunión pintados en acuarela, con el niño, su nombre y la fecha, y recordatorios de boda con ciudades y paisajes.',
    entradilla: 'Un recordatorio pintado a mano: el niño el día de su Primera Comunión, o los lugares de una boda.',
    parrafos: [
      'Los de Primera Comunión llevan por delante al niño vestido de monaguillo, con su nombre, la parroquia y la fecha. Por detrás, la oración de la comunión espiritual y un cáliz.',
      'Los de boda llevan ciudades, monumentos y paisajes, como los meseros. Esos los hacemos entre dos: Almas de Norte y yo.',
    ],
    // De portada va el reverso: en la foto del anverso se leen el nombre del niño, la parroquia y la fecha.
    portada: { obra: 'recordatorios-de-primera-comunion', n: 2 },
    ejemplos: ['recordatorios-de-primera-comunion', 'meseros-y-recordatorios-de-ciudades'],
    lista: {
      titulo: 'Qué lleva un recordatorio',
      puntos: [
        { t: 'Por delante.', d: 'En los de comunión, el niño pintado en acuarela, con su nombre, la parroquia y la fecha.' },
        { t: 'Por detrás.', d: 'Una oración. En los que pinté, la de la comunión espiritual, con un cáliz.' },
        { t: 'En una boda.', d: 'Ciudades, monumentos y paisajes pintados en acuarela.' },
      ],
    },
    necesito: ['La fecha y la parroquia.', 'Una foto del niño, o los lugares que queréis para una boda.', 'Cuántos recordatorios hacen falta.'],
    dudas: [
      { p: '¿Qué texto llevan?', r: 'En los de comunión, el nombre, la parroquia y la fecha por delante. Por detrás, una oración.' },
      { p: '¿Haces también recordatorios de boda?', r: 'Sí, con ciudades, monumentos y paisajes. Esos los hacemos entre dos: Almas de Norte y yo.' },
      plazo,
    ],
    servicio: 'Recordatorios de comunión y de boda en acuarela',
    mensaje: 'Hola Carmen, me interesan unos recordatorios en acuarela. Son para … y la fecha es el …',
    cierre: { titulo: '¿Una comunión o una boda?', texto: 'Decidme la fecha y cuántos recordatorios necesitáis.' },
    compositor: false,
    confirmar: 'Esta página sale de tus fichas. Dime si falta algo: tamaños, papel, cuántos haces como mínimo y si te encargas de imprimir.',
  },
];

/** La página de pieza de la que una ficha es ejemplo, si la hay. */
export const piezaDe = (obraSlug: string) => PIEZAS.find((p) => p.ejemplos.includes(obraSlug));
