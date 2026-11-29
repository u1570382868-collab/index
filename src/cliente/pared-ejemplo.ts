// Pared de ejemplo: una pared con un sofá de 200 cm dibujado como los de las fichas, para probar la herramienta sin foto.
// Va a 4 píxeles por centímetro y las dos marcas de la medida salen ya puestas en los extremos del respaldo.
import type { Punto } from './pared-geometria';

const ESCALA = 4; // píxeles por centímetro
const SOFA = { ancho: 200, alto: 82, asiento: 42, brazo: 18 };

export interface Ejemplo { lienzo: HTMLCanvasElement; puntos: [Punto, Punto]; medida: number }

export function paredDeEjemplo(): Ejemplo {
  const css = getComputedStyle(document.documentElement);
  const color = (v: string, respaldo: string) => css.getPropertyValue(v).trim() || respaldo;
  const papel = color('--papel', '#F6F6F4');
  const niebla2 = color('--niebla-2', '#E2E4E4');
  const linea = color('--linea', '#D4D3CF');
  const bruma = color('--bruma', '#7A898F');
  const noche = color('--noche', '#252930');

  const W = 1600, H = 1100, suelo = 960;
  const lienzo = document.createElement('canvas');
  lienzo.width = W; lienzo.height = H;
  const c = lienzo.getContext('2d')!;
  c.fillStyle = papel; c.fillRect(0, 0, W, suelo);
  c.fillStyle = linea; c.fillRect(0, suelo, W, H - suelo);
  c.fillStyle = bruma; c.fillRect(0, suelo - 3, W, 3);

  const s = (cm: number) => cm * ESCALA;
  const xs = (W - s(SOFA.ancho)) / 2;
  const ys = suelo - s(SOFA.alto);
  c.lineWidth = 3; c.strokeStyle = noche; c.fillStyle = niebla2;
  const caja = (x: number, y: number, w: number, h: number) => { c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h); };
  caja(xs, ys, s(SOFA.ancho), s(SOFA.alto - 8));
  caja(xs, ys + s(SOFA.asiento - 8), s(SOFA.brazo), s(SOFA.alto - SOFA.asiento));
  caja(xs + s(SOFA.ancho - SOFA.brazo), ys + s(SOFA.asiento - 8), s(SOFA.brazo), s(SOFA.alto - SOFA.asiento));
  const raya = (x1: number, y1: number, x2: number, y2: number) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  raya(xs + s(SOFA.brazo), ys + s(SOFA.asiento), xs + s(SOFA.ancho - SOFA.brazo), ys + s(SOFA.asiento));
  raya(xs + s(SOFA.ancho / 2), ys + s(SOFA.asiento), xs + s(SOFA.ancho / 2), ys + s(SOFA.alto - 8));
  raya(xs + s(8), ys + s(SOFA.alto - 8), xs + s(8), suelo);
  raya(xs + s(SOFA.ancho - 8), ys + s(SOFA.alto - 8), xs + s(SOFA.ancho - 8), suelo);

  return { lienzo, puntos: [{ x: xs, y: ys }, { x: xs + s(SOFA.ancho), y: ys }], medida: SOFA.ancho };
}
