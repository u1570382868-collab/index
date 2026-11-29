// Cuentas de la herramienta «En tu pared». Todo va en píxeles de la foto y en centímetros del cuadro.

export interface Punto { x: number; y: number }

export interface ObraPared {
  slug: string;
  titulo: string;
  ref: string;
  estado: string;
  ancho: number;
  alto: number;
  paneles: number;
  lienzos: string[];
  minis: string[];
  ficha: string;
}

/** Medida de cada lienzo que se está probando. Puede ser la real o una más grande o más pequeña con la misma proporción. */
export interface Medida { ancho: number; alto: number }

export const AIRE = 25; // centímetros entre el respaldo del sofá y el cuadro, como en el dibujo a escala de las fichas
export const MINIMO = 20; // centímetros del lado más corto de un lienzo, como mucho por abajo
export const MAXIMO = 200; // centímetros del lado más largo de un lienzo

export const distancia = (a: Punto, b: Punto) => Math.hypot(b.x - a.x, b.y - a.y);

/** Píxeles de la foto que ocupa un centímetro, según lo que se ha marcado y lo que mide. */
export const pxPorCm = (puntos: [Punto, Punto], medida: number) => distancia(puntos[0], puntos[1]) / medida;

/** Ancho total del cuadro en centímetros, con el hueco entre lienzos. */
export const anchoTotal = (m: Medida, paneles: number, hueco: number) => m.ancho * paneles + hueco * (paneles - 1);

/** Dónde va el cuadro si nadie lo ha movido: centrado sobre lo que se ha medido y a un palmo por encima.
 *  Si lo medido es vertical, como una puerta, va en el centro de la foto a la altura de los ojos de quien la ha hecho. */
export function sitioInicial(puntos: [Punto, Punto], alto: number, ppc: number, W: number, H: number): Punto {
  const [a, b] = puntos;
  const horizontal = Math.abs(b.x - a.x) >= Math.abs(b.y - a.y);
  if (!horizontal) return { x: W / 2, y: H * 0.42 };
  return { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - (AIRE + alto / 2) * ppc };
}

/** Otra medida con la misma proporción: se mueve el ancho de cada lienzo de 5 en 5 cm (de 10 en 10 si es uno solo). */
export function otraMedida(real: Medida, actual: Medida, paneles: number, sentido: 1 | -1): Medida {
  const paso = paneles > 1 ? 5 : 10;
  const proporcion = real.alto / real.ancho;
  let ancho = Math.round((actual.ancho + sentido * paso) / 5) * 5;
  // Los límites cuentan el lado más largo y el más corto, sea el ancho o el alto.
  const largo = (a: number) => Math.max(a, a * proporcion);
  const corto = (a: number) => Math.min(a, a * proporcion);
  while (largo(ancho) > MAXIMO && ancho > 5) ancho -= 5;
  while (corto(ancho) < MINIMO) ancho += 5;
  // Si se pasa por la medida real, se para en ella.
  if ((actual.ancho - real.ancho) * (ancho - real.ancho) < 0) ancho = real.ancho;
  return { ancho, alto: ancho === real.ancho ? real.alto : Math.round(ancho * proporcion) };
}

const NUMEROS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis'];
/** Un número pequeño con letras, como en el resto de la web. */
export const enLetras = (n: number) => NUMEROS[n] ?? String(n);

/** «100 × 40 cm» o «dos lienzos de 60 × 60 cm». */
export function textoMedida(m: Medida, paneles: number): string {
  const base = `${m.ancho} × ${m.alto} cm`;
  return paneles > 1 ? `${enLetras(paneles)} lienzos de ${base}` : base;
}

/** Igual que textoMedida pero con espacios duros, para que no se parta en pantalla. */
export const duro = (t: string) => t.replace(/(\d) × (\d)/g, '$1 × $2').replace(/(\d) cm/g, '$1 cm');
