import type { APIRoute } from 'astro';
import { VISTA_PREVIA } from '../lib/site';

// En la vista previa se pide a los buscadores que no entren. En la web publicada, todo abierto y con el sitemap.
// Las dos líneas de comentario del principio dicen a quien lea el archivo dónde están las guías en texto. Un comentario no cambia ninguna regla.
export const GET: APIRoute = ({ site }) => {
  const cuerpo = VISTA_PREVIA
    ? 'User-agent: *\nDisallow: /\n'
    : [
      `# Guía en texto para asistentes y buscadores con IA, ${new URL('llms.txt', site).href}`,
      `# Todo el texto de la web en un solo documento, ${new URL('llms-full.txt', site).href}`,
      '',
      'User-agent: *',
      'Allow: /',
      '',
      `Sitemap: ${new URL('sitemap-index.xml', site).href}`,
      `Sitemap: ${new URL('sitemap-imagenes.xml', site).href}`,
      '',
    ].join('\n');
  return new Response(cuerpo, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
