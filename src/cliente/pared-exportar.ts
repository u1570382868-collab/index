// La foto final de «En tu pared»: la pared, el cuadro a escala con su sombra y una franja abajo con el título y la web.
// Todo se hace en el navegador. Nada se manda a ningún sitio salvo que la persona lo comparta.
import type { Punto } from './pared-geometria';

export interface Composicion {
  foto: HTMLCanvasElement;
  lienzos: HTMLImageElement[];
  centro: Punto;
  ppc: number; // píxeles de la foto por centímetro
  ancho: number; // centímetros de cada lienzo
  alto: number;
  hueco: number;
  pie: string; // el texto de la franja de abajo, a la izquierda
  firma: string; // a la derecha, quién pinta y dónde verlo
}

/** Sombra del cuadro en píxeles de la foto, medida en centímetros para que se vea igual en cualquier foto. */
export const sombra = (ppc: number) => ({ x: 0.4 * ppc, y: 0.9 * ppc, difuminado: 2.2 * ppc });

export async function componer(c: Composicion): Promise<Blob> {
  const css = getComputedStyle(document.documentElement);
  const niebla = css.getPropertyValue('--niebla').trim() || '#ECEDED';
  const noche = css.getPropertyValue('--noche').trim() || '#252930';
  const tenue = css.getPropertyValue('--tenue').trim() || '#4C6068';
  const W = c.foto.width, H = c.foto.height;
  const franja = Math.round(Math.max(56, Math.min(W, H) * 0.075));

  const lienzo = document.createElement('canvas');
  lienzo.width = W; lienzo.height = H + franja;
  const ctx = lienzo.getContext('2d')!;
  ctx.drawImage(c.foto, 0, 0);

  const w = c.ancho * c.ppc, h = c.alto * c.ppc, hueco = c.hueco * c.ppc;
  const total = w * c.lienzos.length + hueco * (c.lienzos.length - 1);
  const x0 = c.centro.x - total / 2, y0 = c.centro.y - h / 2;
  const s = sombra(c.ppc);
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
  ctx.shadowOffsetX = s.x; ctx.shadowOffsetY = s.y; ctx.shadowBlur = s.difuminado;
  ctx.imageSmoothingQuality = 'high';
  c.lienzos.forEach((im, i) => ctx.drawImage(im, x0 + i * (w + hueco), y0, w, h));
  ctx.restore();

  // Franja con el título y la web, en las tipografías de la página.
  ctx.fillStyle = niebla; ctx.fillRect(0, H, W, franja);
  const margen = franja * 0.42;
  // Una sola letra, como en la web: fina para el título y en mayúsculas pequeñas para la firma.
  const grande = Math.round(franja * 0.36), sans = Math.round(franja * 0.3);
  try {
    await Promise.all([document.fonts.load(`300 ${grande}px "Hanken Grotesk Variable"`), document.fonts.load(`500 ${sans}px "Hanken Grotesk Variable"`)]);
  } catch { /* si la tipografía no está, se usa la del sistema */ }
  ctx.textBaseline = 'middle';
  ctx.font = `500 ${sans}px "Hanken Grotesk Variable", system-ui, sans-serif`;
  // La firma nunca ocupa más de dos quintos del ancho.
  const anchoFirma = Math.min(ctx.measureText(c.firma).width, W * 0.4);
  ctx.fillStyle = tenue; ctx.textAlign = 'right';
  ctx.fillText(c.firma, W - margen, H + franja / 2, anchoFirma);
  // El título se encoge si no cabe al lado de la firma.
  let tam = grande;
  const cabe = W - margen * 3 - anchoFirma;
  ctx.textAlign = 'left'; ctx.fillStyle = noche;
  do {
    ctx.font = `300 ${tam}px "Hanken Grotesk Variable", system-ui, sans-serif`;
    if (ctx.measureText(c.pie).width <= cabe) break;
    tam -= 1;
  } while (tam > 10);
  ctx.fillText(c.pie, margen, H + franja / 2, cabe);

  return new Promise((resolver, fallar) => lienzo.toBlob((b) => (b ? resolver(b) : fallar(new Error('toBlob'))), 'image/jpeg', 0.9));
}

/** Descarga la foto con un nombre que diga qué es. */
export function guardar(blob: Blob, nombre: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = nombre;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** El menú de compartir del móvil con la foto, si el navegador deja compartir archivos. */
export function puedeCompartir(): boolean {
  try {
    const prueba = new File([new Blob(['x'], { type: 'image/jpeg' })], 'prueba.jpg', { type: 'image/jpeg' });
    return typeof navigator.canShare === 'function' && navigator.canShare({ files: [prueba] });
  } catch { return false; }
}

export async function compartir(blob: Blob, nombre: string, texto: string): Promise<boolean> {
  const archivo = new File([blob], nombre, { type: 'image/jpeg' });
  try {
    await navigator.share({ files: [archivo], text: texto });
    return true;
  } catch (e) {
    // Si la persona cierra el menú no es un error.
    if ((e as DOMException)?.name === 'AbortError') return true;
    return false;
  }
}
