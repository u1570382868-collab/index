import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import PARED from '../content/pared.json';
import { lienzos } from './obras';

// Los lienzos enderezados de src/assets/pared/ los escribe `npm run pared` a partir de las esquinas de src/content/pared.json.
const fotos = import.meta.glob<ImageMetadata>('/src/assets/pared/*.jpg', { eager: true, import: 'default' });

/** Si una obra se puede probar en «En tu pared». */
export const enPared = (slug: string) => slug in PARED && lienzos.some((o) => o.slug === slug);

export interface ObraConPared {
  slug: string;
  titulo: string;
  ref: string;
  estado: string;
  ancho: number;
  alto: number;
  paneles: number;
  /** Cada lienzo en WebP, de hasta 1000 px de lado largo, para colgarlo en la foto. */
  lienzos: string[];
  /** Cada lienzo en pequeño, para elegirlo. */
  minis: { src: string; ancho: number; alto: number }[];
  ficha: string;
}

/** Las obras que se pueden probar, en el orden del catálogo. */
export async function obrasEnPared(): Promise<ObraConPared[]> {
  const elegidas = lienzos.filter((o) => o.slug in PARED && o.medidas);
  return Promise.all(elegidas.map(async (o) => {
    const m = o.medidas!;
    const metas = Array.from({ length: m.paneles }, (_, i) => {
      const meta = fotos[`/src/assets/pared/${o.slug}-${i + 1}.jpg`];
      if (!meta) throw new Error(`Falta src/assets/pared/${o.slug}-${i + 1}.jpg. Pasa npm run pared.`);
      return meta;
    });
    const grandes = await Promise.all(metas.map((meta) => getImage({ src: meta, width: Math.min(meta.width, 1000), format: 'webp' })));
    const minis = await Promise.all(metas.map(async (meta) => {
      const alto = 160;
      const img = await getImage({ src: meta, width: Math.min(meta.width, Math.round((alto * meta.width) / meta.height)), format: 'webp' });
      return { src: img.src, ancho: meta.width, alto: meta.height };
    }));
    return {
      slug: o.slug, titulo: o.titulo, ref: o.referencia, estado: o.estado,
      ancho: m.ancho, alto: m.alto, paneles: m.paneles,
      lienzos: grandes.map((g) => g.src), minis, ficha: `/obra/${o.slug}/`,
    };
  }));
}
