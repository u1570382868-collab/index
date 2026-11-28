import type { APIRoute } from 'astro';
import { PIEZAS } from '../content/bodas';
import { SERVICIOS, SUBASTAS } from '../content/guia';
import { TEMAS } from '../content/preguntas';
import { fechaNota, notas } from '../lib/diario';
import { medidasCortas, obras, textoEstado, textoTecnica } from '../lib/obras';
import { SITE } from '../lib/site';
import { dia, vivas } from '../lib/subastas';

// El texto de la web en un solo documento, para asistentes con IA: los datos de Carmen, qué ofrece, las preguntas, las notas del diario y las obras.
// Sale de los mismos datos que las páginas, así que no puede decir otra cosa que ellas.
export const GET: APIRoute = ({ site }) => {
  const u = (ruta: string) => new URL(ruta, site).href;
  const punto = (t: string) => (/[.!?…»]$/.test(t) ? t : `${t}.`);
  const reales = vivas.filter((s) => !s.ejemplo);
  const lineas: string[] = [
    `# ${SITE.nombre}: el texto de cdelri.art`,
    '',
    `> ${SITE.frase}`,
    '',
    `Este documento reúne en un solo texto lo que dice la web de ${SITE.nombre}: sus datos, lo que ofrece, las preguntas frecuentes, las notas del diario y las fichas de obra. La guía corta está en ${u('/llms.txt')}`,
    '',
    '## Datos',
    '',
    `- Nombre: ${SITE.nombre}. Firma sus cuadros como C.delri.`,
    '- Oficio: pintora. También es arquitecta.',
    '- Dónde: Madrid, España.',
    '- Encargos: desde 2022.',
    '- Técnicas: acrílico con textura sobre lienzo y acuarela sobre papel. En muchos cuadros mezcla el acrílico con harina, azúcar, sal o arena.',
    '- Qué hace: cuadros por encargo, papelería de boda en acuarela y talleres de pintura a domicilio en Madrid.',
    `- Contacto: WhatsApp, ${SITE.telefono}. Instagram, ${SITE.instagram}`,
    `- Web: ${u('/')} Está en español y no vende con carrito: cada página lleva un botón que abre WhatsApp con el mensaje empezado.`,
    '- Precios: dependen de la medida y del formato. Carmen los dice por mensaje, antes de empezar.',
    '- Plazos: dependen de la medida y de los encargos que tenga en marcha.',
    '',
    '## Qué ofrece',
    '',
    ...SERVICIOS.map((s) => `- [${s.nombre}](${u(s.ruta)}): ${s.texto}`),
    `- [${SUBASTAS.nombre}](${u(SUBASTAS.ruta)}): ${SUBASTAS.texto} ${reales.length ? `En subasta: ${reales.map((s) => `«${s.obra.titulo}», hasta el ${dia(s.cierra)}`).join('; ')}.` : 'Ahora no hay ninguna subasta abierta.'}`,
    '',
    '## Papelería de boda, pieza a pieza',
    '',
    ...PIEZAS.flatMap((p) => [
      `### ${p.h1}`,
      u(`/bodas/${p.slug}/`),
      '',
      [p.entradilla, ...p.parrafos].join(' '),
      '',
      `${p.lista.titulo}:`,
      ...p.lista.puntos.map((x) => `- ${x.t} ${x.d}`),
      '',
      `Qué necesita Carmen para empezar: ${p.necesito.map((t) => t.replace(/\.$/, '').toLowerCase()).join('; ')}.`,
      '',
    ]),
    '## Preguntas frecuentes',
    '',
    ...TEMAS.flatMap((t) => [
      `### ${t.titulo}`,
      '',
      ...t.preguntas.map((d) => `- ${d.p} ${d.r}${d.enlace ? ` ${punto(d.enlace.texto)} ${u(d.enlace.href)}` : ''}`),
      '',
    ]),
    '## Diario',
    '',
    ...notas.flatMap((n) => [
      `### ${n.titulo}`,
      `${u(`/diario/${n.slug}/`)} ${n.categoria}, ${fechaNota(n.fecha)}.`,
      '',
      // Los encabezados de la nota bajan dos niveles y los enlaces internos se escriben enteros.
      n.texto.replace(/^(#+) /gm, '##$1 ').replace(/\]\(\//g, `](${u('/')}`),
      '',
    ]),
    '## Obras',
    '',
    ...obras.map((o) => {
      const datos = [o.referencia, textoTecnica(o), medidasCortas(o), o.anio, o.lugar, o.ocasion, textoEstado(o)].filter(Boolean).join('. ');
      return `- [${o.titulo}](${u(`/obra/${o.slug}/`)}). ${datos}.${o.historia ? ` ${punto(o.historia.replace(/\s*\n+\s*/g, ' '))}` : ''}`;
    }),
    '',
  ];
  return new Response(lineas.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
