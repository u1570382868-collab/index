// Escribe PENDIENTE.md: la lista de lo que Carmen tiene que confirmar, ficha a ficha.
// Uso: npm run pendientes
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const dir = new URL('../src/content/obras/', import.meta.url);
const fichas = readdirSync(dir).filter((f) => f.endsWith('.json'))
  .map((f) => ({ slug: f.replace('.json', ''), ...JSON.parse(readFileSync(new URL(f, dir), 'utf8')) }))
  .sort((a, b) => (a.fecha < b.fecha ? 1 : -1));

const aprobadas = fichas.filter((f) => f.aprobada).length;
const lineas = [
  '# Lo que falta por confirmar',
  '',
  `Hay ${fichas.length} fichas y ${aprobadas} están aprobadas. En la web publicada solo salen las aprobadas.`,
  'Para aprobar una ficha, se cambia `"aprobada": false` por `"aprobada": true` en su archivo de `src/content/obras/`.',
  '',
  'Este archivo se genera solo con `npm run pendientes`. No lo edites a mano.',
  '',
];
for (const f of fichas) {
  lineas.push(`## ${f.titulo} (${f.referencia})`);
  lineas.push('');
  lineas.push(`Archivo: \`src/content/obras/${f.slug}.json\` · Página: \`/obra/${f.slug}/\``);
  lineas.push('');
  lineas.push(`- [${f.aprobada ? 'x' : ' '}] Ficha revisada y aprobada`);
  for (const p of f.pendiente ?? []) lineas.push(`- [ ] ${p}`);
  if (!f.historia) lineas.push('- [ ] Faltan dos o tres frases tuyas sobre esta obra.');
  lineas.push('');
}
writeFileSync(new URL('../PENDIENTE.md', import.meta.url), lineas.join('\n'));
console.log(`PENDIENTE.md: ${fichas.length} fichas, ${aprobadas} aprobadas`);
