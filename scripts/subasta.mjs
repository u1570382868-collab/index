#!/usr/bin/env node
// Llevar una subasta sin tocar los archivos a mano.
//
//   npm run subasta -- ver
//   npm run subasta -- nueva <obra> <salida> <incremento> "<abre>" "<cierra>"
//   npm run subasta -- puja <subasta> <importe> <paleta> ["<hora>"] [--forzar]
//   npm run subasta -- publicar <subasta>
//   npm run subasta -- cerrar <subasta> [<importe> <paleta>]
//
// Las fechas se escriben en hora de Madrid, así: "2026-12-08 21:00". El guion añade la zona horaria.
// <obra> y <subasta> son el nombre del archivo sin .json (por ejemplo, horizonte-rojizo).
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'src/content/subastas';
const OBRAS = 'src/content/obras';
const [orden, ...resto] = process.argv.slice(2);
const forzar = resto.includes('--forzar');
const args = resto.filter((a) => a !== '--forzar');

const fin = (texto) => { console.error(`No se ha cambiado nada. ${texto}`); process.exit(1); };
const euros = (n) => `${n.toLocaleString('es-ES')} €`;
const ruta = (slug) => join(DIR, `${slug}.json`);
const lee = (slug) => (existsSync(ruta(slug)) ? JSON.parse(readFileSync(ruta(slug), 'utf8')) : fin(`No existe la subasta «${slug}» en ${DIR}.`));
const guarda = (slug, datos) => writeFileSync(ruta(slug), `${JSON.stringify(datos, null, 2)}\n`);
const numero = (texto, que) => { const n = Number(texto); return Number.isFinite(n) && n > 0 ? n : fin(`${que} tiene que ser un número mayor que cero.`); };

/** Desfase de Madrid respecto a UTC en un instante dado, como +01:00 o +02:00. */
function desfase(instante) {
  const zona = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', timeZoneName: 'longOffset' }).formatToParts(instante).find((p) => p.type === 'timeZoneName').value;
  return zona.replace('GMT', '') || '+00:00';
}
/** "2026-12-08 21:00" en hora de Madrid pasa a 2026-12-08T21:00:00+01:00. */
function enMadrid(texto) {
  const m = String(texto).trim().match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/);
  if (!m) fin(`La fecha «${texto}» va así: "2026-12-08 21:00".`);
  const [, a, mes, d, h, min] = m;
  const aproximado = new Date(Date.UTC(+a, +mes - 1, +d, +h - 1, +min));
  return `${a}-${mes}-${d}T${h}:${min}:00${desfase(aproximado)}`;
}
/** Ahora mismo, en hora de Madrid. */
function ahora() {
  const t = new Date();
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(t).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00${desfase(t)}`;
}
const fase = (s) => (Date.now() < Date.parse(s.abre) ? 'próxima' : Date.now() < Date.parse(s.cierra) ? 'abierta' : 'cerrada');
const masAlta = (s) => [...(s.pujas ?? [])].sort((x, y) => y.importe - x.importe || Date.parse(x.hora) - Date.parse(y.hora))[0];
const minima = (s) => (masAlta(s) ? masAlta(s).importe + s.incremento : s.salida);
const todas = () => (existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith('.json')).map((f) => f.replace('.json', '')) : []);

if (orden === 'ver') {
  if (todas().length === 0) console.log('No hay ninguna subasta. Para abrir una: npm run subasta -- nueva <obra> <salida> <incremento> "<abre>" "<cierra>"');
  for (const slug of todas()) {
    const s = lee(slug); const alta = masAlta(s);
    console.log(`${slug}  ${s.codigo}  ${fase(s)}  ${s.publicada ? 'publicada' : 'sin publicar'}  ${alta ? `va por ${euros(alta.importe)} (paleta ${alta.paleta}), ${s.pujas.length} pujas` : `sale en ${euros(s.salida)}, sin pujas`}  cierra ${s.cierra}`);
  }
} else if (orden === 'nueva') {
  const [obra, salida, incremento, abre, cierra] = args;
  if (!obra || !salida || !incremento || !abre || !cierra) fin('Uso: npm run subasta -- nueva <obra> <salida> <incremento> "<abre>" "<cierra>"');
  if (!existsSync(join(OBRAS, `${obra}.json`))) fin(`No existe la ficha «${obra}» en ${OBRAS}.`);
  if (existsSync(ruta(obra))) fin(`Ya existe una subasta con ese nombre: ${ruta(obra)}.`);
  const datos = {
    codigo: '', obra, salida: numero(salida, 'El precio de salida'), incremento: numero(incremento, 'El incremento'),
    abre: enMadrid(abre), cierra: enMadrid(cierra),
    entrega: null, pago: null, nota: null, pujas: [], actualizado: null, adjudicada: null, publicada: false,
  };
  if (Date.parse(datos.cierra) <= Date.parse(datos.abre)) fin('El cierre tiene que ser posterior a la apertura.');
  const anio = datos.abre.slice(0, 4);
  const usados = todas().map((s) => lee(s).codigo).filter((c) => c?.startsWith(`S-${anio}-`)).map((c) => Number(c.split('-')[2]));
  datos.codigo = `S-${anio}-${String(Math.max(0, ...usados) + 1).padStart(2, '0')}`;
  guarda(obra, datos);
  console.log(`Creada ${ruta(obra)} con el código ${datos.codigo}. Sale en ${euros(datos.salida)}, sube de ${datos.incremento} en ${datos.incremento} €.`);
  console.log('Faltan «entrega» y «pago» (una frase cada una). Cuando esté lista: npm run subasta -- publicar ' + obra);
} else if (orden === 'puja') {
  const [slug, importeTexto, paletaTexto, hora] = args;
  if (!slug || !importeTexto || !paletaTexto) fin('Uso: npm run subasta -- puja <subasta> <importe> <paleta> ["<hora>"]');
  const s = lee(slug); const importe = numero(importeTexto, 'El importe'); const paleta = numero(paletaTexto, 'La paleta');
  const cuando = hora ? enMadrid(hora) : ahora();
  if (!forzar) {
    if (importe < minima(s)) fin(`La puja mínima ahora es de ${euros(minima(s))}. Si Carmen la ha aceptado igualmente, repite con --forzar.`);
    if (Date.parse(cuando) < Date.parse(s.abre)) fin('Esa hora es anterior a la apertura. Si es correcto, repite con --forzar.');
    if (Date.parse(cuando) >= Date.parse(s.cierra)) fin('Esa hora es posterior al cierre. Si el mensaje llegó a tiempo, pon su hora de llegada entre comillas, o repite con --forzar.');
  }
  s.pujas = [...(s.pujas ?? []), { importe, paleta, hora: cuando }];
  s.actualizado = ahora();
  guarda(slug, s);
  const alta = masAlta(s);
  console.log(`Apuntada: ${euros(importe)}, paleta ${paleta}, ${cuando}.`);
  console.log(`Va ganando la paleta ${alta.paleta} con ${euros(alta.importe)}. La siguiente puja mínima es de ${euros(minima(s))}. Pujas: ${s.pujas.length}.`);
} else if (orden === 'publicar') {
  const [slug] = args; if (!slug) fin('Uso: npm run subasta -- publicar <subasta>');
  const s = lee(slug);
  if (!s.entrega || !s.pago) fin('Faltan «entrega» o «pago» en el archivo. Son una frase cada una y salen tal cual en la página.');
  s.publicada = true; guarda(slug, s);
  console.log(`«${slug}» saldrá en la web al subir el cambio. Abre el ${s.abre} y cierra el ${s.cierra}.`);
} else if (orden === 'cerrar') {
  const [slug, importeTexto, paletaTexto] = args; if (!slug) fin('Uso: npm run subasta -- cerrar <subasta> [<importe> <paleta>]');
  const s = lee(slug); const alta = masAlta(s);
  if (Date.now() < Date.parse(s.cierra) && !forzar) fin(`Todavía no ha llegado la hora de cierre (${s.cierra}). Para cerrarla antes, repite con --forzar.`);
  if (!alta && !importeTexto) { console.log('La subasta cerró sin pujas. No hay nada que adjudicar.'); process.exit(0); }
  s.adjudicada = importeTexto ? { importe: numero(importeTexto, 'El importe'), paleta: numero(paletaTexto, 'La paleta') } : { importe: alta.importe, paleta: alta.paleta };
  s.actualizado = ahora(); guarda(slug, s);
  console.log(`Adjudicada por ${euros(s.adjudicada.importe)} a la paleta ${s.adjudicada.paleta}.`);
  console.log(`Queda cambiar el estado de la obra: en ${join(OBRAS, `${s.obra}.json`)}, "estado": "vendida".`);
} else {
  console.log('Órdenes: ver, nueva, puja, publicar, cerrar. Las instrucciones están al principio de scripts/subasta.mjs y en src/content/subastas/LEEME.md.');
}
