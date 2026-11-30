// Textos que Carmen escribe desde el panel (Pages CMS). Son texto llano con dos reglas.
//   - Cada línea es un párrafo. Da igual dejar una línea en blanco entre medias o no.
//   - Un enlace se escribe [lo que se lee](/ruta/) o [lo que se lee](https://…). Si la dirección no empieza
//     por /, https://, http://, mailto: o #, se deja como texto, con sus corchetes, para no publicar un enlace roto.
// No se pasa HTML a la página: cada trozo lo escribe Astro, que escapa lo que haga falta.

export interface Trozo { texto: string; href?: string; externo?: boolean }

const ENLACE = /\[([^\]\n]+)\]\(([^)\s]+)\)/g;
const SEGURO = /^(\/|#|https?:\/\/|mailto:)/;

/** Una línea partida en texto y enlaces. */
export function trozos(linea: string): Trozo[] {
  const salida: Trozo[] = [];
  let desde = 0;
  for (const m of linea.matchAll(ENLACE)) {
    const [entero, texto, href] = m;
    if (!SEGURO.test(href)) continue;
    if (m.index! > desde) salida.push({ texto: linea.slice(desde, m.index) });
    salida.push({ texto, href, externo: /^https?:\/\//.test(href) });
    desde = m.index! + entero.length;
  }
  if (desde < linea.length) salida.push({ texto: linea.slice(desde) });
  return salida;
}

/** Los párrafos de un texto, cada uno ya partido en trozos. Las líneas vacías no cuentan. */
export function parrafos(texto: string | null | undefined): Trozo[][] {
  return (texto ?? '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map(trozos);
}

/** El texto sin la marca de los enlaces, para donde no caben, como las guías para asistentes o una descripción. */
export const sinEnlaces = (texto: string) => texto.replace(ENLACE, (entero, t, href) => (SEGURO.test(href) ? t : entero));
