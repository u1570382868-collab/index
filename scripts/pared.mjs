// Endereza cada lienzo de una foto de su ficha para la herramienta «En tu pared».
// Lee las cuatro esquinas de cada lienzo en src/content/pared.json y escribe src/assets/pared/<obra>-<n>.jpg,
// recto, sin el fondo y con la proporción de sus medidas, para colgarlo a escala sobre la foto de una pared.
// Uso: npm run pared              (todas las obras de pared.json)
//      npm run pared -- <obra>     (solo una)
import { mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import sharp from 'sharp';

const raiz = new URL('../', import.meta.url).pathname;
const PARED = JSON.parse(readFileSync(`${raiz}src/content/pared.json`, 'utf8'));
const SALIDA = `${raiz}src/assets/pared/`;
const MAXIMO = 1200; // lado largo de cada lienzo, en píxeles

/** Matriz que lleva cada punto del rectángulo de salida (0,0)-(W,H) a su sitio en la foto. */
function homografia(W, H, q) {
  const origen = [[0, 0], [W, 0], [W, H], [0, H]];
  const A = [];
  const b = [];
  origen.forEach(([u, v], i) => {
    const [x, y] = q[i];
    A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]); b.push(x);
    A.push([0, 0, 0, u, v, 1, -u * y, -v * y]); b.push(y);
  });
  // Eliminación de Gauss con pivote parcial.
  const n = 8;
  const M = A.map((fila, i) => [...fila, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let f = c + 1; f < n; f++) if (Math.abs(M[f][c]) > Math.abs(M[p][c])) p = f;
    [M[c], M[p]] = [M[p], M[c]];
    for (let f = c + 1; f < n; f++) {
      const k = M[f][c] / M[c][c];
      for (let j = c; j <= n; j++) M[f][j] -= k * M[c][j];
    }
  }
  const h = new Array(n).fill(0);
  for (let f = n - 1; f >= 0; f--) {
    let s = M[f][n];
    for (let j = f + 1; j < n; j++) s -= M[f][j] * h[j];
    h[f] = s / M[f][f];
  }
  return [...h, 1];
}

const lado = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

async function endereza(slug) {
  const { foto, lienzos } = PARED[slug];
  const ficha = JSON.parse(readFileSync(`${raiz}src/content/obras/${slug}.json`, 'utf8'));
  const m = ficha.medidas;
  if (!m) throw new Error(`${slug}: la ficha no tiene medidas`);
  if (lienzos.length !== m.paneles) throw new Error(`${slug}: pared.json tiene ${lienzos.length} lienzos y la ficha dice ${m.paneles}`);
  const archivo = ficha.imagenes[foto]?.archivo;
  if (!archivo) throw new Error(`${slug}: no existe la foto ${foto}`);
  const { data, info } = await sharp(`${raiz}src/assets/obras/${archivo}`).rotate().removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;

  for (const [i, q] of lienzos.entries()) {
    // El tamaño sale del lado más largo que se ve en la foto, sin pasar de MAXIMO, y la proporción, de las medidas.
    let W = Math.round(Math.min(MAXIMO, Math.max(lado(q[0], q[1]), lado(q[3], q[2]))));
    let H = Math.round((W * m.alto) / m.ancho);
    if (H > MAXIMO) { H = MAXIMO; W = Math.round((H * m.ancho) / m.alto); }
    const [a, b, c, d, e, f, g, k] = homografia(W, H, q);
    // Si la foto tiene más detalle que la salida, se promedian varias muestras por píxel para que no salgan dientes.
    const escala = Math.max(lado(q[0], q[1]) / W, lado(q[0], q[3]) / H);
    const n = escala > 1.25 ? 3 : escala > 1.05 ? 2 : 1;
    const out = Buffer.alloc(W * H * 3);
    for (let v = 0; v < H; v++) {
      for (let u = 0; u < W; u++) {
        let r = 0, gr = 0, bl = 0;
        for (let sy = 0; sy < n; sy++) {
          for (let sx = 0; sx < n; sx++) {
            const U = u + (sx + 0.5) / n, V = v + (sy + 0.5) / n;
            const z = g * U + k * V + 1;
            // Centro de píxel: la muestra cae entre los cuatro píxeles que la rodean.
            const x = Math.min(w - 1.001, Math.max(0, (a * U + b * V + c) / z - 0.5));
            const y = Math.min(h - 1.001, Math.max(0, (d * U + e * V + f) / z - 0.5));
            const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
            const p00 = (y0 * w + x0) * 3, p10 = p00 + 3, p01 = p00 + w * 3, p11 = p01 + 3;
            for (let ch = 0; ch < 3; ch++) {
              const val = (data[p00 + ch] * (1 - fx) + data[p10 + ch] * fx) * (1 - fy) + (data[p01 + ch] * (1 - fx) + data[p11 + ch] * fx) * fy;
              if (ch === 0) r += val; else if (ch === 1) gr += val; else bl += val;
            }
          }
        }
        const o = (v * W + u) * 3, nn = n * n;
        out[o] = Math.round(r / nn); out[o + 1] = Math.round(gr / nn); out[o + 2] = Math.round(bl / nn);
      }
    }
    const destino = `${SALIDA}${slug}-${i + 1}.jpg`;
    await sharp(out, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 90, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(destino);
    console.log(`  ${slug}-${i + 1}.jpg  ${W} × ${H}`);
  }
}

const pedidas = process.argv.slice(2);
const obras = pedidas.length ? pedidas : Object.keys(PARED);
for (const o of obras) if (!PARED[o]) { console.error(`${o} no está en src/content/pared.json`); process.exit(1); }
mkdirSync(SALIDA, { recursive: true });
// Con todas, se borran antes las que ya no están en pared.json para que no queden fotos sueltas.
if (!pedidas.length) {
  for (const n of readdirSync(SALIDA)) if (n.endsWith('.jpg') && !obras.some((o) => n.startsWith(`${o}-`) && /^-\d+\.jpg$/.test(n.slice(o.length)))) rmSync(SALIDA + n);
}
console.log(`Enderezando ${obras.length} ${obras.length === 1 ? 'obra' : 'obras'}…`);
for (const o of obras) await endereza(o);
