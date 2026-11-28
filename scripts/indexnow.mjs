// Avisa a Bing y a los demás buscadores que usan IndexNow de las páginas de la web ya publicada,
// para que pasen a leerlas sin esperar a su siguiente visita. Google no usa IndexNow, se entera por Search Console y por el sitemap.
// Uso: npm run indexnow                  avisa de todas las páginas del sitemap publicado
//      npm run indexnow -- /encargos/    avisa solo de esas páginas
// La clave es el archivo de texto de public/ que se llama igual que lo que lleva dentro. Va publicada, no es un secreto.
import { readdirSync, readFileSync } from 'node:fs';

const SITIO = 'https://cdelri.art';
// Estas dos variables solo sirven para probar el guion sin avisar a nadie de verdad.
const origen = process.env.INDEXNOW_SITIO ?? SITIO;
const destino = process.env.INDEXNOW_DESTINO ?? 'https://api.indexnow.org/indexnow';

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

try {
  // Sin la clave publicada el aviso se rechaza, así que se comprueba antes.
  if ((await lee(`${SITIO}/${clave}.txt`)).trim() !== clave) throw new Error('la clave publicada no coincide con la de public/');

  let urls = process.argv.slice(2).map((ruta) => new URL(ruta, SITIO).href);
  if (!urls.length) {
    const mapas = direcciones(await lee(`${SITIO}/sitemap-index.xml`));
    urls = (await Promise.all(mapas.map(async (m) => direcciones(await lee(m))))).flat();
  }
  urls = [...new Set(urls)].filter((u) => u.startsWith(`${SITIO}/`));
  if (!urls.length) throw new Error('no hay ninguna página de la que avisar');

  const r = await fetch(destino, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITIO).host, key: clave, keyLocation: `${SITIO}/${clave}.txt`, urlList: urls }),
  });
  if (r.status === 200 || r.status === 202) {
    console.log(`IndexNow: aviso enviado de ${urls.length} ${urls.length === 1 ? 'página' : 'páginas'} (respuesta ${r.status}).`);
  } else {
    const motivo = { 400: 'el aviso está mal formado', 403: 'la clave no vale o no está publicada', 422: 'alguna dirección no es de esta web', 429: 'demasiados avisos seguidos, hay que esperar' }[r.status];
    throw new Error(`respuesta ${r.status}${motivo ? `, ${motivo}` : ''}`);
  }
} catch (e) {
  console.error(`IndexNow: no se ha podido avisar, ${e.message}.`);
  process.exit(1);
}
