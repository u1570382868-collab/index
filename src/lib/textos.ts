// Los textos que Carmen cambia ella misma desde el panel (Pages CMS, configurado en .pages.yml).
// Viven en src/content/textos/, uno por página, y se pintan con parrafos() de src/lib/texto.ts.
// Si falta uno, la web no se construye y Vercel sigue enseñando la versión anterior. El panel no deja guardar un campo vacío.
import portadaJson from '../content/textos/portada.json';
import sobreCarmenJson from '../content/textos/sobre-carmen.json';

function comprueba<T>(archivo: string, datos: T, campos: string[]): T {
  for (const campo of campos) {
    const valor = campo.split('.').reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), datos);
    if (typeof valor !== 'string' || !valor.trim()) {
      throw new Error(`Falta el texto “${campo}” en src/content/textos/${archivo}.json. Se escribe desde el panel de textos.`);
    }
  }
  return datos;
}

export const portada = comprueba('portada', portadaJson, ['frase', 'presentacion']);

export const sobreCarmen = comprueba('sobre-carmen', sobreCarmenJson, [
  'entradilla',
  'comienzos.titulo', 'comienzos.texto',
  'loQuePinto.titulo', 'loQuePinto.texto',
  'arquitecta.titulo', 'arquitecta.texto',
  'comoPinto.titulo', 'comoPinto.antesDeLaFirma', 'comoPinto.despuesDeLaFirma',
  'cita.frase', 'cita.nota',
  'talleres.titulo', 'talleres.texto',
  'dondeEncontrarme.titulo', 'dondeEncontrarme.texto',
]);
