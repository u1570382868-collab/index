import type { APIRoute } from 'astro';
import { VISTA_PREVIA } from '../lib/site';

// En la vista previa se pide a los buscadores que no entren. En la web publicada, todo abierto y con el sitemap.
export const GET: APIRoute = ({ site }) => {
  const cuerpo = VISTA_PREVIA
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', site).href}\nSitemap: ${new URL('sitemap-imagenes.xml', site).href}\n`;
  return new Response(cuerpo, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
