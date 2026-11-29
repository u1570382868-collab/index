// Avisa a Bing y a los demás buscadores que usan IndexNow de las páginas de la web ya publicada,
// para que pasen a leerlas sin esperar a su siguiente visita. Google no usa IndexNow, se entera por Search Console y por el sitemap.
// Uso: npm run indexnow                  avisa de todas las páginas del sitemap publicado
//      npm run indexnow -- /encargos/    avisa solo de esas páginas
//      npm run indexnow -- --cambios     avisa solo de las páginas que han cambiado desde la publicación anterior
// La clave es el archivo de texto de public/ que se llama igual que lo que lleva dentro. Va publicada, no es un secreto.
//
// Con --cambios compara la huella de cada página publicada con la que quedó apuntada en la publicación anterior
// (src/data/huellas.json del commit anterior). Es lo que usa .github/workflows/indexnow.yml al terminar cada publicación.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { apuntadas, huellaDe } from './huellas.mjs';

const SITIO = 'https://cdelri.art';
// Estas dos variables solo sirven para probar el guion sin avisar a nadie de verdad.
const origen = process.env.INDEXNOW_SITIO ?? SITIO;
const destino = process.env.INDEXNOW_DESTINO ?? 'https://api.indexnow.org/indexnow';
// Cuántas veces espera --cambios a que el dominio enseñe la versión recién publicada, de 20 en 20 segundos.
const ESPERAS = Number(process.env.INDEXNOW_ESPERAS ?? 5);

const PUBLIC = new URL('../public/', import.meta.url);
const clave = readdirSync(PUBLIC)
  .filter((n) => /^[0-9a-f]{32}\.txt$/.test(n))
  .map((n) => n.slice(0, -4))
  .find((k) => readFileSync(new URL(`${k}.txt`, PUBLIC), 'utf8').trim() === k);
if (!clave) {
  console.error('No encuentro la clave de IndexNow en public/. Tiene que haber un archivo de texto que se llame igual que su contenido.');
  process.exit(1);
}

const lee = async (url) => {
  const r = await fetch(url.replace(SITIO, origen));
  if (!r.ok) throw new Error(`${url} responde ${r.status}`);
  return r.text();
};
const direcciones = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const delSitemap = async () => {
  const mapas = direcciones(await lee(`${SITIO}/sitemap-index.xml`));
  return (await Promise.all(mapas.map(async (m) => direcciones(await lee(m))))).flat();
};

/** Las huellas que quedaron apuntadas en la publicación anterior. Si no hay historia, valen las de ahora. */
function huellasAnteriores() {
  try {
    return JSON.parse(execFileSync('git', ['show', 'HEAD^:src/data/huellas.json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
  } catch {
    return apuntadas();
  }
}

/** La huella de cada página publicada, por ruta. */
async function huellasPublicadas() {
  const publicadas = await delSitemap();
  const huellas = new Map();
  // De ocho en ocho, para no pedirlo todo a la vez.
  for (let i = 0; i < publicadas.length; i += 8) {
    await Promise.all(publicadas.slice(i, i + 8).map(async (url) => { huellas.set(new URL(url).pathname, huellaDe(await lee(url))); }));
  }
  return huellas;
}

/** Las páginas publicadas cuya huella no coincide con la anterior, más las que han dejado de existir. */
async function cambiadas() {
  const antes = huellasAnteriores();
  const ahora = apuntadas();
  // Vercel da la publicación por terminada unos segundos antes de que el dominio la enseñe.
  // Por eso se espera a que lo publicado coincida con lo apuntado en esta versión, y solo entonces se compara con la anterior.
  let publicadas = await huellasPublicadas();
  const alDia = () => [...publicadas].every(([ruta, huella]) => ahora[ruta]?.huella === huella);
  for (let intento = 1; intento <= ESPERAS && !alDia(); intento += 1) {
    console.log(`IndexNow: lo publicado todavía no coincide con las huellas apuntadas, espero 20 segundos (${intento} de ${ESPERAS}).`);
    await new Promise((listo) => setTimeout(listo, 20_000));
    publicadas = await huellasPublicadas();
  }
  if (!alDia()) console.log('IndexNow: lo publicado no coincide con src/data/huellas.json. Si has cambiado textos, pasa «npm run huellas» antes de subir. Sigo con lo que hay publicado.');
  const distintas = [...publicadas].filter(([ruta, huella]) => antes[ruta]?.huella !== huella).map(([ruta]) => new URL(ruta, SITIO).href);
  const quitadas = Object.keys(antes).filter((ruta) => !publicadas.has(ruta)).map((ruta) => new URL(ruta, SITIO).href);
  return [...distintas.sort(), ...quitadas];
}

try {
  // Sin la clave publicada el aviso se rechaza, así que se comprueba antes.
  if ((await lee(`${SITIO}/${clave}.txt`)).trim() !== clave) throw new Error('la clave publicada no coincide con la de public/');

  const argumentos = process.argv.slice(2);
  const soloCambios = argumentos.includes('--cambios');
  let urls = argumentos.filter((a) => !a.startsWith('--')).map((ruta) => new URL(ruta, SITIO).href);
  if (soloCambios) urls = await cambiadas();
  else if (!urls.length) urls = await delSitemap();
  urls = [...new Set(urls)].filter((u) => u.startsWith(`${SITIO}/`));
  if (!urls.length) {
    if (soloCambios) { console.log('IndexNow: ninguna página ha cambiado desde la publicación anterior, no hay nada de lo que avisar.'); process.exit(0); }
    throw new Error('no hay ninguna página de la que avisar');
  }

  const r = await fetch(destino, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITIO).host, key: clave, keyLocation: `${SITIO}/${clave}.txt`, urlList: urls }),
  });
  if (r.status === 200 || r.status === 202) {
    console.log(`IndexNow: aviso enviado de ${urls.length} ${urls.length === 1 ? 'página' : 'páginas'} (respuesta ${r.status}).`);
    for (const u of urls.slice(0, 30)) console.log(`  ${new URL(u).pathname}`);
    if (urls.length > 30) console.log(`  y ${urls.length - 30} más`);
  } else {
    const motivo = { 400: 'el aviso está mal formado', 403: 'la clave no vale o no está publicada', 422: 'alguna dirección no es de esta web', 429: 'demasiados avisos seguidos, hay que esperar' }[r.status];
    throw new Error(`respuesta ${r.status}${motivo ? `, ${motivo}` : ''}`);
  }
} catch (e) {
  console.error(`IndexNow: no se ha podido avisar, ${e.message}.`);
  process.exit(1);
}
