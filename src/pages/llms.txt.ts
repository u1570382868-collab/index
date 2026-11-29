import type { APIRoute } from 'astro';
import { SERVICIOS, SUBASTAS } from '../content/guia';
import { LUGARES, ZONAS } from '../content/lugares';
import { COLECCIONES, obras, obrasDe, tecnicaYMedidas } from '../lib/obras';
import { cierreEfectivo, dia, vivas } from '../lib/subastas';
import { SITE, enumera } from '../lib/site';
import { notas } from '../lib/diario';
import { fraseUltimoCambio } from '../lib/fechas';

// Guía en texto para asistentes y buscadores con IA: qué hace Carmen, dónde está cada cosa y cómo se contacta.
// Se genera sola a partir de las fichas, así que no hay que mantenerla a mano.
export const GET: APIRoute = ({ site }) => {
  const u = (ruta: string) => new URL(ruta, site).href;
  const reales = vivas.filter((s) => !s.ejemplo);
  const zonasPintadas = ZONAS.filter((z) => z !== 'Fuera de España' && obras.some((o) => o.lugar && LUGARES[o.lugar]?.zona === z));
  const lineas = [
    `# ${SITE.nombre}`,
    '',
    `> ${SITE.frase} Encargos de cuadros, papelería de boda en acuarela, talleres de pintura a domicilio en Madrid y subastas de obra original.`,
    '',
    `${SITE.nombre} es una pintora de Madrid que firma como C.delri. Desde 2022 pinta por encargo cuadros en acrílico con textura y acuarelas.`,
    `El contacto es por WhatsApp, en el ${SITE.telefono}, o por Instagram, en ${SITE.instagram}`,
    'La web está en español y no vende con carrito, sino que cada página lleva un botón que abre WhatsApp con el mensaje empezado.',
    `Todo el texto de la web está reunido en ${u('/llms-full.txt')}`,
    ...(fraseUltimoCambio ? [fraseUltimoCambio] : []),
    '',
    '## Qué ofrece',
    '',
    ...SERVICIOS.map((s) => `- [${s.nombre}](${u(s.ruta)}): ${s.texto}`),
    `- [${SUBASTAS.nombre}](${u(SUBASTAS.ruta)}): ${SUBASTAS.texto}${reales.length ? ` En subasta: ${reales.map((s) => `“${s.obra.titulo}”, hasta el ${dia(cierreEfectivo(s))}`).join('; ')}.` : ''}`,
    '',
    '## La obra',
    '',
    `- [Toda la obra](${u('/obra/')}): ${obras.length} fichas con medidas, técnica, año y ocasión.`,
    ...COLECCIONES.filter((c) => obrasDe(c.slug).length > 0).map((c) => `- [${c.h1}](${u(`/${c.slug}/`)}): ${c.descripcion}`),
    `- [Lugares que he pintado](${u('/lugares/')}): los sitios con nombre que ha pintado Carmen, ordenados por zona y en un mapa. Hay lugares de ${enumera(zonasPintadas)}.`,
    '',
    '## Sobre la artista',
    '',
    `- [Sobre Carmen](${u('/sobre-carmen/')}): quién es, cómo trabaja y sus datos de un vistazo.`,
    `- [Contacto](${u('/contacto/')}): WhatsApp e Instagram.`,
    `- [Privacidad](${u('/privacidad/')}): la web no usa cookies ni guarda lo que se escribe.`,
    '',
    '## Diario y preguntas',
    '',
    `- [Preguntas frecuentes](${u('/preguntas-frecuentes/')}): respuestas cortas sobre encargos, bodas, talleres, subastas y la obra.`,
    `- [Diario](${u('/diario/')}): notas del estudio.`,
    ...notas.map((n) => `- [${n.titulo}](${u(`/diario/${n.slug}/`)}): ${n.resumen}`),
    '',
    '## Fichas de obra',
    '',
    ...obras.map((o) => `- [${o.titulo}](${u(`/obra/${o.slug}/`)}): ${[tecnicaYMedidas(o), o.anio].filter(Boolean).join(', ')}`),
    '',
  ];
  // En texto plano los espacios duros no hacen falta y a una máquina le estorban. Por si alguno viene escrito en una ficha, salen como espacios normales.
  return new Response(lineas.join('\n').replace(/\u00a0/g, ' '), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
