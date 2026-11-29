// Subastas: un cuadro, un precio de salida y una fecha de cierre. Se puja por WhatsApp.
// Cada subasta es un archivo en src/content/subastas/. Las pujas se apuntan con «npm run subasta» (scripts/subasta.mjs).
//
// El método, en corto:
//  - Cada puja sube como mínimo lo que marca la escala (ESCALA), salvo que la subasta fije un incremento propio.
//  - Cierre con prórroga: si entra una puja en los últimos minutos (PRORROGA_MIN), el cierre pasa a esa hora más la prórroga.
//    El cierre que vale (cierreEfectivo) se calcula con las pujas apuntadas, así que no hay que tocar la fecha a mano.
//  - Al pasar el cierre, la subasta queda «cerrando» hasta que Carmen confirma el resultado con «npm run subasta -- cerrar».
//  - Las pujas máximas no se guardan en ningún sitio: el repositorio es público. Ver «maximas» en scripts/subasta.mjs.
// scripts/subasta.mjs repite la escala y la prórroga. Si se cambian aquí, hay que cambiarlas allí.
import { VISTA_PREVIA, wa } from './site';
import { obraPorSlug, type Obra } from './obras';

export type Fase = 'proxima' | 'abierta' | 'cerrando' | 'cerrada';
export interface Puja { importe: number; paleta: number; hora: string }

/** Minutos que se alarga el cierre cuando entra una puja al final. */
export const PRORROGA_MIN = 10;
const PRORROGA = PRORROGA_MIN * 60_000;
/** Si nadie confirma el resultado, la página da la subasta por cerrada pasado este tiempo desde el cierre. */
const MARGEN_CONFIRMAR = 24 * 3_600_000;
/** Cuánto sube cada puja según el precio al que va. «hasta» no se incluye. */
export const ESCALA = [
  { hasta: 100, sube: 5 },
  { hasta: 300, sube: 10 },
  { hasta: 1000, sube: 20 },
  { hasta: Infinity, sube: 50 },
];

export interface Subasta {
  slug: string;
  codigo: string;
  obra: Obra;
  salida: number;
  /** Un número si la subasta fija su propio incremento, o null si va por la escala. */
  incremento: number | null;
  abre: string;
  /** El cierre previsto. El que vale es cierreEfectivo(s), que suma las prórrogas. */
  cierra: string;
  entrega: string | null;
  pago: string | null;
  nota: string | null;
  /** De la más alta a la más baja. */
  pujas: Puja[];
  actualizado: string | null;
  adjudicada: { importe: number; paleta: number } | null;
  /** Terminó sin venta (sin pujas, o nadie pagó) y Carmen lo ha confirmado. */
  desierta: boolean;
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
const haceMin = (m: number) => new Date(AHORA - m * 60_000).toISOString();
/** Una hora redonda de hace un rato, para el ejemplo de subasta en el cierre. */
const cierreReciente = () => { const d = new Date(AHORA - 30 * 60_000); d.setUTCSeconds(0, 0); return d.toISOString(); };
const conMin = (iso: string, m: number) => new Date(Date.parse(iso) + m * 60_000).toISOString();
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
    codigo: 'S-EJEMPLO-2', obra: 'reflejos-del-atardecer', salida: 250, abre: enDias(6, 9), cierra: enDias(13, 20), ...condiciones, ejemplo: true,
  },
  // Pasó el cierre hace media hora y falta confirmar el resultado.
  'ejemplo-cerrando': {
    codigo: 'S-EJEMPLO-3', obra: 'cielo-abierto', salida: 200, abre: enDias(-6, 9), cierra: cierreReciente(), ...condiciones,
    pujas: [{ importe: 200, paleta: 1, hora: haceHoras(60) }, { importe: 210, paleta: 2, hora: haceHoras(30) }, { importe: 220, paleta: 1, hora: haceMin(50) }],
    actualizado: haceMin(45), ejemplo: true,
  },
  // Cerró con prórroga: la última puja entró cinco minutos antes del cierre y lo alargó diez.
  'ejemplo-cerrada': {
    codigo: 'S-EJEMPLO-0', obra: 'cdr-2024-04', salida: 60, abre: enDias(-20, 9), cierra: enDias(-13, 20), ...condiciones,
    pujas: [{ importe: 60, paleta: 1, hora: enDias(-19, 11) }, { importe: 75, paleta: 2, hora: enDias(-15, 18) }, { importe: 85, paleta: 1, hora: conMin(enDias(-13, 20), -5) }],
    adjudicada: { importe: 85, paleta: 1 }, ejemplo: true,
  },
} : {};

const falta = (slug: string, que: string): never => { throw new Error(`Subasta “${slug}”: ${que}`); };

function monta(slug: string, d: Bruto): Subasta {
  const obra = obraPorSlug(d.obra) ?? falta(slug, `no existe la obra “${d.obra}” en src/content/obras`);
  for (const campo of ['codigo', 'salida', 'abre', 'cierra']) if (d[campo] === undefined || d[campo] === null) falta(slug, `falta “${campo}”`);
  if (Number.isNaN(Date.parse(d.abre)) || Number.isNaN(Date.parse(d.cierra))) falta(slug, 'las fechas van así: 2026-12-08T21:00:00+01:00');
  if (Date.parse(d.cierra) <= Date.parse(d.abre)) falta(slug, 'el cierre tiene que ser posterior a la apertura');
  if (!(d.salida > 0)) falta(slug, 'el precio de salida tiene que ser mayor que cero');
  const incremento = d.incremento === undefined || d.incremento === null || d.incremento === 'escala' ? null : Number(d.incremento);
  if (incremento !== null && !(incremento > 0)) falta(slug, 'el incremento tiene que ser un número mayor que cero, o «escala»');
  const pujas: Puja[] = [...(d.pujas ?? [])].sort((a: Puja, b: Puja) => b.importe - a.importe || Date.parse(a.hora) - Date.parse(b.hora));
  return {
    slug, codigo: d.codigo, obra, salida: d.salida, incremento, abre: d.abre, cierra: d.cierra,
    entrega: d.entrega ?? null, pago: d.pago ?? null, nota: d.nota ?? null,
    pujas, actualizado: d.actualizado ?? null, adjudicada: d.adjudicada ?? null, desierta: !!d.desierta,
    publicada: !!d.publicada, ejemplo: !!d.ejemplo,
  };
}

/** El cierre que vale: el previsto, alargado por cada puja que entró en los últimos minutos. */
export function cierreEfectivo(s: Subasta): string {
  let fin = Date.parse(s.cierra);
  for (const p of [...s.pujas].sort((a, b) => Date.parse(a.hora) - Date.parse(b.hora))) {
    const t = Date.parse(p.hora);
    if (t < fin && t >= fin - PRORROGA) fin = t + PRORROGA;
  }
  // Si Carmen la cerró antes de hora, cuenta la hora a la que la cerró.
  if ((s.adjudicada || s.desierta) && s.actualizado && Date.parse(s.actualizado) < fin) fin = Date.parse(s.actualizado);
  return new Date(fin).toISOString();
}
/** Si el cierre se ha alargado por pujas de última hora. */
export const alargada = (s: Subasta) => Date.parse(cierreEfectivo(s)) > Date.parse(s.cierra);
/** Carmen ha confirmado el resultado, con venta o sin ella. */
export const confirmada = (s: Subasta) => !!s.adjudicada || s.desierta;

export function faseDe(s: Subasta, t = AHORA): Fase {
  const fin = Date.parse(cierreEfectivo(s));
  // Con el resultado confirmado está cerrada aunque Carmen la haya cerrado antes de hora.
  if (confirmada(s)) return 'cerrada';
  if (t < Date.parse(s.abre)) return 'proxima';
  if (t < fin) return 'abierta';
  return confirmada(s) || t >= fin + MARGEN_CONFIRMAR ? 'cerrada' : 'cerrando';
}

/** Los atributos que leen los estilos y el guion de subastas para enseñar cada fase con la hora real. */
export const atributos = (s: Subasta) => ({
  'data-subasta': '', 'data-abre': s.abre, 'data-cierra': cierreEfectivo(s), 'data-fase': faseDe(s),
  ...(confirmada(s) ? { 'data-confirmada': '' } : {}),
});

const todas: Subasta[] = [
  ...Object.entries(archivos).map(([ruta, d]) => monta(ruta.split('/').pop()!.replace('.json', ''), d)),
  ...Object.entries(ejemplos).map(([slug, d]) => monta(slug, d)),
];

/** En la web publicada solo salen las subastas con "publicada": true. */
export const subastas = todas.filter((s) => VISTA_PREVIA || s.publicada);

/** Las que no han cerrado: primero las abiertas, después las que están en el cierre y al final las próximas. */
const ORDEN: Record<Fase, number> = { abierta: 0, cerrando: 1, proxima: 2, cerrada: 3 };
export const vivas = subastas
  .filter((s) => faseDe(s) !== 'cerrada')
  .sort((a, b) => ORDEN[faseDe(a)] - ORDEN[faseDe(b)] || Date.parse(a.abre) - Date.parse(b.abre) || Date.parse(cierreEfectivo(a)) - Date.parse(cierreEfectivo(b)));
export const cerradas = subastas.filter((s) => faseDe(s) === 'cerrada').sort((a, b) => Date.parse(cierreEfectivo(b)) - Date.parse(cierreEfectivo(a)));
export const subastaViva = (obraSlug: string) => vivas.find((s) => s.obra.slug === obraSlug);

export const masAlta = (s: Subasta): Puja | null => s.pujas[0] ?? null;
/** Cuánto hay que subir sobre un precio: el incremento propio de la subasta o el que marca la escala. */
export const paso = (s: Subasta, precio: number) => s.incremento ?? ESCALA.find((e) => precio < e.hasta)!.sube;
/** Lo mínimo que vale la siguiente puja. */
export const minima = (s: Subasta) => (s.pujas.length ? s.pujas[0].importe + paso(s, s.pujas[0].importe) : s.salida);
/** La escala dicha en una frase, «5 € hasta 100 €, 10 € hasta 300 €…». */
export const escalaEnFrase = () => ESCALA.map((e, i) => (e.hasta === Infinity ? `${e.sube} € desde ${euros(ESCALA[i - 1].hasta)}` : `${e.sube} € mientras va por debajo de ${euros(e.hasta)}`));
export const euros = (n: number) => `${n.toLocaleString('es-ES')} €`;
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
/** Mensaje de puja máxima: Carmen puja por esa persona solo lo justo para ir ganando, hasta ese importe. */
export const plantillaMaxima = (s: Subasta) => `Hola Carmen, te dejo una puja máxima de {importe} € por ${nombre(s)}. Subasta ${s.codigo}. Puja por mí solo lo justo para ir ganando.`;
export const enlacePuja = (s: Subasta) => wa(`Hola Carmen, quiero pujar por ${nombre(s)}. Subasta ${s.codigo}. Mi puja: … €`);
export const enlaceAvisoApertura = (s: Subasta) => wa(`Hola Carmen, avísame cuando abra la subasta de “${s.obra.titulo}”.`);
