// Diario: notas en Markdown, una por archivo, en src/content/diario/. Los archivos que empiezan por _ no son notas.
import type { MarkdownInstance } from 'astro';
import { VISTA_PREVIA } from './site';
import { fotoDe, obraPorSlug, type ImagenObra, type Obra } from './obras';

export type Llamada = 'encargo' | 'medida' | 'boda' | 'taller';
export interface Nota {
  slug: string;
  titulo: string;
  descripcion: string;
  resumen: string;
  fecha: string;
  orden: number;
  categoria: string;
  portada: ImagenObra;
  fotos: ImagenObra[];
  obras: Obra[];
  llamada: Llamada;
  publicada: boolean;
  minutos: number;
  /** Fichas de las que habla la nota: las de “obras” y las enlazadas en el texto. */
  menciona: string[];
  /** El texto de la nota, en Markdown. */
  texto: string;
  Content: MarkdownInstance<Record<string, any>>['Content'];
}

const archivos = import.meta.glob<MarkdownInstance<Record<string, any>>>('/src/content/diario/*.md', { eager: true });
const falta = (slug: string, que: string): never => { throw new Error(`Nota “${slug}”: ${que}`); };
const foto = (slug: string, f: { obra: string; n?: number }) => (f?.obra ? fotoDe(f.obra, f.n ?? 1) : falta(slug, 'cada foto lleva la obra y el número: { obra: "orilla-viva", n: 1 }'));

const todas: Nota[] = Object.entries(archivos)
  .filter(([ruta]) => !ruta.split('/').pop()!.startsWith('_'))
  .map(([ruta, m]) => {
    const slug = ruta.split('/').pop()!.replace('.md', '');
    const d = m.frontmatter;
    for (const campo of ['titulo', 'descripcion', 'resumen', 'fecha', 'categoria', 'portada']) if (!d[campo]) falta(slug, `falta “${campo}” en la cabecera`);
    const crudo = m.rawContent();
    const palabras = crudo.split(/\s+/).filter(Boolean).length;
    const menciona = [...new Set([...(d.obras ?? []), ...[...crudo.matchAll(/\]\(\/obra\/([a-z0-9-]+)\/\)/g)].map((x) => x[1])])] as string[];
    return {
      slug, titulo: d.titulo, descripcion: d.descripcion, resumen: d.resumen, fecha: String(d.fecha).slice(0, 10), orden: d.orden ?? 0, categoria: d.categoria,
      portada: foto(slug, d.portada), fotos: (d.fotos ?? []).map((f: any) => foto(slug, f)),
      obras: (d.obras ?? []).map((s: string) => obraPorSlug(s)).filter(Boolean) as Obra[],
      llamada: d.llamada ?? 'encargo', publicada: d.publicada !== false, minutos: Math.max(1, Math.round(palabras / 200)), menciona, texto: crudo.trim(), Content: m.Content,
    };
  })
  .sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : a.orden - b.orden));

/** En la web publicada no salen las notas con "publicada: false". */
export const notas = todas.filter((n) => VISTA_PREVIA || n.publicada);

/** Notas que hablan de una obra. */
export const notasDe = (obraSlug: string) => notas.filter((n) => n.menciona.includes(obraSlug));

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/** “28 de noviembre de 2026” a partir de 2026-11-28. */
export function fechaNota(iso: string): string {
  const [a, m, d] = iso.split('-').map(Number);
  return `${d} de ${MESES[m - 1]} de ${a}`;
}
