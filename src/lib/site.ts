// Datos del sitio que se repiten en varias páginas.
export const SITE = {
  nombre: 'Carmen del Río',
  alias: 'c.delri',
  whatsapp: '34616439814',
  telefono: '+34 616 43 98 14',
  instagram: 'https://www.instagram.com/c.delri/',
  arquitectura: 'https://carmendelrio.vercel.app/',
  ciudad: 'Madrid',
  frase: 'Cuadros con textura y acuarelas de los lugares que te importan. Pintados a mano en Madrid.',
  quien: 'Pintora de Madrid. Pinta por encargo desde 2022: cuadros en acrílico con textura y acuarelas. Firma como C.delri.',
};

// En Vercel, todo lo que no es producción es vista previa. En local se puede forzar con VISTA_PREVIA=0.
const entorno = process.env.VERCEL_ENV;
export const VISTA_PREVIA = entorno ? entorno !== 'production' : process.env.VISTA_PREVIA !== '0';

/** Enlace de WhatsApp con el mensaje ya escrito. */
export function wa(mensaje: string): string {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}

/** Enlace para reenviar algo a quien se quiera: abre WhatsApp y deja elegir el contacto. */
export const enviar = (texto: string) => `https://wa.me/?text=${encodeURIComponent(texto)}`;

export const MENSAJES = {
  lugar: 'Hola Carmen, quiero encargarte un cuadro. Lugar o motivo: … Para cuándo: … Dónde irá: … Presupuesto aproximado: …',
  boda: 'Hola Carmen, nos casamos el … en … Nos interesan: invitaciones, meseros, recordatorios.',
  regaloBoda: 'Hola Carmen, quiero regalar un cuadro por una boda. El lugar es … La boda es el … Presupuesto aproximado: …',
  acuarela: 'Hola Carmen, quiero encargarte una acuarela. Lugar o motivo: … Para cuándo: … ¿Enmarcada?: …',
  taller: 'Hola Carmen, quiero organizar un taller de pintura en casa. Somos … personas, sería hacia el … y celebramos …',
  subasta: 'Hola Carmen, avísame cuando abras la próxima subasta.',
  obraNueva: 'Hola Carmen, avísame cuando tengas cuadros disponibles.',
  pared: 'Hola Carmen, te mando una foto de la pared para que me digas qué medida de cuadro le va. Mide … cm de ancho.',
  general: 'Hola Carmen, te escribo desde tu web.',
  parecido: (titulo: string) => `Hola Carmen, he visto ${entreComillas(titulo)} y me gustaría un encargo parecido. Te cuento:`,
  interesa: (titulo: string) => `Hola Carmen, me interesa ${entreComillas(titulo)}. ¿Sigue disponible?`,
  avisame: (titulo: string) => `Hola Carmen, avísame si ${entreComillas(titulo)} vuelve a estar disponible.`,
  pregunta: (titulo: string) => `Hola Carmen, he visto ${entreComillas(titulo)} en tu web y quería preguntarte por ella.`,
};

/** «Título» (CDR-2025-06): las comillas rodean solo el título, no la referencia. */
function entreComillas(nombre: string): string {
  const m = nombre.match(/^(.*) \((CDR-\d{4}-\d{2})\)$/);
  return m ? `«${m[1]}» (${m[2]})` : `«${nombre}»`;
}

export const MENU = [
  { href: '/obra/', texto: 'Obra' },
  { href: '/encargos/', texto: 'Encargos' },
  { href: '/bodas/', texto: 'Bodas' },
  { href: '/talleres/', texto: 'Talleres' },
  { href: '/subastas/', texto: 'Subastas' },
  { href: '/sobre-carmen/', texto: 'Sobre Carmen' },
];

/** Preguntas y respuestas de una página, en datos estructurados. Solo las que se contestan con texto, sin enlaces. */
export const faq = (url: string, dudas: { p: string; r: string }[]) => ({
  '@type': 'FAQPage', '@id': `${url}#dudas`,
  mainEntity: dudas.map((d) => ({ '@type': 'Question', name: d.p, acceptedAnswer: { '@type': 'Answer', text: d.r } })),
});

/** Fecha larga en español a partir de AAAA-MM-DD. */
export function fechaLarga(iso: string): string {
  const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const [a, m] = iso.split('-').map(Number);
  return `${meses[m - 1]} de ${a}`;
}
