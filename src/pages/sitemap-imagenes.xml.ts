import type { APIRoute } from 'astro';
import { obras, paraMenores } from '../lib/obras';

// Mapa de imágenes para buscadores: cada ficha con sus fotos originales, las mismas que se abren al ampliar.
// Las piezas hechas para niños se quedan fuera.
export const GET: APIRoute = ({ site }) => {
  const u = (ruta: string) => new URL(ruta, site).href;
  const urls = obras.filter((o) => !paraMenores(o)).map((o) => [
    '  <url>',
    `    <loc>${u(`/obra/${o.slug}/`)}</loc>`,
    ...o.imagenes.map((i) => `    <image:image><image:loc>${u(i.src.src)}</image:loc></image:image>`),
    '  </url>',
  ].join('\n'));
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
