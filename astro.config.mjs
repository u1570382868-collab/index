import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import espacios from './scripts/espacios.mjs';
import huellas, { fechaDe } from './scripts/huellas.mjs';

// Dirección principal del sitio. Si se cambia de dominio, se cambia solo aquí.
export default defineConfig({
  site: 'https://cdelri.art',
  trailingSlash: 'always',
  // Los estilos van dentro de cada página (son unos 7 KB comprimidos) para que el móvil no tenga que pedirlos aparte antes de pintar.
  build: { format: 'directory', inlineStylesheets: 'always' },
  // «huellas» calcula qué día cambió cada página y va antes que el sitemap, que lo publica como lastmod para que los buscadores sepan qué volver a leer.
  // «espacios» une con espacios duros las medidas, los importes y el teléfono en las páginas ya construidas, para que no se partan entre dos líneas.
  integrations: [
    huellas(),
    sitemap({
      serialize(pagina) {
        const fecha = fechaDe(new URL(pagina.url).pathname);
        return fecha ? { ...pagina, lastmod: fecha } : pagina;
      },
    }),
    espacios(),
  ],
  image: {
    // Calidad por formato. AVIF a 64 pesa un 20 % menos que WebP a 82 con una fidelidad parecida.
    // El original, sin tocar, sigue disponible al ampliar cada foto de una ficha.
    // HUELLAS_SIN_FOTOS=1 lo usa .github/workflows/huellas.yml: las huellas solo miran el texto, así que allí
    // las fotos no se procesan y la web se construye en segundos. Esa construcción no se publica nunca.
    service: process.env.HUELLAS_SIN_FOTOS === '1'
      ? { entrypoint: 'astro/assets/services/noop' }
      : {
        entrypoint: 'astro/assets/services/sharp',
        config: {
          avif: { quality: 64, effort: 2 },
          webp: { quality: 82 },
          jpeg: { quality: 82, mozjpeg: true },
        },
      },
  },
});
