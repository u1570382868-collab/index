import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import espacios from './scripts/espacios.mjs';

// Dirección principal del sitio. Si se cambia de dominio, se cambia solo aquí.
export default defineConfig({
  site: 'https://cdelri.art',
  trailingSlash: 'always',
  // Los estilos van dentro de cada página (son unos 7 KB comprimidos) para que el móvil no tenga que pedirlos aparte antes de pintar.
  build: { format: 'directory', inlineStylesheets: 'always' },
  // «espacios» une con espacios duros las medidas, los importes y el teléfono en las páginas ya construidas, para que no se partan entre dos líneas.
  integrations: [sitemap(), espacios()],
  image: {
    // Calidad por formato. AVIF a 64 pesa un 20 % menos que WebP a 82 con una fidelidad parecida.
    // El original, sin tocar, sigue disponible al ampliar cada foto de una ficha.
    service: {
      entrypoint: 'astro/assets/services/sharp',
      config: {
        avif: { quality: 64, effort: 2 },
        webp: { quality: 82 },
        jpeg: { quality: 82, mozjpeg: true },
      },
    },
  },
});
