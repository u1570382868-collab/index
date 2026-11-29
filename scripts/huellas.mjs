// La huella de cada página y el día en que cambió por última vez.
//
// Una huella es un resumen corto de lo que dice una página: su título, su descripción, el texto del contenido y los textos
// alternativos de sus fotos. Si la huella cambia, la página ha cambiado. Con eso la web hace dos cosas sin que nadie tenga que apuntar nada:
//   - el sitemap dice a los buscadores qué día cambió cada página (lastmod), y
//   - al publicar se avisa a Bing solo de las páginas que han cambiado (scripts/indexnow.mjs).
//
// Uso: npm run build && npm run huellas     apunta en src/data/huellas.json las páginas que han cambiado
//      npm run huellas -- ruta/a/dist       lo mismo, leyendo otra carpeta
// Hay que pasarlo sobre la web publicada (VISTA_PREVIA=0), no sobre la vista previa, que lleva notas que no se publican.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ARCHIVO = new URL('../src/data/huellas.json', import.meta.url);

const sinEtiquetas = (html) => html
  .replace(/<(script|style|svg|template|noscript)\b[\s\S]*?<\/\1>/g, ' ')
  .replace(/<[^>]+>/g, ' ');
const limpio = (texto) => texto.replace(/&nbsp;|\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

/** La huella de una página: 16 caracteres que cambian si cambia lo que dice. No depende de la cabecera, del pie ni de los nombres de los archivos. */
export function huellaDe(html) {
  const titulo = (html.match(/<title>([\s\S]*?)<\/title>/) ?? [])[1] ?? '';
  const descripcion = (html.match(/<meta name="description" content="([^"]*)"/) ?? [])[1] ?? '';
  const contenido = (html.match(/<main\b[^>]*>([\s\S]*)<\/main>/) ?? [])[1] ?? html;
  const fotos = [...contenido.matchAll(/<img\b[^>]*\balt="([^"]*)"/g)].map((m) => m[1]).join('|');
  const todo = [titulo, descripcion, sinEtiquetas(contenido), fotos].map(limpio).join('\n');
  return createHash('sha256').update(todo).digest('hex').slice(0, 16);
}

/** Las páginas de una web construida, como ruta y HTML. Deja fuera la página de error y el archivo de verificación de Google. */
export function paginasDe(carpeta) {
  const paginas = [];
  const anda = (dir, ruta) => {
    for (const nombre of readdirSync(dir).sort()) {
      const sitio = join(dir, nombre);
      if (statSync(sitio).isDirectory()) anda(sitio, `${ruta}${nombre}/`);
      else if (nombre === 'index.html') paginas.push({ ruta, html: readFileSync(sitio, 'utf8') });
    }
  };
  anda(carpeta, '/');
  return paginas;
}

export const esVistaPrevia = (html) => html.includes('class="aviso-previa"');
// El día va en hora universal y no en la de Madrid. El sitemap lo escribe como la medianoche de ese día en hora universal,
// y con la fecha de Madrid una publicación de madrugada saldría con una hora que todavía no ha llegado, que es justo lo que hace que un buscador deje de fiarse de la fecha.
export const hoy = () => new Date().toISOString().slice(0, 10);
/** Lo apuntado hasta ahora: { "/ruta/": { "huella": "…", "fecha": "2026-11-29" } }. */
export const apuntadas = () => (existsSync(ARCHIVO) ? JSON.parse(readFileSync(ARCHIVO, 'utf8')) : {});

// El día de cada página, calculado al construir. Lo lee el sitemap desde astro.config.mjs.
const FECHAS = new Map();
export const fechaDe = (ruta) => FECHAS.get(ruta);

/** Integración de Astro. Va antes que la del sitemap, para que las fechas estén listas cuando se escribe. */
export default function huellas() {
  return {
    name: 'huellas',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const paginas = paginasDe(fileURLToPath(dir));
        const antes = apuntadas();
        // En la vista previa no se compara, porque sus páginas llevan notas que no se publican.
        const previa = paginas.some((p) => esVistaPrevia(p.html));
        let sinApuntar = 0;
        for (const p of paginas) {
          const apunte = antes[p.ruta];
          const igual = previa || apunte?.huella === huellaDe(p.html);
          if (!igual) sinApuntar += 1;
          FECHAS.set(p.ruta, igual && apunte ? apunte.fecha : hoy());
        }
        // No es un error: el sitemap les pone la fecha de hoy. Pero conviene dejarlo apuntado para que la fecha no se mueva en la siguiente publicación.
        if (sinApuntar) logger.warn(`${sinApuntar} páginas han cambiado y no están apuntadas. Pasa «npm run huellas» y sube src/data/huellas.json.`);
      },
    },
  };
}

// --- npm run huellas ---
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const carpeta = process.argv[2] ?? fileURLToPath(new URL('../dist/', import.meta.url));
  if (!existsSync(carpeta)) { console.error(`No encuentro ${carpeta}. Primero: VISTA_PREVIA=0 npm run build`); process.exit(1); }
  const paginas = paginasDe(carpeta);
  if (paginas.some((p) => esVistaPrevia(p.html))) {
    console.error('Esa carpeta es la vista previa. Las huellas se apuntan sobre la web publicada: VISTA_PREVIA=0 npm run build');
    process.exit(1);
  }
  const antes = apuntadas();
  const despues = {};
  const nuevas = [], cambiadas = [];
  for (const p of paginas) {
    const huella = huellaDe(p.html);
    const apunte = antes[p.ruta];
    if (apunte?.huella === huella) { despues[p.ruta] = apunte; continue; }
    (apunte ? cambiadas : nuevas).push(p.ruta);
    despues[p.ruta] = { huella, fecha: hoy() };
  }
  const quitadas = Object.keys(antes).filter((ruta) => !(ruta in despues));
  writeFileSync(ARCHIVO, `${JSON.stringify(despues, null, 1)}\n`);
  console.log(`Huellas: ${paginas.length} páginas. ${nuevas.length} nuevas, ${cambiadas.length} cambiadas, ${quitadas.length} quitadas.`);
  for (const ruta of [...nuevas, ...cambiadas].slice(0, 40)) console.log(`  ${ruta}`);
  if (nuevas.length + cambiadas.length > 40) console.log(`  y ${nuevas.length + cambiadas.length - 40} más`);
}
