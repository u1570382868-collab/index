// El día en que cambió por última vez cada página, tal como lo apunta «npm run huellas» en src/data/huellas.json.
// Lo usan los datos estructurados (dateModified) y las dos guías en texto, para que un buscador o un asistente sepa de cuándo es lo que lee.
import apuntes from '../data/huellas.json';
import { fechaNota } from './diario';

const APUNTES = apuntes as Record<string, { huella: string; fecha: string }>;

/** El día en que cambió la página, como 2026-11-29. Una página nueva no lo tiene hasta que se apunta. */
export const cambio = (ruta: string): string | undefined => APUNTES[ruta]?.fecha;

/** El último día en que cambió algo en la web, como 2026-11-29. */
export const ultimoCambio: string = Object.values(APUNTES).map((a) => a.fecha).sort().at(-1) ?? '';

/** Frase para las guías en texto: “La web se actualizó por última vez el 29 de noviembre de 2026.” */
export const fraseUltimoCambio: string = ultimoCambio ? `La web se actualizó por última vez el ${fechaNota(ultimoCambio)}.` : '';
