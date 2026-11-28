import type { APIRoute } from 'astro';
import { COLECCIONES, medidasCortas, obras, obrasDe, textoTecnica } from '../lib/obras';
import { dia, vivas } from '../lib/subastas';
import { SITE } from '../lib/site';
import { notas } from '../lib/diario';

// Guía en texto para asistentes y buscadores con IA: qué hace Carmen, dónde está cada cosa y cómo se contacta.
// Se genera sola a partir de las fichas, así que no hay que mantenerla a mano.
export const GET: APIRoute = ({ site }) => {
  const u = (ruta: string) => new URL(ruta, site).href;
  const reales = vivas.filter((s) => !s.ejemplo);
  const lineas = [
    `# ${SITE.nombre}`,
    '',
    `> ${SITE.frase} Encargos de cuadros, papelería de boda en acuarela, talleres de pintura a domicilio en Madrid y subastas de obra original.`,
    '',
    `${SITE.nombre} es una pintora de Madrid que firma como C.delri. Pinta por encargo desde 2022: cuadros en acrílico con textura y acuarelas.`,
    `El contacto es por WhatsApp, en el ${SITE.telefono}, o por Instagram, en ${SITE.instagram}`,
    'La web está en español. No vende con carrito: cada página lleva un botón que abre WhatsApp con el mensaje empezado.',
    '',
    '## Qué ofrece',
    '',
    `- [Cuadros por encargo](${u('/encargos/')}): cómo se encarga un cuadro de un lugar, qué medidas pinta y qué conviene contarle.`,
    `- [Qué medida de cuadro elegir](${u('/encargos/que-medida-elegir/')}): herramienta que dibuja a escala, sobre el ancho de un sofá, las medidas de cuadro que le van.`,
    `- [Cuadro como regalo de boda](${u('/encargos/regalo-de-boda/')}): un cuadro del lugar de los novios para regalar.`,
    `- [Bodas en acuarela](${u('/bodas/')}): invitaciones, meseros y recordatorios pintados a mano.`,
    `- [Talleres de pintura a domicilio en Madrid](${u('/talleres/')}): talleres para grupos en casa del cliente, para cumpleaños, celebraciones y planes con amigos.`,
    `- [Subastas online de cuadros originales](${u('/subastas/')}): un cuadro, un precio de salida y una fecha de cierre. Se puja por WhatsApp.${reales.length ? ` En subasta: ${reales.map((s) => `«${s.obra.titulo}», hasta el ${dia(s.cierra)}`).join('; ')}.` : ''}`,
    '',
    '## La obra',
    '',
    `- [Toda la obra](${u('/obra/')}): ${obras.length} fichas con medidas, técnica, año y ocasión.`,
    ...COLECCIONES.filter((c) => obrasDe(c.slug).length > 0).map((c) => `- [${c.h1}](${u(`/${c.slug}/`)}): ${c.descripcion}`),
    '',
    '## Sobre la artista',
    '',
    `- [Sobre Carmen](${u('/sobre-carmen/')}): quién es y cómo trabaja.`,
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
    ...obras.map((o) => `- [${o.titulo}](${u(`/obra/${o.slug}/`)}): ${[textoTecnica(o), medidasCortas(o), o.anio].filter(Boolean).join(', ')}`),
    '',
  ];
  return new Response(lineas.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
