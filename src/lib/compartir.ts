import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

/** La imagen que sale al compartir una página por WhatsApp o en redes: un JPG con 1200 px en su lado más largo.
 *  WhatsApp no enseña la vista previa cuando la imagen pesa demasiado, así que va algo más comprimida que las fotos de la página. */
export function paraCompartir(src: ImageMetadata) {
  const escala = Math.min(1, 1200 / Math.max(src.width, src.height));
  return getImage({ src, width: Math.round(src.width * escala), format: 'jpg', quality: 78 });
}
