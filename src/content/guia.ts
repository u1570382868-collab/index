// Lo que ofrece Carmen, con una línea por página. De aquí salen llms.txt, llms-full.txt y el catálogo de los datos estructurados,
// para que los tres digan siempre lo mismo.
import { GRUPO, OCASIONES, PRECIO_DESDE, TALLER } from './talleres';

export interface Servicio {
  nombre: string;
  ruta: string;
  /** Qué hay en esa página, en una frase que empieza en minúscula. */
  texto: string;
  /** Va en el catálogo de servicios de los datos estructurados. */
  catalogo?: boolean;
  /** Dónde se presta, si solo es en un sitio. */
  zona?: string;
}

export const SERVICIOS: Servicio[] = [
  { nombre: 'Cuadros personalizados por encargo', ruta: '/encargos/', texto: 'cómo se encarga un cuadro de un lugar, qué medidas pinta y qué conviene contarle.', catalogo: true },
  { nombre: 'Qué medida de cuadro elegir', ruta: '/encargos/que-medida-elegir/', texto: 'herramienta que dibuja a escala, sobre el ancho de un sofá, las medidas de cuadro que le van.' },
  { nombre: 'Ver un cuadro en tu pared', ruta: '/encargos/en-tu-pared/', texto: 'herramienta que cuelga los cuadros de Carmen a su tamaño real en una foto de la pared de quien la usa, que marca algo de la foto que sabe cuánto mide. La foto no sale de su dispositivo.' },
  { nombre: 'Un cuadro como regalo de boda', ruta: '/encargos/regalo-de-boda/', texto: 'un cuadro del lugar de los novios para regalar.' },
  { nombre: 'Un cuadro como regalo de cumpleaños', ruta: '/encargos/regalo-de-cumpleanos/', texto: 'un cuadro de la playa, el pueblo o el monte de alguien para regalárselo en su cumpleaños.' },
  { nombre: 'Papelería de boda en acuarela', ruta: '/bodas/', texto: 'invitaciones, meseros (las tarjetas de cada mesa) y recordatorios pintados a mano.', catalogo: true },
  { nombre: 'Invitaciones de boda en acuarela', ruta: '/bodas/invitaciones/', texto: 'la iglesia y el lugar de la celebración, pintados para la invitación.' },
  { nombre: 'Meseros de boda y seating plan en acuarela', ruta: '/bodas/meseros-y-seating-plan/', texto: 'los meseros son las tarjetas que dan nombre a cada mesa del banquete. Aquí cada mesa lleva un lugar pintado en acuarela, con ideas para nombrar las mesas.' },
  { nombre: 'Recordatorios de comunión y de boda en acuarela', ruta: '/bodas/recordatorios/', texto: 'qué lleva un recordatorio pintado a mano, por delante y por detrás.' },
  { nombre: 'Talleres de pintura a domicilio en Madrid', ruta: '/talleres/', texto: `talleres privados para grupos ${GRUPO}, en casa del cliente. Duran ${TALLER.duracion}, Carmen lleva todo el material y cuestan ${PRECIO_DESDE}.`, catalogo: true, zona: 'Madrid' },
  ...OCASIONES.map((o) => ({ nombre: o.servicio, ruta: `/talleres/${o.slug}/`, texto: o.guia })),
];

export const SUBASTAS: Servicio = { nombre: 'Subastas online de cuadros originales', ruta: '/subastas/', texto: 'un cuadro, un precio de salida y una fecha de cierre. Se puja por WhatsApp.' };
