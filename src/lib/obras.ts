import type { ImageMetadata } from 'astro';
import { MENSAJES, VISTA_PREVIA, enLetras, wa } from './site';

export type Estado = 'disponible' | 'reservada' | 'vendida' | 'encargo-entregado' | 'obra-de-estudio' | 'por-confirmar';
export type Formato = 'unica' | 'diptico' | 'triptico' | 'serie';
export type Soporte = 'lienzo' | 'papel';
export type TipoImagen = 'obra' | 'detalle' | 'canto' | 'pared' | 'estudio' | 'proceso' | 'simulacion' | 'carmen' | 'lugar';

export interface Medidas { ancho: number; alto: number; paneles: number }
export interface ImagenObra { archivo: string; tipo: TipoImagen; alt: string; pie: string | null; src: ImageMetadata }
export interface Obra {
  slug: string;
  titulo: string;
  provisional: boolean;
  referencia: string;
  fecha: string;
  anio: string;
  soporte: Soporte;
  tecnica: string | null;
  formato: Formato;
  medidas: Medidas | null;
  paneles: number;
  medidasTexto: string | null;
  estado: Estado;
  precio: number | null;
  ocasion: string | null;
  lugar: string | null;
  historia: string | null;
  colecciones: string[];
  imagenes: ImagenObra[];
  tarjeta: number;
  portada: number | null;
  instagram: string | null;
  aprobada: boolean;
  pendiente: string[];
}

const archivos = import.meta.glob<Record<string, unknown>>('/src/content/obras/*.json', { eager: true, import: 'default' });
const fotos = import.meta.glob<ImageMetadata>('/src/assets/obras/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' });
const foto = (archivo: string): ImageMetadata => {
  const hallada = fotos[`/src/assets/obras/${archivo}`];
  if (!hallada) throw new Error(`Falta la imagen ${archivo} en src/assets/obras`);
  return hallada;
};

const todas: Obra[] = Object.entries(archivos)
  .map(([ruta, d]) => {
    const dato = d as Record<string, any>;
    return {
      slug: ruta.split('/').pop()!.replace('.json', ''),
      titulo: dato.titulo,
      provisional: !!dato.provisional,
      referencia: dato.referencia,
      fecha: dato.fecha,
      anio: dato.anio ?? String(dato.fecha).slice(0, 4),
      soporte: dato.soporte ?? 'lienzo',
      tecnica: dato.tecnica ?? null,
      formato: dato.formato ?? 'unica',
      medidas: dato.medidas ?? null,
      paneles: dato.paneles ?? dato.medidas?.paneles ?? 1,
      medidasTexto: dato.medidasTexto ?? null,
      estado: dato.estado ?? 'por-confirmar',
      precio: dato.precio ?? null,
      ocasion: dato.ocasion ?? null,
      lugar: dato.lugar ?? null,
      historia: dato.historia ?? null,
      colecciones: dato.colecciones ?? [],
      imagenes: (dato.imagenes ?? []).map((i: any) => ({ ...i, pie: i.pie ?? null, src: foto(i.archivo) })),
      tarjeta: dato.tarjeta ?? 0,
      portada: dato.portada ?? null,
      instagram: dato.instagram ?? null,
      aprobada: !!dato.aprobada,
      pendiente: dato.pendiente ?? [],
    } satisfies Obra;
  })
  .sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : a.referencia < b.referencia ? 1 : -1));

/** En la web publicada solo salen las fichas que Carmen ha aprobado. En la vista previa salen todas. */
export const obras: Obra[] = todas.filter((o) => VISTA_PREVIA || o.aprobada);

export const lienzos = obras.filter((o) => o.soporte === 'lienzo');
export const papel = obras.filter((o) => o.soporte === 'papel');

/** El catálogo en el orden en que se enseña en /obra/: cuadros desde 2024, primeros encargos, acuarela y papel, y papelería de boda.
 *  La página de la obra pinta estos cuatro grupos, y cada ficha usa el mismo orden para pasar a la anterior y a la siguiente. */
const soloBoda = (o: Obra) => o.colecciones.includes('bodas') && !o.colecciones.includes('acuarelas');
export const CATALOGO = {
  recientes: lienzos.filter((o) => o.fecha >= '2024'),
  primeros: lienzos.filter((o) => o.fecha < '2024'),
  papel: papel.filter((o) => !soloBoda(o)),
  boda: papel.filter(soloBoda),
};
const enOrden: Obra[] = [...CATALOGO.recientes, ...CATALOGO.primeros, ...CATALOGO.papel, ...CATALOGO.boda];
/** La ficha anterior y la siguiente en el orden del catálogo. En la primera y en la última no se da la vuelta. */
export function vecinas(o: Obra): { anterior: Obra | null; siguiente: Obra | null } {
  const i = enOrden.findIndex((x) => x.slug === o.slug);
  return { anterior: enOrden[i - 1] ?? null, siguiente: i < 0 ? null : enOrden[i + 1] ?? null };
}
export const obraPorSlug = (slug: string) => obras.find((o) => o.slug === slug);
/** Las obras de una colección. Dos no se apuntan en las fichas porque salen solas de sus datos:
 *  “Cuadros grandes”, de las medidas, y “Dípticos y trípticos”, del formato. */
export function obrasDe(coleccion: string): Obra[] {
  if (coleccion === GRANDES) return grandes();
  if (coleccion === CONJUNTOS) return obras.filter(esConjunto);
  return obras.filter((o) => o.colecciones.includes(coleccion));
}
export const dePortada = () => obras.filter((o) => o.portada !== null).sort((a, b) => a.portada! - b.portada!);

/** Imagen de una ficha por su posición (1 es la primera). Sirve para usar fotos de obras en otras páginas. */
export function fotoDe(slug: string, n = 1): ImagenObra {
  const o = todas.find((x) => x.slug === slug);
  const i = o?.imagenes[n - 1];
  if (!i) throw new Error(`No existe la imagen ${n} de la obra ${slug}`);
  return i;
}
/** Piezas hechas para un niño, como un recordatorio de comunión o un regalo de nacimiento. Se publican, pero sus fotos no se mandan
 *  a los buscadores de imágenes, porque en alguna se lee el nombre que lleva la pieza. */
export const paraMenores = (o: Obra) => o.ocasion === 'Primera Comunión' || o.ocasion === 'Regalo de nacimiento';

/** Enlace a una ficha solo si esa ficha se publica. Evita enlaces rotos en la web publicada. */
export const existe = (slug: string) => obras.some((o) => o.slug === slug);

export const imagenTarjeta = (o: Obra) => o.imagenes[o.tarjeta] ?? o.imagenes[0];

export const HUECO = 5; // centímetros entre lienzos al colgar un díptico o un tríptico
export const anchoTotal = (m: Medidas) => m.ancho * m.paneles + HUECO * (m.paneles - 1);

// “Cuadros grandes”: lienzos que ocupan 120 cm de pared o más, contando los huecos. Las series de lienzos pequeños no cuentan.
export const GRANDES = 'cuadros-grandes';
export const ANCHO_GRANDE = 120;
export const esGrande = (o: Obra) => o.soporte === 'lienzo' && o.formato !== 'serie' && !!o.medidas && anchoTotal(o.medidas) >= ANCHO_GRANDE;
/** De más a menos ancho. */
const grandes = () => obras.filter(esGrande).sort((a, b) => anchoTotal(b.medidas!) - anchoTotal(a.medidas!));

// “Dípticos y trípticos”: los cuadros de dos y de tres lienzos. Las series y las parejas de acuarelas no entran.
export const CONJUNTOS = 'dipticos-y-tripticos';
export const esConjunto = (o: Obra) => o.soporte === 'lienzo' && (o.formato === 'diptico' || o.formato === 'triptico');

const nombreFormato: Record<Formato, string> = { unica: 'Pieza única', diptico: 'Díptico', triptico: 'Tríptico', serie: 'Serie' };

export function textoTecnica(o: Obra): string {
  return o.tecnica ?? (o.soporte === 'lienzo' ? 'Pintura sobre lienzo' : 'Sobre papel');
}

/** Técnica y medidas en una línea, para tarjetas y descripciones: “Acrílico sobre lienzo, 60 × 40 cm” o “Acrílico, tres lienzos de 60 × 75 cm”.
 *  Cuando la medida ya dice «lienzos», la técnica no repite «sobre lienzo». */
export function tecnicaYMedidas(o: Obra): string {
  const medidas = medidasCortas(o);
  const tecnica = medidas && / lienzos de /.test(medidas) ? textoTecnica(o).replace(/ sobre lienzo$/, '') : textoTecnica(o);
  return [tecnica, medidas].filter(Boolean).join(', ');
}

// Las medidas se escriben con espacios normales. Al construir la web, scripts/espacios.mjs los cambia por espacios duros
// en el texto de las páginas, para que «60 × 40 cm» no se parta entre dos líneas.

export function textoMedidas(o: Obra): string | null {
  if (o.medidasTexto) return o.medidasTexto;
  if (!o.medidas) return null;
  const { ancho, alto, paneles } = o.medidas;
  const base = `${ancho} × ${alto} cm`;
  return paneles > 1 ? `${base} cada ${o.soporte === 'lienzo' ? 'lienzo' : 'pieza'}` : base;
}

/** Medidas en corto, para las tarjetas, como se dirían de palabra: “tres lienzos de 60 × 60 cm”. */
export function medidasCortas(o: Obra): string | null {
  if (o.medidasTexto) return o.medidasTexto.split(',')[0];
  if (!o.medidas) return null;
  const { ancho, alto, paneles } = o.medidas;
  const base = `${ancho} × ${alto} cm`;
  if (paneles < 2) return base;
  return `${enLetras(paneles)} ${o.soporte === 'lienzo' ? 'lienzos' : 'piezas'} de ${base}`;
}

export function textoFormato(o: Obra): string {
  if (o.formato === 'serie') return o.paneles > 1 ? `Serie de ${o.paneles}` : 'Serie';
  return nombreFormato[o.formato];
}

export function textoEstado(o: Obra): string | null {
  switch (o.estado) {
    case 'disponible': return 'Disponible';
    case 'reservada': return 'Reservada';
    case 'vendida': return 'En colección particular';
    // La papelería (invitaciones, meseros, recordatorios) se entrega, pero no es una pieza de colección.
    case 'encargo-entregado': return o.colecciones.includes('bodas') ? 'Encargo entregado' : 'Encargo entregado, en colección particular';
    case 'obra-de-estudio': return 'Obra de estudio, no está en venta';
    default: return null;
  }
}

/** Texto corto para las tarjetas del catálogo. */
export function estadoCorto(o: Obra): string | null {
  switch (o.estado) {
    case 'disponible': return 'Disponible';
    case 'reservada': return 'Reservada';
    case 'vendida': return 'En colección particular';
    case 'encargo-entregado': return o.ocasion ?? 'Encargo';
    case 'obra-de-estudio': return 'Obra de estudio';
    default: return null;
  }
}

export function botonDe(o: Obra): { texto: string; href: string; externo: boolean } {
  const nombre = `${o.titulo} (${o.referencia})`;
  switch (o.estado) {
    case 'disponible': return { texto: 'Me interesa esta obra', href: wa(MENSAJES.interesa(nombre)), externo: true };
    case 'reservada': return { texto: 'Avísame si se libera', href: wa(MENSAJES.avisame(nombre)), externo: true };
    case 'vendida':
    case 'encargo-entregado':
    case 'obra-de-estudio': return { texto: 'Quiero algo parecido', href: wa(MENSAJES.parecido(nombre)), externo: true };
    default: return { texto: 'Pregúntame por esta obra', href: wa(MENSAJES.pregunta(nombre)), externo: true };
  }
}

export interface Coleccion {
  slug: string;
  nombre: string;
  h1: string;
  titulo: string;
  descripcion: string;
}

export const COLECCIONES: Coleccion[] = [
  {
    slug: 'cuadros-con-textura', nombre: 'Con textura', h1: 'Cuadros con textura',
    titulo: 'Cuadros con textura y relieve, hechos a mano | Carmen del Río',
    descripcion: 'Cuadros con textura pintados a mano, con un relieve hecho de acrílico, harina, sal y arena. También los pinto por encargo y a medida desde Madrid.',
  },
  {
    slug: 'marinas', nombre: 'Mar', h1: 'Cuadros de mar, barcos y playas',
    titulo: 'Cuadros de mar, barcos y playas | Carmen del Río',
    descripcion: 'Marinas con textura pintadas a mano, con playas del Cantábrico, veleros y mares de niebla. Si quieres la tuya, te la pinto por encargo.',
  },
  {
    slug: 'paisajes', nombre: 'Montaña y campo', h1: 'Cuadros de paisajes y montañas',
    titulo: 'Cuadros de paisajes y montañas pintados a mano | Carmen del Río',
    descripcion: 'Cuadros de montañas, valles y campo pintados a mano, como Formigal, Covadonga o los paisajes de Asturias. Cuéntame tu lugar y te lo pinto.',
  },
  {
    slug: 'abstractos', nombre: 'Abstractos', h1: 'Cuadros abstractos',
    titulo: 'Cuadros abstractos modernos con textura | Carmen del Río',
    descripcion: 'Cuadros abstractos de horizontes y atardeceres, en acrílico con relieve. Son piezas únicas, dípticos y trípticos pintados a mano en Madrid.',
  },
  {
    slug: GRANDES, nombre: 'Grandes', h1: 'Cuadros grandes para el salón',
    titulo: 'Cuadros grandes y modernos para el salón | Carmen del Río',
    descripcion: 'Cuadros grandes para el salón, pintados a mano y con textura, desde piezas de 150 cm hasta trípticos que ocupan 190 cm de pared, cada uno con sus medidas.',
  },
  {
    slug: CONJUNTOS, nombre: 'Dípticos y trípticos', h1: 'Dípticos y trípticos',
    titulo: 'Cuadros dípticos y trípticos pintados a mano | Carmen del Río',
    descripcion: 'Cuadros de dos y de tres lienzos pintados a mano, del díptico de 30 × 30 cm al tríptico de 60 × 90 cm, cada uno con sus medidas y lo que ocupa en la pared.',
  },
  {
    slug: 'acuarelas', nombre: 'Acuarelas', h1: 'Acuarelas',
    titulo: 'Acuarelas personalizadas de ciudades y lugares | Carmen del Río',
    descripcion: 'Acuarelas personalizadas de ciudades, iglesias y playas, pintadas a mano del natural o por encargo, en papel o enmarcadas para regalar.',
  },
];
export const coleccionPorSlug = (slug: string) => COLECCIONES.find((c) => c.slug === slug);
