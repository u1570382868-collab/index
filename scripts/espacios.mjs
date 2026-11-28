// Une con espacios duros lo que no debe partirse entre dos líneas: las medidas («60 × 60 cm»), los importes («190 €») y el teléfono.
// Se aplica al terminar de construir la web y solo al texto que se lee, así que al escribir no hay que acordarse de nada:
// se escribe con espacios normales y la página sale bien.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DURO = ' ';

/** Un texto con las medidas, los importes y el teléfono unidos por espacios duros. */
export const unir = (texto) => texto
  .replace(/(\d) × (?=\d)/g, `$1${DURO}×${DURO}`)
  .replace(/(\d) (?=(?:cm|mm|m|€|%)(?![\p{L}\p{N}]))/gu, `$1${DURO}`)
  .replace(/\+34(?: \d{2,3}){4}(?!\d)/g, (telefono) => telefono.replaceAll(' ', DURO));

// Dentro de estas etiquetas no hay texto de lectura, o es texto que tiene que quedarse como está.
const INTACTAS = new Set(['script', 'style', 'title', 'textarea', 'pre', 'code', 'svg']);
// Un comentario, una etiqueta (con sus atributos entre comillas), un trozo de texto o un «<» suelto.
const TROZO = /<!--[\s\S]*?-->|<\/?([a-zA-Z][\w:-]*)(?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+|</g;

/** Lo mismo sobre una página entera: cambia el texto que hay entre las etiquetas y deja en paz las etiquetas y sus atributos. */
export function unirEnHtml(html) {
  let dentro = null;
  return html.replace(TROZO, (trozo, etiqueta) => {
    if (etiqueta) {
      const nombre = etiqueta.toLowerCase();
      if (dentro) { if (trozo.startsWith('</') && nombre === dentro) dentro = null; }
      else if (INTACTAS.has(nombre) && !trozo.startsWith('</') && !trozo.endsWith('/>')) dentro = nombre;
      return trozo;
    }
    return dentro || trozo.startsWith('<') ? trozo : unir(trozo);
  });
}

const cuenta = (texto) => texto.split(DURO).length - 1;

/** Integración de Astro: repasa las páginas al acabar la construcción. */
export default function espacios() {
  return {
    name: 'espacios-duros',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const raiz = fileURLToPath(dir);
        let paginas = 0, uniones = 0;
        for (const nombre of await readdir(raiz, { recursive: true })) {
          if (!nombre.endsWith('.html')) continue;
          const ruta = join(raiz, nombre);
          const antes = await readFile(ruta, 'utf8');
          const despues = unirEnHtml(antes);
          if (despues === antes) continue;
          // Solo pueden haber cambiado espacios normales por espacios duros. Si cambia otra cosa, es mejor parar que publicar una página rota.
          if (despues.replaceAll(DURO, ' ') !== antes.replaceAll(DURO, ' ')) throw new Error(`espacios: ${nombre} ha cambiado más de la cuenta`);
          await writeFile(ruta, despues);
          paginas += 1;
          uniones += cuenta(despues) - cuenta(antes);
        }
        logger.info(`${uniones} espacios duros en ${paginas} páginas`);
      },
    },
  };
}
