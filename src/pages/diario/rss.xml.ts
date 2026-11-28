import type { APIRoute } from 'astro';
import { notas } from '../../lib/diario';
import { SITE } from '../../lib/site';

// Canal RSS del diario, para lectores de noticias. Se genera con las notas publicadas.
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = ({ site }) => {
  const u = (ruta: string) => new URL(ruta, site).href;
  const items = notas.map((n) => [
    '    <item>',
    `      <title>${esc(n.titulo)}</title>`,
    `      <link>${u(`/diario/${n.slug}/`)}</link>`,
    `      <guid isPermaLink="true">${u(`/diario/${n.slug}/`)}</guid>`,
    `      <pubDate>${new Date(`${n.fecha}T09:00:00+01:00`).toUTCString()}</pubDate>`,
    `      <category>${esc(n.categoria)}</category>`,
    `      <description>${esc(n.resumen)}</description>`,
    '    </item>',
  ].join('\n'));
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>Diario de ${esc(SITE.nombre)}</title>`,
    `    <link>${u('/diario/')}</link>`,
    `    <atom:link href="${u('/diario/rss.xml')}" rel="self" type="application/rss+xml" />`,
    '    <description>Notas del estudio: encargos contados, la técnica de cada cuadro y guías para elegir medida y formato.</description>',
    '    <language>es-ES</language>',
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
