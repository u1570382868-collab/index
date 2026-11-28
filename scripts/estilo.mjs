// Repasa el texto de la web ya construida y avisa de lo que no suena a persona:
// dos puntos, punto y coma y rayas largas en el texto, en las descripciones y en los textos alternativos.
// Uso: npm run build && npm run estilo
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const paginas = [];
const anda = (dir) => readdirSync(dir).forEach((n) => {
  const ruta = join(dir, n);
  if (statSync(ruta).isDirectory()) anda(ruta);
  // El archivo google….html es el que usa Google para comprobar que la web es nuestra, no es una página.
  else if (n.endsWith('.html') && !/^google[0-9a-f]+\.html$/.test(n)) paginas.push(ruta);
});
try { anda(DIST); } catch { console.error('No hay web construida. Primero: npm run build'); process.exit(1); }

const sinCodigo = (html) => html.replace(/<(script|style|svg|template)[\s\S]*?<\/\1>/g, ' ');
const limpio = (t) => t.replace(/&[a-z#0-9]+;/gi, ' ').replace(/https?:\/\/\S+/g, '').replace(/\d{1,2}:\d{2}/g, '').replace(/\d+(,\d+)?:1\b/g, '');
const hallazgos = new Map();
for (const ruta of paginas) {
  const html = sinCodigo(readFileSync(ruta, 'utf8'));
  const trozos = [
    ...html.replace(/<[^>]+>/g, '\n').split('\n'),
    ...[...html.matchAll(/(?:alt|content|aria-label|placeholder)="([^"]*)"/g)].map((m) => m[1]),
  ];
  for (const crudo of trozos) {
    const t = crudo.replace(/\s+/g, ' ').trim();
    if (t.length < 12 || /^(width=|text\/|index,|noindex|summary_large)/.test(t)) continue;
    if (/[:;—]/.test(limpio(t))) hallazgos.set(t, (hallazgos.get(t) ?? new Set()).add('/' + ruta.slice(DIST.length).replace('index.html', '')));
  }
}
if (!hallazgos.size) { console.log(`Estilo: ${paginas.length} páginas revisadas, sin dos puntos, punto y coma ni rayas.`); process.exit(0); }
console.log(`Estilo: ${hallazgos.size} textos con dos puntos, punto y coma o raya. Mejor con comas o en dos frases.`);
for (const [t, donde] of hallazgos) console.log(`  ${[...donde][0]}${donde.size > 1 ? ` (+${donde.size - 1})` : ''}  ${t.slice(0, 200)}`);
process.exit(1);
