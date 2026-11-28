// Subastas: un cuadro, un precio de salida y una fecha de cierre. Se puja por WhatsApp.
// Cada subasta es un archivo en src/content/subastas/. Las pujas se apuntan a mano en ese archivo.
import { VISTA_PREVIA, wa } from './site';
import { obraPorSlug, type Obra } from './obras';

export type Fase = 'proxima' | 'abierta' | 'cerrada';
export interface Puja { importe: number; paleta: number; hora: string }
export interface Subasta {
  slug: string;
  codigo: string;
  obra: Obra;
  salida: number;
  incremento: number;
  abre: string;
  cierra: string;
  entrega: string | null;
  pago: string | null;
  nota: string | null;
  /** De la más alta a la más baja. */
  pujas: Puja[];
  actualizado: string | null;
  adjudicada: { importe: number; paleta: number } | null;
  publicada: boolean;
  ejemplo: boolean;
}

/** El momento en que se construye la web. En el navegador, la fase se vuelve a calcular con la hora real. */
export const AHORA = Date.now();

type Bruto = Record<string, any>;
const archivos = import.meta.glob<Bruto>('/src/content/subastas/*.json', { eager: true, import: 'default' });

// En la vista previa se añaden tres subastas de ejemplo para ver cómo queda cada fase. No salen nunca en la web publicada.
const DIA = 86_400_000;
const enDias = (dias: number, horaUtc: number) => {
  const d = new Date(AHORA + dias * DIA);
  d.setUTCHours(horaUtc, 0, 0, 0);
  return d.toISOString();
};
const haceHoras = (h: number) => new Date(AHORA - h * 3_600_000).toISOString();
const condiciones = {
  entrega: 'De ejemplo, entrega en mano en Madrid o envío a la península, que se suma al precio.',
  pago: 'De ejemplo, Bizum o transferencia en los tres días siguientes al cierre.',
};
const ejemplos: Record<string, Bruto> = VISTA_PREVIA ? {
  'ejemplo-abierta': {
    codigo: 'S-EJEMPLO-1', obra: 'horizonte-rojizo', salida: 150, incremento: 10, abre: enDias(-2, 9), cierra: enDias(3, 20), ...condiciones,
    pujas: [
      { importe: 150, paleta: 1, hora: haceHoras(40) }, { importe: 160, paleta: 2, hora: haceHoras(31) },
      { importe: 180, paleta: 1, hora: haceHoras(20) }, { importe: 190, paleta: 3, hora: haceHoras(6) },
    ],
    actualizado: haceHoras(5), ejemplo: true,
  },
  'ejemplo-proxima': {
    codigo: 'S-EJEMPLO-2', obra: 'reflejos-del-atardecer', salida: 250, incremento: 20, abre: enDias(6, 9), cierra: enDias(13, 20), ...condiciones, ejemplo: true,
  },
  'ejemplo-cerrada': {
    codigo: 'S-EJEMPLO-0', obra: 'cdr-2024-04', salida: 60, incremento: 5, abre: enDias(-20, 9), cierra: enDias(-13, 20), ...condiciones,
    pujas: [{ importe: 60, paleta: 1, hora: enDias(-19, 11) }, { importe: 75, paleta: 2, hora: enDias(-15, 18) }, { importe: 90, paleta: 1, hora: enDias(-13, 19) }],
    adjudicada: { importe: 90, paleta: 1 }, ejemplo: true,
  },
} : {};

const falta = (slug: string, que: string): never => { throw new Error(`Subasta “${slug}”: ${que}`); };

function monta(slug: string, d: Bruto): Subasta {
  const obra = obraPorSlug(d.obra) ?? falta(slug, `no existe la obra “${d.obra}” en src/content/obras`);
  for (const campo of ['codigo', 'salida', 'incremento', 'abre', 'cierra']) if (d[campo] === undefined || d[campo] === null) falta(slug, `falta “${campo}”`);
  if (Number.isNaN(Date.parse(d.abre)) || Number.isNaN(Date.parse(d.cierra))) falta(slug, 'las fechas van así: 2026-12-08T21:00:00+01:00');
  if (Date.parse(d.cierra) <= Date.parse(d.abre)) falta(slug, 'el cierre tiene que ser posterior a la apertura');
  if (!(d.salida > 0) || !(d.incremento > 0)) falta(slug, 'el precio de salida y el incremento tienen que ser mayores que cero');
  const pujas: Puja[] = [...(d.pujas ?? [])].sort((a: Puja, b: Puja) => b.importe - a.importe || Date.parse(a.hora) - Date.parse(b.hora));
  return {
    slug, codigo: d.codigo, obra, salida: d.salida, incremento: d.incremento, abre: d.abre, cierra: d.cierra,
    entrega: d.entrega ?? null, pago: d.pago ?? null, nota: d.nota ?? null,
    pujas, actualizado: d.actualizado ?? null, adjudicada: d.adjudicada ?? null,
    publicada: !!d.publicada, ejemplo: !!d.ejemplo,
  };
}

export const faseDe = (s: Subasta, t = AHORA): Fase => (t < Date.parse(s.abre) ? 'proxima' : t < Date.parse(s.cierra) ? 'abierta' : 'cerrada');

const todas: Subasta[] = [
  ...Object.entries(archivos).map(([ruta, d]) => monta(ruta.split('/').pop()!.replace('.json', ''), d)),
  ...Object.entries(ejemplos).map(([slug, d]) => monta(slug, d)),
];

/** En la web publicada solo salen las subastas con "publicada": true. */
export const subastas = todas.filter((s) => VISTA_PREVIA || s.publicada);

/** Las que no han cerrado: primero las abiertas, por orden de cierre, y después las próximas. */
export const vivas = subastas
  .filter((s) => faseDe(s) !== 'cerrada')
  .sort((a, b) => (faseDe(a) === faseDe(b) ? Date.parse(a.abre) - Date.parse(b.abre) || Date.parse(a.cierra) - Date.parse(b.cierra) : faseDe(a) === 'abierta' ? -1 : 1));
export const cerradas = subastas.filter((s) => faseDe(s) === 'cerrada').sort((a, b) => Date.parse(b.cierra) - Date.parse(a.cierra));
export const subastaViva = (obraSlug: string) => vivas.find((s) => s.obra.slug === obraSlug);

export const masAlta = (s: Subasta): Puja | null => s.pujas[0] ?? null;
/** Lo mínimo que vale la siguiente puja. */
export const minima = (s: Subasta) => (s.pujas.length ? s.pujas[0].importe + s.incremento : s.salida);
export const euros = (n: number) => `${n.toLocaleString('es-ES')} €`;
export const cuantasPujas = (s: Subasta) => (s.pujas.length === 1 ? '1 puja' : `${s.pujas.length} pujas`);

const partes = (iso: string, opciones: Intl.DateTimeFormatOptions) =>
  Object.fromEntries(new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hourCycle: 'h23', ...opciones }).formatToParts(new Date(iso)).map((p) => [p.type, p.value]));

/** “domingo 8 de diciembre a las 21:00”, siempre en hora de Madrid. */
export function cuando(iso: string): string {
  const p = partes(iso, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  return `${p.weekday} ${p.day} de ${p.month} a las ${p.hour}:${p.minute}`;
}
/** El día y la hora por separado, para que la hora no se parta al cambiar de línea. */
export function cuandoPartes(iso: string): { dia: string; hora: string } {
  const p = partes(iso, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  return { dia: `${p.weekday} ${p.day} de ${p.month}`, hora: `${p.hour}:${p.minute}` };
}
/** “8 de diciembre de 2026”. */
export function dia(iso: string): string {
  const p = partes(iso, { day: 'numeric', month: 'long', year: 'numeric' });
  return `${p.day} de ${p.month} de ${p.year}`;
}
/** “8 dic, 18:22”. */
export function cuandoCorto(iso: string): string {
  const p = partes(iso, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  return `${p.day} ${String(p.month).replace('.', '')}, ${p.hour}:${p.minute}`;
}

const nombre = (s: Subasta) => `“${s.obra.titulo}” (${s.obra.referencia})`;
/** Mensaje de puja: el navegador cambia {importe} por lo que escribe quien puja. */
export const plantillaPuja = (s: Subasta) => `Hola Carmen, pujo {importe} € por ${nombre(s)}. Subasta ${s.codigo}.`;
export const enlacePuja = (s: Subasta) => wa(`Hola Carmen, quiero pujar por ${nombre(s)}. Subasta ${s.codigo}. Mi puja: … €`);
export const enlaceAvisoApertura = (s: Subasta) => wa(`Hola Carmen, avísame cuando abra la subasta de “${s.obra.titulo}”.`);
