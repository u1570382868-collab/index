#!/usr/bin/env node
// Llevar una subasta sin tocar los archivos a mano. Cada orden escribe también los mensajes de WhatsApp que Carmen tiene que mandar.
//
//   npm run subasta -- ver
//   npm run subasta -- nueva <obra> <salida> [<incremento>|escala] "<abre>" "<cierra>"
//   npm run subasta -- puja <subasta> <importe> <paleta> [<paleta>=<máximo> …] ["<hora>"] [--forzar]
//   npm run subasta -- maximas <subasta> <paleta>=<máximo> [<paleta>=<máximo> …] ["<hora>"] [--forzar]
//   npm run subasta -- deshacer <subasta>
//   npm run subasta -- publicar <subasta>
//   npm run subasta -- mensajes <subasta>
//   npm run subasta -- cerrar <subasta> [--sin-venta] [--forzar]
//   npm run subasta -- segunda <subasta>
//
// Las fechas se escriben en hora de Madrid, así: "2026-12-08 21:00". El guion añade la zona horaria.
// <obra> y <subasta> son el nombre del archivo sin .json (por ejemplo, horizonte-rojizo).
//
// Las pujas máximas NO se guardan: el repositorio es público y nadie debe saber hasta dónde llega otra persona.
// Carmen las tiene en sus mensajes de WhatsApp. Cada vez que entra una puja se pasan como <paleta>=<máximo>, de la más
// antigua a la más nueva. En la práctica solo hay una viva, la de quien va ganando: las demás ya se gastaron.
// El guion hace lo que haría un sistema de puja automática: gana la máxima más alta y paga lo justo para superar a la segunda.
//
// La escala y la prórroga son las mismas que en src/lib/subastas.ts. Si se cambian allí, hay que cambiarlas aquí.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'src/content/subastas';
const OBRAS = 'src/content/obras';
const PRORROGA_MIN = 10;
const PRORROGA = PRORROGA_MIN * 60_000;
const ESCALA = [{ hasta: 100, sube: 5 }, { hasta: 300, sube: 10 }, { hasta: 1000, sube: 20 }, { hasta: Infinity, sube: 50 }];

const [orden, ...resto] = process.argv.slice(2);
const banderas = new Set(resto.filter((a) => a.startsWith('--')));
const args = resto.filter((a) => !a.startsWith('--'));
const forzar = banderas.has('--forzar');

const fin = (texto) => { console.error(`No se ha cambiado nada. ${texto}`); process.exit(1); };
const euros = (n) => `${n.toLocaleString('es-ES')} €`;
const ruta = (slug) => join(DIR, `${slug}.json`);
const lee = (slug) => (existsSync(ruta(slug)) ? JSON.parse(readFileSync(ruta(slug), 'utf8')) : fin(`No existe la subasta «${slug}» en ${DIR}.`));
const guarda = (slug, datos) => writeFileSync(ruta(slug), `${JSON.stringify(datos, null, 2)}\n`);
const numero = (texto, que) => { const n = Number(texto); return Number.isInteger(n) && n > 0 ? n : fin(`${que} tiene que ser un número entero mayor que cero.`); };
const obraDe = (s) => JSON.parse(readFileSync(join(OBRAS, `${s.obra}.json`), 'utf8'));
const titulo = (s) => `“${obraDe(s).titulo}”`;
const nombre = (s) => `${titulo(s)} (${obraDe(s).referencia})`;
const esMaxima = (a) => /^\d+=\d+$/.test(a);
const leeMaximas = (lista) => lista.filter(esMaxima).map((a) => { const [paleta, limite] = a.split('=').map(Number); return { paleta, limite, directa: false }; });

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
/** Un instante en hora de Madrid, con su zona. */
function madrid(t) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(t).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00${desfase(t)}`;
}
const ahora = () => madrid(new Date());
/** «domingo 8 de diciembre a las 21:10», en hora de Madrid. */
function cuando(iso) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hourCycle: 'h23', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.weekday} ${p.day} de ${p.month} a las ${p.hour}:${p.minute}`;
}
const hora = (iso) => cuando(iso).split(' a las ')[1];

/** Las pujas de la más alta a la más baja. Si dos son iguales va antes la que llegó primero, como en la web. */
const ordenadas = (s) => [...(s.pujas ?? [])].sort((x, y) => y.importe - x.importe || Date.parse(x.hora) - Date.parse(y.hora));
const masAlta = (s) => ordenadas(s)[0];
/** La mejor puja de cada paleta, en orden. Sirve para saber quién va segundo. */
const ranking = (s) => { const vistas = new Set(); return ordenadas(s).filter((p) => !vistas.has(p.paleta) && vistas.add(p.paleta)); };
const paso = (s, precio) => (typeof s.incremento === 'number' ? s.incremento : ESCALA.find((e) => precio < e.hasta).sube);
const minima = (s) => (masAlta(s) ? masAlta(s).importe + paso(s, masAlta(s).importe) : s.salida);
const apuntado = (s, paleta) => Math.max(0, ...(s.pujas ?? []).filter((p) => p.paleta === paleta).map((p) => p.importe));
/** El cierre que vale: el previsto, alargado por cada puja que entró en los últimos minutos. */
function cierreEfectivo(s) {
  let t = Date.parse(s.cierra);
  for (const p of [...(s.pujas ?? [])].sort((a, b) => Date.parse(a.hora) - Date.parse(b.hora))) {
    const h = Date.parse(p.hora);
    if (h < t && h >= t - PRORROGA) t = h + PRORROGA;
  }
  // Si Carmen la cerró antes de hora, cuenta la hora a la que la cerró. Igual que en la web.
  if ((s.adjudicada || s.desierta) && s.actualizado && Date.parse(s.actualizado) < t) t = Date.parse(s.actualizado);
  return madrid(new Date(t));
}
const alargada = (s) => Date.parse(cierreEfectivo(s)) > Date.parse(s.cierra);
const fase = (s) => {
  const ya = Date.now();
  if (s.adjudicada) return 'cerrada';
  if (s.desierta) return 'cerrada sin venta';
  if (ya < Date.parse(s.abre)) return 'próxima';
  if (ya < Date.parse(cierreEfectivo(s))) return 'abierta';
  return 'en el cierre, falta confirmar el resultado';
};
const todas = () => (existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith('.json')).map((f) => f.replace('.json', '')) : []);

/** Imprime un mensaje para que Carmen lo copie tal cual. */
function mensaje(para, texto) {
  console.log(`\n--- Mensaje para ${para} ---\n${texto.replace(/\s+/g, ' ').trim()}`);
}

/**
 * Resuelve una ronda de pujas como lo haría una puja automática.
 * «gente» va en orden de llegada, la más antigua primero: { paleta, limite, directa }.
 * Una puja directa es un importe fijo. Una máxima es lo más que esa persona pagaría.
 * Devuelve las pujas que hay que apuntar, ya en el orden en que se apuntan.
 */
function resolver(s, gente) {
  const alta = masAlta(s);
  const minimo = minima(s);
  // Si alguien aparece dos veces, cuenta su importe más alto con su primera llegada.
  const por = new Map();
  gente.forEach((g, i) => {
    const ya = por.get(g.paleta);
    if (!ya) por.set(g.paleta, { ...g, orden: i });
    else if (g.limite > ya.limite) por.set(g.paleta, { ...g, orden: ya.orden });
  });
  // Quien va ganando ya tenía su puja hecha, así que en un empate es el primero. Si no ha dejado máxima, su límite es esa puja.
  if (alta) {
    const suya = por.get(alta.paleta);
    if (suya) Object.assign(suya, { limite: Math.max(suya.limite, alta.importe), orden: -1 });
    else por.set(alta.paleta, { paleta: alta.paleta, limite: alta.importe, directa: false, fija: true, orden: -1 });
  }
  // Una máxima que no llega a la puja mínima no entra. Una puja directa ya se ha comprobado antes.
  const dentro = [], fuera = [];
  for (const g of por.values()) (g.directa || g.orden === -1 || g.limite >= minimo ? dentro : fuera).push(g);
  dentro.sort((a, b) => b.limite - a.limite || a.orden - b.orden);
  const [gana, segunda] = dentro;
  if (!gana) return { apuntar: [], dentro, fuera, gana: null };
  const yaGana = !!alta && gana.paleta === alta.paleta;
  let precio;
  if (gana.directa) precio = gana.limite;
  else if (segunda) precio = segunda.limite === gana.limite ? gana.limite : Math.min(gana.limite, segunda.limite + paso(s, segunda.limite));
  else precio = yaGana ? alta.importe : alta ? minimo : s.salida;
  if (!yaGana && !gana.directa) precio = Math.max(precio, minimo);
  // Las demás pujas de la ronda se apuntan por lo que dio cada una: la directa por su importe, la máxima hasta gastarse.
  const otras = dentro.filter((g) => g !== gana && (g.directa || (!g.fija && g.limite > apuntado(s, g.paleta))))
    .sort((a, b) => a.orden - b.orden).map((g) => ({ paleta: g.paleta, importe: g.limite, automatica: !g.directa }));
  const suya = gana.directa || precio > apuntado(s, gana.paleta) ? [{ paleta: gana.paleta, importe: precio, automatica: !gana.directa }] : [];
  // En un empate gana quien llegó antes. Su puja se apunta la primera para que la web también la ponga delante.
  const empate = otras.some((o) => o.importe === precio);
  return { apuntar: empate ? [...suya, ...otras] : [...otras, ...suya], dentro, fuera, gana, precio };
}

/** Apunta las pujas de una ronda, todas con la hora de llegada, y devuelve el cierre de antes y el de después. */
function apunta(s, pujas, cuandoIso) {
  const antes = cierreEfectivo(s);
  s.pujas = [...(s.pujas ?? []), ...pujas.map(({ importe, paleta }) => ({ importe, paleta, hora: cuandoIso }))];
  s.actualizado = ahora();
  return { antes, despues: cierreEfectivo(s) };
}
const avisoProrroga = ({ antes, despues }) => (despues !== antes ? ` Como ha entrado en los últimos ${PRORROGA_MIN} minutos, el cierre se alarga hasta las ${hora(despues)}.` : '');

/** Los mensajes de después de una ronda. Cada paleta recibe uno como mucho. */
function mensajesTras(s, antes, r, prorroga) {
  const alta = masAlta(s);
  if (!alta) return;
  const extra = avisoProrroga(prorroga);
  const conocidas = new Set(antes.pujas.map((p) => p.paleta));
  const paletaNueva = (paleta) => (conocidas.has(paleta) ? '' : ` Tu número de paleta es el ${paleta}.`);
  // Si el cierre se ha alargado, la frase de la prórroga ya dice la hora nueva.
  const cierra = extra ? '' : ` Cierra el ${cuando(cierreEfectivo(s))}.`;
  const siguiente = ` La siguiente puja tiene que ser de ${euros(minima(s))} o más.`;
  const hechos = new Set();
  const manda = (paleta, texto) => { if (!hechos.has(paleta)) { hechos.add(paleta); mensaje(`la paleta ${paleta}`, texto); } };
  const g = r.gana;
  if (g && g.paleta === alta.paleta) {
    if (g.directa) manda(g.paleta, `Hola, confirmada tu puja de ${euros(alta.importe)} por ${titulo(s)}.${paletaNueva(g.paleta)} Vas ganando y te escribo si alguien te supera.${extra}`);
    else if (antes.lider?.paleta !== g.paleta) manda(g.paleta, `Hola, apuntada tu puja máxima de ${euros(g.limite)} por ${titulo(s)}.${paletaNueva(g.paleta)} Vas ganando con ${euros(alta.importe)} y, si alguien puja, subo por ti lo justo hasta tu máximo. Nadie más sabe cuál es.${extra}`);
    else if (r.apuntar.length && !g.fija) manda(g.paleta, `Hola, ha entrado otra puja por ${titulo(s)} y tu puja máxima te mantiene ganando. Ahora vas con ${euros(alta.importe)}.${extra}`);
  }
  if (antes.lider && antes.lider.paleta !== alta.paleta) {
    const suya = r.dentro.find((x) => x.paleta === antes.lider.paleta && !x.fija && !x.directa);
    manda(antes.lider.paleta, `Hola, te han superado en la subasta de ${titulo(s)}${suya ? `, tu puja máxima de ${euros(suya.limite)} ya no llega` : ''}. Ahora va en ${euros(alta.importe)}.${siguiente} Si quieres seguir, contéstame con tu puja.${cierra}${extra}`);
  }
  for (const x of r.dentro) {
    if (x.paleta === alta.paleta || x.fija) continue;
    const empate = x.limite === alta.importe;
    const motivo = g?.fija ? `La puja más alta sigue siendo de ${euros(alta.importe)}.`
      : empate ? 'Otra persona había dejado antes una puja máxima de ese mismo importe y, en un empate, gana la que llegó primero.'
      : `Había una puja máxima más alta, así que ahora va en ${euros(alta.importe)}.`;
    if (x.directa) manda(x.paleta, `Hola, he apuntado tu puja de ${euros(x.limite)} por ${titulo(s)}.${paletaNueva(x.paleta)} ${motivo}${siguiente} Si quieres seguir, contéstame con tu puja.${cierra}${extra}`);
    else if (empate) manda(x.paleta, `Hola, he apuntado tu puja máxima de ${euros(x.limite)} por ${titulo(s)}.${paletaNueva(x.paleta)} Otra persona había dejado antes una del mismo importe y, en un empate, gana la que llegó primero.${siguiente} Si quieres subirla, dime hasta cuánto llegarías.${cierra}${extra}`);
    else manda(x.paleta, `Hola, tu puja máxima de ${euros(x.limite)} por ${titulo(s)} ya no es la más alta.${paletaNueva(x.paleta)} Ahora va en ${euros(alta.importe)}. Si quieres subirla, dime hasta cuánto llegarías.${cierra}${extra}`);
  }
  for (const x of r.fuera) manda(x.paleta, `Hola, tu puja máxima de ${euros(x.limite)} por ${titulo(s)} no llega a la puja mínima, que ahora es de ${euros(antes.minima)}. Si quieres, dime una más alta.${cierra}`);
}

/** El justificante para quien gana, para copiarlo en WhatsApp o en un correo. */
function justificante(s, ganadora) {
  const o = obraDe(s);
  const medidas = o.medidas ? `, ${o.medidas.paneles > 1 ? `${o.medidas.paneles} lienzos de` : 'de'} ${o.medidas.ancho} × ${o.medidas.alto} cm` : '';
  console.log(`\n--- Justificante para la paleta ${ganadora.paleta}, por WhatsApp o por correo. Rellena lo que va entre corchetes ---`);
  console.log([
    `Justificante de la subasta ${s.codigo}`,
    '',
    `El ${cuando(cierreEfectivo(s))}, hora de Madrid, terminó la subasta del cuadro ${nombre(s)}${medidas}, pintado y firmado por Carmen del Río.`,
    `Queda para la paleta ${ganadora.paleta}, de [nombre y apellidos], por ${euros(ganadora.importe)}, sin comisiones.`,
    s.pago ? `Pago. ${s.pago}` : 'Pago. [cómo y en qué plazo]',
    s.entrega ? `Entrega. ${s.entrega}` : 'Entrega. [en mano o envío, y su importe]',
    'Devolución. Hay 14 días desde que se recibe el cuadro para devolverlo. Se devuelve lo pagado y el envío de vuelta corre a cargo de quien lo devuelve.',
    'Vende Carmen del Río, [domicilio y NIF].',
    `Madrid, ${new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())}.`,
  ].join('\n'));
}

/** Una ronda completa: resolver, apuntar, guardar, contar y escribir los mensajes. */
function ronda(slug, s, gente, cuandoIso) {
  const antes = { pujas: [...(s.pujas ?? [])], lider: masAlta(s), minima: minima(s) };
  const r = resolver(s, gente);
  for (const x of r.fuera) console.log(`La máxima de la paleta ${x.paleta} (${euros(x.limite)}) no llega a la puja mínima, que es de ${euros(antes.minima)}. No se apunta.`);
  if (!r.apuntar.length) {
    const alta = masAlta(s);
    console.log(alta ? `No cambia nada. Sigue ganando la paleta ${alta.paleta} con ${euros(alta.importe)}.` : 'No cambia nada.');
    const suya = alta && r.dentro.find((x) => x.paleta === alta.paleta && !x.fija && !x.directa && x.limite > alta.importe);
    if (suya) mensaje(`la paleta ${alta.paleta}, si esta máxima es nueva`, `Hola, apuntada tu puja máxima de ${euros(suya.limite)} por ${titulo(s)}. Sigues ganando con ${euros(alta.importe)} y, si alguien puja, subo por ti lo justo hasta tu máximo. Nadie más sabe cuál es.`);
    for (const x of r.fuera) mensaje(`la paleta ${x.paleta}`, `Hola, tu puja máxima de ${euros(x.limite)} por ${titulo(s)} no llega a la puja mínima, que ahora es de ${euros(antes.minima)}. Si quieres, dime una más alta.`);
    return;
  }
  const prorroga = apunta(s, r.apuntar, cuandoIso);
  guarda(slug, s);
  const alta = masAlta(s);
  const lista = r.apuntar.map((p) => `${euros(p.importe)} de la paleta ${p.paleta}${p.automatica ? ' (automática)' : ''}`).join(', ');
  console.log(`Apuntadas a las ${hora(cuandoIso)}: ${lista}.${avisoProrroga(prorroga)}`);
  console.log(`Va ganando la paleta ${alta.paleta} con ${euros(alta.importe)}. La siguiente puja mínima es de ${euros(minima(s))}. Pujas: ${s.pujas.length}.`);
  if (gente.some((g) => !g.directa)) console.log('Las máximas no se han guardado. Siguen solo en WhatsApp.');
  if (antes.lider && antes.lider.paleta !== alta.paleta && !gente.some((g) => g.paleta === antes.lider.paleta)) {
    console.log(`Ojo: la paleta ${antes.lider.paleta} iba ganando. Si te había dejado una puja máxima, deshaz con «npm run subasta -- deshacer ${slug}» y repite añadiendo ${antes.lider.paleta}=<su máximo>.`);
  }
  mensajesTras(s, antes, r, prorroga);
}

if (orden === 'ver') {
  if (todas().length === 0) console.log('No hay ninguna subasta. Para abrir una: npm run subasta -- nueva <obra> <salida> [<incremento>|escala] "<abre>" "<cierra>"');
  for (const slug of todas()) {
    const s = lee(slug); const alta = masAlta(s); const hecha = s.adjudicada || s.desierta;
    console.log(`${slug}  ${s.codigo}  ${fase(s)}  ${s.publicada ? 'publicada' : 'sin publicar'}`);
    if (hecha) console.log(`  cerró el ${cuando(cierreEfectivo(s))}${alta ? ` con ${s.pujas.length} pujas, la más alta de ${euros(alta.importe)}` : ' sin pujas'}`);
    else {
      console.log(`  ${alta ? `va por ${euros(alta.importe)} (paleta ${alta.paleta}), ${s.pujas.length} pujas, la siguiente desde ${euros(minima(s))}` : `sale en ${euros(s.salida)}, sin pujas`}. ${typeof s.incremento === 'number' ? `Sube de ${s.incremento} en ${s.incremento} €` : 'Sube según la escala'}.`);
      console.log(`  cierra el ${cuando(cierreEfectivo(s))}${alargada(s) ? ` (alargada, estaba prevista a las ${hora(s.cierra)})` : ''}`);
      console.log(`  la próxima paleta nueva es la ${Math.max(0, ...(s.pujas ?? []).map((p) => p.paleta)) + 1}`);
    }
    if (s.adjudicada) console.log(`  adjudicada por ${euros(s.adjudicada.importe)} a la paleta ${s.adjudicada.paleta}`);
  }
  if (todas().length) console.log('\nLas pujas máximas no están aquí. Antes de apuntar una puja, mira en WhatsApp si quien va ganando dejó una.');
} else if (orden === 'nueva') {
  // El incremento es opcional. Sin él, o con la palabra «escala», cada puja sube lo que marca la escala.
  const [obra, salida, incremento, abre, cierra] = args.length >= 5 ? args : [args[0], args[1], 'escala', args[2], args[3]];
  if (!obra || !salida || !abre || !cierra) fin('Uso: npm run subasta -- nueva <obra> <salida> [<incremento>|escala] "<abre>" "<cierra>"');
  if (!existsSync(join(OBRAS, `${obra}.json`))) fin(`No existe la ficha «${obra}» en ${OBRAS}.`);
  if (existsSync(ruta(obra))) fin(`Ya existe una subasta con ese nombre: ${ruta(obra)}.`);
  const datos = {
    codigo: '', obra, salida: numero(salida, 'El precio de salida'), incremento: incremento === 'escala' ? null : numero(incremento, 'El incremento'),
    abre: enMadrid(abre), cierra: enMadrid(cierra),
    entrega: null, pago: null, nota: null, pujas: [], actualizado: null, adjudicada: null, desierta: false, publicada: false,
  };
  if (Date.parse(datos.cierra) <= Date.parse(datos.abre)) fin('El cierre tiene que ser posterior a la apertura.');
  const anio = datos.abre.slice(0, 4);
  const usados = todas().map((x) => lee(x).codigo).filter((c) => c?.startsWith(`S-${anio}-`)).map((c) => Number(c.split('-')[2]));
  datos.codigo = `S-${anio}-${String(Math.max(0, ...usados) + 1).padStart(2, '0')}`;
  guarda(obra, datos);
  console.log(`Creada ${ruta(obra)} con el código ${datos.codigo}. Sale en ${euros(datos.salida)} y ${datos.incremento ? `sube de ${datos.incremento} en ${datos.incremento} €` : 'sube según la escala'}.`);
  console.log(`Faltan «entrega» y «pago» (una frase cada una). Cuando esté lista: npm run subasta -- publicar ${obra}`);
} else if (orden === 'puja') {
  const [slug, importeTexto, paletaTexto, ...mas] = args;
  if (!slug || !importeTexto || !paletaTexto) fin('Uso: npm run subasta -- puja <subasta> <importe> <paleta> [<paleta>=<máximo> …] ["<hora>"]');
  const s = lee(slug); const importe = numero(importeTexto, 'El importe'); const paleta = numero(paletaTexto, 'La paleta');
  const horaTexto = mas.find((a) => !esMaxima(a));
  const cuandoIso = horaTexto ? enMadrid(horaTexto) : ahora();
  if (s.adjudicada || s.desierta) fin('Esta subasta ya está cerrada.');
  if (!forzar) {
    if (importe < minima(s)) fin(`La puja mínima ahora es de ${euros(minima(s))}. Si Carmen la ha aceptado igualmente, repite con --forzar.`);
    if (Date.parse(cuandoIso) < Date.parse(s.abre)) fin('Esa hora es anterior a la apertura. Si es correcto, repite con --forzar.');
    if (Date.parse(cuandoIso) >= Date.parse(cierreEfectivo(s))) fin(`Esa hora es posterior al cierre (${cuando(cierreEfectivo(s))}). Si el mensaje llegó antes, pon su hora de llegada entre comillas, o repite con --forzar.`);
  }
  // Las máximas que ya estaban son anteriores a esta puja, así que van delante.
  ronda(slug, s, [...leeMaximas(mas), { paleta, limite: importe, directa: true }], cuandoIso);
} else if (orden === 'maximas') {
  const [slug, ...mas] = args;
  const maximas = leeMaximas(mas);
  if (!slug || maximas.length === 0) fin('Uso: npm run subasta -- maximas <subasta> <paleta>=<máximo> [<paleta>=<máximo> …] ["<hora>"]. Pon primero la que llegó antes.');
  const s = lee(slug);
  const horaTexto = mas.find((a) => !esMaxima(a));
  const cuandoIso = horaTexto ? enMadrid(horaTexto) : ahora();
  if (s.adjudicada || s.desierta) fin('Esta subasta ya está cerrada.');
  if (!forzar) {
    if (Date.parse(cuandoIso) < Date.parse(s.abre)) fin('Esa hora es anterior a la apertura. Si es correcto, repite con --forzar.');
    if (Date.parse(cuandoIso) >= Date.parse(cierreEfectivo(s))) fin(`Esa hora es posterior al cierre (${cuando(cierreEfectivo(s))}). Si el mensaje llegó antes, pon su hora de llegada entre comillas, o repite con --forzar.`);
  }
  ronda(slug, s, maximas, cuandoIso);
} else if (orden === 'deshacer') {
  const [slug] = args; if (!slug) fin('Uso: npm run subasta -- deshacer <subasta>');
  const s = lee(slug);
  if (!s.pujas?.length) fin('No hay pujas que quitar.');
  if (s.adjudicada || s.desierta) fin('La subasta ya está cerrada. Si de verdad hay que cambiar las pujas, quita antes «adjudicada» o «desierta» del archivo.');
  // La última orden apuntó sus pujas al final y todas con la misma hora.
  const ultima = s.pujas[s.pujas.length - 1].hora;
  const quitadas = [];
  while (s.pujas.length && s.pujas[s.pujas.length - 1].hora === ultima) quitadas.unshift(s.pujas.pop());
  s.actualizado = ahora(); guarda(slug, s);
  const alta = masAlta(s);
  console.log(`Quitadas: ${quitadas.map((p) => `${euros(p.importe)} de la paleta ${p.paleta}`).join(', ')}. ${alta ? `Vuelve a ir ganando la paleta ${alta.paleta} con ${euros(alta.importe)}.` : 'La subasta se queda sin pujas.'}`);
} else if (orden === 'publicar') {
  const [slug] = args; if (!slug) fin('Uso: npm run subasta -- publicar <subasta>');
  const s = lee(slug);
  if (!s.entrega || !s.pago) fin('Faltan «entrega» o «pago» en el archivo. Son una frase cada una y salen tal cual en la página.');
  s.publicada = true; guarda(slug, s);
  console.log(`«${slug}» saldrá en la web al subir el cambio. Abre el ${cuando(s.abre)} y cierra el ${cuando(s.cierra)}.`);
  console.log(`Para los mensajes de anuncio y de última llamada: npm run subasta -- mensajes ${slug}`);
} else if (orden === 'mensajes') {
  const [slug] = args; if (!slug) fin('Uso: npm run subasta -- mensajes <subasta>');
  const s = lee(slug); const alta = masAlta(s); const enlace = `cdelri.art/subastas/${slug}/`;
  const va = alta ? `Ahora va en ${euros(alta.importe)} y la siguiente puja tiene que ser de ${euros(minima(s))} o más.` : `Todavía está en ${euros(s.salida)}.`;
  mensaje('Instagram o el estado de WhatsApp, al publicarla', `Saco a subasta ${titulo(s)}. Sale en ${euros(s.salida)}, abre el ${cuando(s.abre)} y cierra el ${cuando(s.cierra)}. Se puja por WhatsApp, sin registro y sin comisiones, y si no vas a estar pendiente me puedes dejar tu puja máxima. Todo está en ${enlace}`);
  mensaje('quien pidió que le avisaran, al abrir', `Hola, ya está abierta la subasta de ${titulo(s)}. Sale en ${euros(s.salida)} y cierra el ${cuando(s.cierra)}. Para pujar, entra en ${enlace} o contéstame con tu puja.`);
  mensaje('quien ha pujado, un día antes del cierre', `Hola, mañana cierra la subasta de ${titulo(s)}, el ${cuando(cierreEfectivo(s))}. ${va} Si no vas a estar pendiente, déjame tu puja máxima y pujo yo por ti.`);
  mensaje('quien ha pujado, un cuarto de hora antes del cierre', `Hola, quedan 15 minutos para que cierre la subasta de ${titulo(s)}. ${va} Si entra una puja en los últimos ${PRORROGA_MIN} minutos, el cierre se alarga ${PRORROGA_MIN} minutos más.`);
} else if (orden === 'cerrar') {
  const [slug] = args; if (!slug) fin('Uso: npm run subasta -- cerrar <subasta> [--sin-venta] [--forzar]');
  const s = lee(slug); const alta = masAlta(s); const cierre = cierreEfectivo(s);
  if (Date.now() < Date.parse(cierre) && !forzar) fin(`Todavía no ha llegado la hora de cierre (${cuando(cierre)}). Para cerrarla antes, repite con --forzar.`);
  if ((s.adjudicada || s.desierta) && !forzar && !banderas.has('--sin-venta')) fin('Esta subasta ya está cerrada. Para volver a cerrarla desde cero, repite con --forzar.');
  if (!alta || banderas.has('--sin-venta')) {
    s.adjudicada = null; s.desierta = true; s.actualizado = ahora(); guarda(slug, s);
    console.log(alta ? 'Queda como terminada sin venta. Así sale en la web.' : 'La subasta cerró sin pujas. Así sale en la web.');
    process.exit(0);
  }
  s.adjudicada = { importe: alta.importe, paleta: alta.paleta }; s.desierta = false;
  s.actualizado = ahora(); guarda(slug, s);
  console.log(`Adjudicada por ${euros(alta.importe)} a la paleta ${alta.paleta}. Cerró el ${cuando(cierre)}.`);
  console.log(`Cuando esté pagada, cambia el estado de la obra a "vendida" en ${join(OBRAS, `${s.obra}.json`)}.`);
  mensaje(`la paleta ${alta.paleta}, que ha ganado`, `Hola, has ganado la subasta de ${titulo(s)} por ${euros(alta.importe)}. ¡Enhorabuena! ${s.pago ?? ''} ${s.entrega ?? ''} Dime tu nombre completo y, si hay envío, la dirección, y te mando el justificante con todo por escrito.`);
  mensaje('el resto de quienes pujaron', `Hola, la subasta de ${titulo(s)} ha terminado en ${euros(alta.importe)}. Esta vez no ha sido para ti, pero gracias por pujar. Si quieres que te avise de la próxima, dímelo.`);
  justificante(s, s.adjudicada);
  const segunda = ranking(s)[1];
  if (segunda) console.log(`\nSi no se paga en plazo, la segunda puja más alta es de ${euros(segunda.importe)}, de la paleta ${segunda.paleta}: npm run subasta -- segunda ${slug}`);
} else if (orden === 'segunda') {
  const [slug] = args; if (!slug) fin('Uso: npm run subasta -- segunda <subasta>');
  const s = lee(slug);
  if (!s.adjudicada) fin(`Esta subasta todavía no está adjudicada. Primero: npm run subasta -- cerrar ${slug}`);
  const lista = ranking(s);
  const i = lista.findIndex((p) => p.paleta === s.adjudicada.paleta);
  const siguiente = i >= 0 ? lista[i + 1] : undefined;
  if (!siguiente) fin(`No queda ninguna puja de otra paleta. Si nadie va a pagar: npm run subasta -- cerrar ${slug} --sin-venta`);
  const antes = s.adjudicada;
  s.adjudicada = { importe: siguiente.importe, paleta: siguiente.paleta };
  s.actualizado = ahora(); guarda(slug, s);
  console.log(`La paleta ${antes.paleta} no ha pagado. Ahora la subasta queda para la paleta ${siguiente.paleta} por ${euros(siguiente.importe)}, si acepta.`);
  mensaje(`la paleta ${siguiente.paleta}`, `Hola, quien ganó la subasta de ${titulo(s)} no ha completado el pago. Tu puja de ${euros(siguiente.importe)} fue la siguiente más alta, así que te ofrezco el cuadro por ese importe. ¿Te interesa? Dime algo en los próximos dos días.`);
  console.log('\nSi acepta, este es su justificante. Si no acepta, vuelve a pasar «segunda», o cierra sin venta si no queda nadie: npm run subasta -- cerrar ' + slug + ' --sin-venta');
  justificante(s, s.adjudicada);
} else {
  console.log('Órdenes: ver, nueva, puja, maximas, deshacer, publicar, mensajes, cerrar, segunda. Las instrucciones están al principio de scripts/subasta.mjs y en src/content/subastas/LEEME.md.');
}
