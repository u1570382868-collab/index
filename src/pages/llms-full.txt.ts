import type { APIRoute } from 'astro';
import { PIEZAS } from '../content/bodas';
import { SERVICIOS, SUBASTAS } from '../content/guia';
import { LUGARES, OTROS, ZONAS } from '../content/lugares';
import { TEMAS } from '../content/preguntas';
import { GRUPO, OCASIONES, PRECIO_DESDE, TALLER } from '../content/talleres';
import { fechaNota, notas } from '../lib/diario';
import { fraseUltimoCambio } from '../lib/fechas';
import { medidasCortas, obras, textoEstado, textoTecnica } from '../lib/obras';
import { sinEnlaces } from '../lib/texto';
import { SITE, enumera } from '../lib/site';
import { cierreEfectivo, dia, vivas } from '../lib/subastas';

// El texto de la web en un solo documento, para asistentes con IA: los datos de Carmen, qué ofrece, las preguntas, las notas del diario y las obras.
// Sale de los mismos datos que las páginas, así que no puede decir otra cosa que ellas.
export const GET: APIRoute = ({ site }) => {
  const u = (ruta: string) => new URL(ruta, site).href;
  const punto = (t: string) => (/[.!?…”]$/.test(t) ? t : `${t}.`);
  // Los lugares pintados, por zona, sacados del campo «lugar» de las fichas.
  const conLugar = [...new Set(obras.filter((o) => o.lugar).map((o) => o.lugar!))];
  const porZona = [...ZONAS, OTROS]
    .map((zona) => ({ zona, nombres: [...new Set(conLugar.filter((l) => (LUGARES[l]?.zona ?? OTROS) === zona).map((l) => LUGARES[l]?.nombre ?? l))] }))
    .filter((z) => z.nombres.length > 0);
  const reales = vivas.filter((s) => !s.ejemplo);
  const lineas: string[] = [
    `# ${SITE.nombre}, el texto de cdelri.art`,
    '',
    `> ${SITE.frase}`,
    '',
    `Este documento reúne en un solo texto lo que dice la web de ${SITE.nombre}, con sus datos, lo que ofrece, las preguntas frecuentes, las notas del diario y las fichas de obra. La guía corta está en ${u('/llms.txt')}${fraseUltimoCambio ? ` ${fraseUltimoCambio}` : ''}`,
    '',
    '## Datos',
    '',
    `- ${SITE.nombre} es pintora y arquitecta, y firma sus cuadros como C.delri.`,
    '- Pinta en Madrid, España, y lo hace por encargo desde 2022.',
    '- Pinta con acrílico con textura sobre lienzo y con acuarela sobre papel. En muchos cuadros mezcla el acrílico con harina, azúcar, sal o arena.',
    '- Hace cuadros por encargo, papelería de boda en acuarela y talleres de pintura a domicilio en Madrid.',
    `- Se contacta con ella por WhatsApp, en el ${SITE.telefono}, o por Instagram, en ${SITE.instagram}`,
    `- Su web es ${u('/')} Está en español y no vende con carrito, sino que cada página lleva un botón que abre WhatsApp con el mensaje empezado.`,
    '- Los precios dependen de la medida y del formato, y Carmen los dice por mensaje antes de empezar.',
    '- Los plazos dependen de la medida y de los encargos que tenga en marcha.',
    `- Los talleres de pintura a domicilio cuestan ${PRECIO_DESDE}, duran ${TALLER.duracion} y son para grupos ${GRUPO}. Carmen lleva todo el material y la casa pone la mesa, las sillas y la bebida.`,
    '',
    '## Qué ofrece',
    '',
    ...SERVICIOS.map((s) => `- [${s.nombre}](${u(s.ruta)}): ${s.texto}`),
    `- [${SUBASTAS.nombre}](${u(SUBASTAS.ruta)}): ${SUBASTAS.texto} ${reales.length ? `En subasta: ${reales.map((s) => `“${s.obra.titulo}”, hasta el ${dia(cierreEfectivo(s))}`).join('; ')}.` : 'Ahora no hay ninguna subasta abierta.'}`,
    '',
    '## Papelería de boda, pieza a pieza',
    '',
    ...PIEZAS.flatMap((p) => [
      `### ${p.h1}`,
      u(`/bodas/${p.slug}/`),
      '',
      [p.entradilla, ...p.parrafos].join(' '),
      '',
      `${p.lista.titulo}.`,
      ...p.lista.puntos.map((x) => `- ${x.t}. ${x.d}`),
      '',
      `Para empezar, Carmen necesita ${enumera(p.necesito.map((t) => t.replace(/\.$/, '').replace(/^./, (c) => c.toLowerCase())))}.`,
      '',
    ]),
    '## Talleres, plan a plan',
    '',
    ...OCASIONES.flatMap((o) => [
      `### ${o.h1}`,
      u(`/talleres/${o.slug}/`),
      '',
      [o.entradilla, ...o.parrafos].join(' '),
      '',
      `${o.lista.titulo}.`,
      ...o.lista.puntos.map((x) => `- ${x.t}. ${x.d}`),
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
    '## Lugares pintados',
    '',
    `Los sitios con nombre que ha pintado Carmen están en ${u('/lugares/')}, ordenados por zona y en un mapa.`,
    '',
    ...porZona.map((z) => `- ${z.zona}: ${enumera(z.nombres)}.`),
    '',
    '## Obras',
    '',
    ...obras.map((o) => {
      const medidas = medidasCortas(o);
      const datos = [o.referencia, textoTecnica(o), medidas && medidas.charAt(0).toUpperCase() + medidas.slice(1), o.anio, o.lugar, o.ocasion, textoEstado(o)].filter(Boolean).join('. ');
      return `- [${o.titulo}](${u(`/obra/${o.slug}/`)}). ${datos}.${o.historia ? ` ${punto(sinEnlaces(o.historia).replace(/\s*\n+\s*/g, ' '))}` : ''}`;
    }),
    '',
  ];
  // En texto plano los espacios duros no hacen falta y a una máquina le estorban. Por si alguno viene escrito en una ficha, salen como espacios normales.
  return new Response(lineas.join('\n').replace(/\u00a0/g, ' '), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
