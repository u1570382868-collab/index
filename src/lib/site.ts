// Datos del sitio que se repiten en varias páginas.
export const SITE = {
  nombre: 'Carmen del Río',
  alias: 'c.delri',
  whatsapp: '34616439814',
  telefono: '+34 616 43 98 14',
  instagram: 'https://www.instagram.com/c.delri/',
  arquitectura: 'https://carmendelrio.vercel.app/',
  ciudad: 'Madrid',
  frase: 'Cuadros con textura y acuarelas por encargo, pintados a mano en Madrid.',
  quien: 'Pintora de Madrid que firma como C.delri. Desde 2022 pinta por encargo cuadros en acrílico con textura y acuarelas.',
};

// Códigos con los que los buscadores comprueban que la web es nuestra. No son secretos, van a la vista en cada página.
// El de Google sale de Search Console y el de Bing, de Bing Webmaster Tools. Si se quitan, la web deja de estar verificada.
export const BUSCADORES = {
  google: '4au1MXi4zbTJK0p-AXVgIpuTk3gcFS_NX9LfQAauBXs',
  bing: '',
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
  lugar: 'Hola Carmen, quiero encargarte un cuadro de … Lo necesitaría para … y lo voy a colgar en …',
  boda: 'Hola Carmen, nos casamos el … en … y nos interesan las invitaciones, los meseros y los recordatorios en acuarela.',
  regaloBoda: 'Hola Carmen, quiero regalar un cuadro por una boda. El lugar es … y la boda es el …',
  regaloCumple: 'Hola Carmen, quiero regalar un cuadro por un cumpleaños. El lugar es … y el cumpleaños es el …',
  acuarela: 'Hola Carmen, quiero encargarte una acuarela de … y la necesitaría para …',
  taller: 'Hola Carmen, quiero organizar un taller de pintura en casa. Somos … personas, sería hacia el … y celebramos …',
  subasta: 'Hola Carmen, avísame cuando abras la próxima subasta.',
  obraNueva: 'Hola Carmen, avísame cuando tengas cuadros disponibles.',
  pared: 'Hola Carmen, te mando una foto de la pared para que me digas qué medida de cuadro le va. Mide … cm de ancho.',
  general: 'Hola Carmen, te escribo desde tu web.',
  parecido: (titulo: string) => `Hola Carmen, he visto ${entreComillas(titulo)} y me gustaría encargarte un cuadro parecido.`,
  interesa: (titulo: string) => `Hola Carmen, me interesa ${entreComillas(titulo)}. ¿Sigue disponible?`,
  avisame: (titulo: string) => `Hola Carmen, avísame si ${entreComillas(titulo)} vuelve a estar disponible.`,
  pregunta: (titulo: string) => `Hola Carmen, he visto ${entreComillas(titulo)} en tu web y quería preguntarte por ella.`,
};

/** “Título” (CDR-2025-06), con las comillas solo alrededor del título y la referencia fuera. */
function entreComillas(nombre: string): string {
  const m = nombre.match(/^(.*) \((CDR-\d{4}-\d{2})\)$/);
  return m ? `“${m[1]}” (${m[2]})` : `“${nombre}”`;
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

const NUMEROS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte'];
/** Un número pequeño escrito con letras, como lo escribiría una persona. A partir de veinte va en cifras. Para «un lienzo» o «una pieza» se pasa la forma del uno. */
export const enLetras = (n: number, uno = 'uno') => (n === 1 ? uno : NUMEROS[n] ?? String(n));

/** Una lista dentro de una frase, «a, b y c». */
export const enumera = (v: string[]) => (v.length > 1 ? `${v.slice(0, -1).join(', ')} y ${v[v.length - 1]}` : v[0] ?? '');

/** Fecha larga en español a partir de AAAA-MM-DD. */
export function fechaLarga(iso: string): string {
  const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const [a, m] = iso.split('-').map(Number);
  return `${meses[m - 1]} de ${a}`;
}
