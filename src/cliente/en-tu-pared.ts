// «En tu pared»: la persona hace una foto de su pared, marca algo que sabe cuánto mide y ve un cuadro a escala encima.
// La foto se abre en el navegador y no sale de él. Las cuentas están en pared-geometria.ts y la foto final, en pared-exportar.ts.
import { paredDeEjemplo } from './pared-ejemplo';
import {
  anchoTotal, distancia, duro, enLetras, otraMedida, pxPorCm, sitioInicial, textoMedida,
  type Medida, type ObraPared, type Punto,
} from './pared-geometria';
import { compartir, componer, guardar, puedeCompartir, sombra } from './pared-exportar';

const LADO_FOTO = 2000; // lado largo de la foto una vez abierta, en píxeles
const LUPA = 120; // tamaño de la lupa en pantalla
const AUMENTO = 3;

function iniciar(raiz: HTMLElement) {
  const $ = <T extends Element>(sel: string) => raiz.querySelector(sel) as T;
  const obras: ObraPared[] = JSON.parse(raiz.dataset.obras ?? '[]');
  const numero = raiz.dataset.numero ?? '';
  const hueco = Number(raiz.dataset.hueco ?? 5);
  const pagina = raiz.dataset.pagina ?? location.href;
  if (!obras.length) return;

  const vista = $<HTMLElement>('[data-vista]');
  const escenario = $<HTMLElement>('[data-escenario]');
  const cuadro = $<HTMLElement>('[data-cuadro]');
  const linea = $<SVGSVGElement>('[data-linea]');
  const etiqueta = $<HTMLElement>('[data-etiqueta]');
  const marcas = [...raiz.querySelectorAll<HTMLButtonElement>('[data-marca]')];
  const lupa = $<HTMLCanvasElement>('[data-lupa]');
  const estado = $<HTMLElement>('[data-estado]');
  const archivo = $<HTMLInputElement>('[data-archivo]');
  const botonEjemplo = $<HTMLButtonElement>('[data-ejemplo]');
  const campoMedida = $<HTMLInputElement>('[data-medida]');
  const salidaTamano = $<HTMLOutputElement>('[data-tamano]');
  const etiquetaTamano = $<HTMLElement>('#pared-tamano');
  const notaTamano = $<HTMLElement>('[data-tamano-nota]');
  const botonReal = $<HTMLButtonElement>('[data-real]');
  const enlaceFicha = $<HTMLAnchorElement>('[data-ficha]');
  const botonGuardar = $<HTMLButtonElement>('[data-guardar]');
  const botonCompartir = $<HTMLButtonElement>('[data-compartir]');
  const enlaceWhatsapp = $<HTMLAnchorElement>('[data-whatsapp]');

  // Estado: todo en píxeles de la foto, salvo las medidas, que van en centímetros.
  let foto = null as unknown as HTMLCanvasElement;
  let propia = false;
  let puntos: [Punto, Punto] = [{ x: 0, y: 0 }, { x: 1, y: 0 }];
  let medida = 200;
  let obra = obras[0];
  let tamano: Medida = { ancho: obra.ancho, alto: obra.alto };
  let centro: Punto = { x: 0, y: 0 };
  let movido = false; // si la persona ha movido el cuadro, ya no se recoloca solo
  let lienzos: HTMLImageElement[] = [];
  let escala = 1; // píxeles de pantalla por píxel de la foto
  let pedido = 0;

  const real = (): Medida => ({ ancho: obra.ancho, alto: obra.alto });
  const esReal = () => tamano.ancho === obra.ancho && tamano.alto === obra.alto;
  const ppc = () => pxPorCm(puntos, medida);

  // ---------- la foto ----------
  function ponerFoto(nueva: HTMLCanvasElement, suya: boolean, marcasIniciales: [Punto, Punto], medidaInicial?: number) {
    if (foto) foto.remove();
    foto = nueva;
    foto.className = 'foto';
    foto.setAttribute('aria-hidden', 'true');
    escenario.prepend(foto);
    propia = suya;
    puntos = marcasIniciales;
    if (medidaInicial) { medida = medidaInicial; campoMedida.value = String(medida); }
    movido = false;
    botonEjemplo.hidden = !suya;
    raiz.classList.toggle('con-foto', suya);
    medir(true);
    recolocar();
    pinta();
    datosDeObra();
  }

  function ejemplo() {
    const e = paredDeEjemplo();
    ponerFoto(e.lienzo, false, e.puntos, e.medida);
    cuenta();
  }

  function abrir(file: File) {
    if (!file.type.startsWith('image/')) { aviso('Eso no parece una foto. Prueba con otra.'); return; }
    aviso('Abriendo la foto…');
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      // Se reduce a un tamaño manejable. El navegador ya la endereza si el móvil la hizo de lado.
      const e = Math.min(1, LADO_FOTO / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * e); c.height = Math.round(img.naturalHeight * e);
      const ctx = c.getContext('2d')!;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      // Marcas iniciales: una raya horizontal en la mitad de la foto, para llevarla a los extremos del sofá.
      const W = c.width, H = c.height;
      ponerFoto(c, true, [{ x: W * 0.25, y: H * 0.62 }, { x: W * 0.75, y: H * 0.62 }]);
      aviso('Ahora lleva las dos marcas a los extremos de algo que sepas cuánto mide.');
      marcas[0].focus({ preventScroll: true });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      aviso('No he podido abrir esa foto. Prueba con otra o hazla con la cámara del móvil.');
    };
    img.src = url;
  }

  // ---------- tamaño en pantalla ----------
  // El alto disponible se toma una vez, porque en el móvil cambia al esconderse la barra del navegador y el dibujo bailaría.
  let altoPantalla = window.innerHeight;
  let anchoAntes = 0;
  function medir(forzar = false) {
    if (!foto) return;
    const cs = getComputedStyle(vista);
    const ancho = vista.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (!forzar && ancho === anchoAntes) return;
    if (ancho !== anchoAntes) altoPantalla = window.innerHeight;
    anchoAntes = ancho;
    const ancha = matchMedia('(min-width: 60rem)').matches;
    const alto = Math.max(240, altoPantalla * (ancha ? 0.78 : 0.56));
    escala = Math.min(ancho / foto.width, alto / foto.height);
    escenario.style.width = `${foto.width * escala}px`;
    escenario.style.height = `${foto.height * escala}px`;
  }

  // ---------- el cuadro ----------
  function recolocar() {
    if (movido || !foto) return;
    centro = sitioInicial(puntos, tamano.alto, ppc(), foto.width, foto.height);
  }

  async function elegir(nueva: ObraPared, desdeUrl = false) {
    obra = nueva;
    tamano = real();
    const yo = ++pedido;
    // Mientras llegan las fotos, cada lienzo es un rectángulo de color con su medida ya a escala.
    cuadro.replaceChildren(...obra.lienzos.map((_, i) => {
      const s = document.createElement('span');
      s.style.setProperty('--i', String(i));
      return s;
    }));
    cuadro.classList.add('cargando');
    lienzos = [];
    recolocar();
    pinta();
    datosDeObra();
    const imgs = obra.lienzos.map((src, i) => {
      const im = new Image();
      im.decoding = 'async'; im.alt = ''; im.draggable = false;
      im.style.setProperty('--i', String(i));
      im.src = src;
      return im;
    });
    try { await Promise.all(imgs.map((im) => im.decode())); } catch { /* se pinta con lo que haya */ }
    if (yo !== pedido) return;
    lienzos = imgs;
    cuadro.replaceChildren(...imgs);
    cuadro.classList.remove('cargando');
    if (!desdeUrl) {
      const u = new URL(location.href);
      u.searchParams.set('obra', obra.slug);
      history.replaceState(null, '', u);
    }
    cuenta();
  }

  function cambiarTamano(sentido: 1 | -1) {
    tamano = otraMedida(real(), tamano, obra.paneles, sentido);
    recolocar();
    pinta();
    datosDeObra();
    cuenta();
  }

  // ---------- pintar ----------
  let pendiente = 0;
  const pinta = () => { if (!pendiente) pendiente = requestAnimationFrame(() => { pendiente = 0; pintaYa(); }); };

  function pintaYa() {
    if (!foto) return;
    const k = escala;
    marcas.forEach((m, i) => { m.style.left = `${puntos[i].x * k}px`; m.style.top = `${puntos[i].y * k}px`; });
    const [a, b] = puntos;
    const W = foto.width * k, H = foto.height * k;
    linea.setAttribute('viewBox', `0 0 ${W} ${H}`);
    linea.querySelectorAll('line').forEach((l) => {
      l.setAttribute('x1', String(a.x * k)); l.setAttribute('y1', String(a.y * k));
      l.setAttribute('x2', String(b.x * k)); l.setAttribute('y2', String(b.y * k));
    });
    // La etiqueta va en el centro de la raya, algo separada hacia arriba para no tapar lo que se mide.
    etiqueta.textContent = duro(`${medida} cm`);
    const mx = ((a.x + b.x) / 2) * k, my = ((a.y + b.y) / 2) * k;
    etiqueta.style.left = `${mx}px`; etiqueta.style.top = `${my}px`;
    pintaCuadro();
  }

  function pintaCuadro() {
    if (!foto) return;
    const k = escala, p = ppc();
    const w = tamano.ancho * p * k, h = tamano.alto * p * k, g = hueco * p * k;
    const total = anchoTotal(tamano, obra.paneles, hueco) * p * k;
    cuadro.style.width = `${total}px`; cuadro.style.height = `${h}px`;
    cuadro.style.left = `${centro.x * k - total / 2}px`; cuadro.style.top = `${centro.y * k - h / 2}px`;
    const s = sombra(p * k);
    const sombraCss = `${s.x}px ${s.y}px ${s.difuminado}px rgba(0, 0, 0, 0.3)`;
    cuadro.style.setProperty('--panel', `${w}px`);
    cuadro.style.setProperty('--hueco', `${g}px`);
    cuadro.style.setProperty('--sombra', sombraCss);
  }

  // ---------- textos ----------
  let temporizador = 0;
  function aviso(t: string) { estado.textContent = duro(t); }
  /** Resume lo que se ve, después de una pausa para no repetirlo a cada movimiento. */
  function cuenta() {
    clearTimeout(temporizador);
    temporizador = window.setTimeout(() => {
      const donde = propia ? 'en tu foto' : 'en la pared de ejemplo';
      const que = esReal() ? `“${obra.titulo}”, ${textoMedida(tamano, obra.paneles)}` : `Uno como “${obra.titulo}”, de ${textoMedida(tamano, obra.paneles)}`;
      aviso(`${que}, ${donde}.`);
    }, 350);
  }

  function datosDeObra() {
    const n = obra.paneles;
    salidaTamano.value = duro(`${tamano.ancho} × ${tamano.alto} cm`);
    etiquetaTamano.textContent = n > 1 ? 'Medida de cada lienzo' : 'Medida';
    const conjunto = n > 1 ? ` Son ${enLetras(n)} lienzos y, con ${hueco} cm entre ellos, ocupan ${anchoTotal(tamano, n, hueco)} cm de pared.` : '';
    notaTamano.textContent = duro((esReal()
      ? 'Es su medida real.'
      : `Su medida real es ${obra.ancho} × ${obra.alto} cm, y en esta te pinto uno parecido.`) + conjunto);
    botonReal.hidden = esReal();
    enlaceFicha.href = obra.ficha;
    enlaceFicha.textContent = `Ver la ficha de “${obra.titulo}”`;
    cuadro.setAttribute('aria-label', `“${obra.titulo}”, ${textoMedida(tamano, obra.paneles)}. Arrástralo o muévelo con las flechas.`);
    enlaceWhatsapp.href = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje())}`;
  }

  function mensaje(): string {
    const nombre = `“${obra.titulo}” (${obra.ref})`;
    const adjunto = propia ? ' Te mando la foto.' : '';
    const donde = propia ? 'en una foto de mi pared' : 'en la pared de ejemplo de tu web';
    if (!esReal()) return `Hola Carmen, he probado ${donde} un cuadro como ${nombre}, pero de ${textoMedida(tamano, obra.paneles)}, y me gustaría encargártelo.${adjunto}`;
    const que: Record<string, string> = {
      disponible: 'y me interesa. ¿Sigue disponible?',
      reservada: 'y me gusta mucho. Avísame si se libera.',
      vendida: 'y me gustaría encargarte uno parecido.',
      'encargo-entregado': 'y me gustaría encargarte uno parecido.',
      'obra-de-estudio': 'y me gustaría encargarte uno parecido.',
    };
    return `Hola Carmen, he probado ${nombre} ${donde} ${que[obra.estado] ?? 'y quería preguntarte por él.'}${adjunto}`;
  }

  const pie = () => (esReal()
    ? `“${obra.titulo}”, ${textoMedida(tamano, obra.paneles)}`
    : `Como “${obra.titulo}”, pero de ${textoMedida(tamano, obra.paneles)}`);

  // ---------- arrastrar ----------
  const dentro = (p: Punto): Punto => ({ x: Math.min(foto.width, Math.max(0, p.x)), y: Math.min(foto.height, Math.max(0, p.y)) });

  function arrastrable(el: HTMLElement, alEmpezar: () => Punto, alMover: (p: Punto) => void, alSoltar?: () => void) {
    let inicio: { x: number; y: number; desde: Punto } | null = null;
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      inicio = { x: e.clientX, y: e.clientY, desde: alEmpezar() };
      el.classList.add('arrastrando');
    });
    el.addEventListener('pointermove', (e) => {
      if (!inicio) return;
      alMover({ x: inicio.desde.x + (e.clientX - inicio.x) / escala, y: inicio.desde.y + (e.clientY - inicio.y) / escala });
    });
    const fin = () => { if (!inicio) return; inicio = null; el.classList.remove('arrastrando'); alSoltar?.(); };
    el.addEventListener('pointerup', fin);
    el.addEventListener('pointercancel', fin);
  }

  marcas.forEach((m, i) => {
    arrastrable(m, () => ({ ...puntos[i] }), (p) => {
      // Las dos marcas no pueden juntarse del todo, porque la medida se haría infinita.
      const nuevo = dentro(p);
      if (distancia(nuevo, puntos[1 - i]) < 8) return;
      puntos[i] = nuevo;
      recolocar(); pinta(); mueveLupa(puntos[i]);
    }, () => { lupa.hidden = true; cuenta(); });
    m.addEventListener('keydown', (e) => {
      const d = flechas(e, 1 / escala);
      if (!d) return;
      const nuevo = dentro({ x: puntos[i].x + d.x, y: puntos[i].y + d.y });
      if (distancia(nuevo, puntos[1 - i]) < 8) return;
      puntos[i] = nuevo;
      recolocar(); pinta(); cuenta();
    });
  });

  arrastrable(cuadro, () => ({ ...centro }), (p) => { movido = true; centro = dentro(p); pinta(); }, cuenta);
  cuadro.addEventListener('keydown', (e) => {
    const d = flechas(e, ppc());
    if (!d) return;
    movido = true;
    centro = dentro({ x: centro.x + d.x, y: centro.y + d.y });
    pinta(); cuenta();
  });

  /** Flechas del teclado: un paso por pulsación y diez con mayúsculas. */
  function flechas(e: KeyboardEvent, paso: number): Punto | null {
    const dir: Record<string, Punto> = { ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 } };
    const d = dir[e.key];
    if (!d) return null;
    e.preventDefault();
    const n = paso * (e.shiftKey ? 10 : 1);
    return { x: d.x * n, y: d.y * n };
  }

  // La lupa sale al arrastrar una marca, en la esquina contraria, para que el dedo no tape lo que se mide.
  function mueveLupa(p: Punto) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (lupa.width !== LUPA * dpr) { lupa.width = LUPA * dpr; lupa.height = LUPA * dpr; }
    lupa.hidden = false;
    lupa.classList.toggle('derecha', p.x * escala < escenario.clientWidth / 2);
    const ctx = lupa.getContext('2d')!;
    const r = LUPA / (2 * AUMENTO * escala);
    ctx.fillStyle = '#ECEDED';
    ctx.fillRect(0, 0, lupa.width, lupa.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(foto, p.x - r, p.y - r, 2 * r, 2 * r, 0, 0, lupa.width, lupa.height);
    const m = lupa.width / 2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'; ctx.lineWidth = 3 * dpr;
    cruz(ctx, m); ctx.strokeStyle = '#252930'; ctx.lineWidth = 1 * dpr; cruz(ctx, m);
  }
  function cruz(ctx: CanvasRenderingContext2D, m: number) {
    ctx.beginPath(); ctx.moveTo(m, m * 0.35); ctx.lineTo(m, m * 1.65); ctx.moveTo(m * 0.35, m); ctx.lineTo(m * 1.65, m); ctx.stroke();
  }

  // ---------- mandos ----------
  archivo.addEventListener('change', () => { const f = archivo.files?.[0]; if (f) abrir(f); archivo.value = ''; });
  botonEjemplo.addEventListener('click', () => { ejemplo(); aviso('Has vuelto a la pared de ejemplo.'); });

  function leerMedida() {
    const v = Number(String(campoMedida.value).replace(/[^0-9]/g, ''));
    if (!(v >= 10 && v <= 1000)) { aviso('Pon una medida entre 10 y 1000 cm.'); return; }
    medida = v;
    recolocar(); pinta(); datosDeObra(); cuenta();
  }
  campoMedida.addEventListener('input', leerMedida);
  raiz.querySelector('[data-medida-menos]')!.addEventListener('click', () => { campoMedida.value = String(Math.max(10, medida - 10)); leerMedida(); });
  raiz.querySelector('[data-medida-mas]')!.addEventListener('click', () => { campoMedida.value = String(Math.min(1000, medida + 10)); leerMedida(); });

  raiz.querySelectorAll<HTMLInputElement>('input[name="pared-obra"]').forEach((r) => r.addEventListener('change', () => {
    const o = obras.find((x) => x.slug === r.value);
    if (o) elegir(o);
  }));
  raiz.querySelector('[data-mas-pequeno]')!.addEventListener('click', () => cambiarTamano(-1));
  raiz.querySelector('[data-mas-grande]')!.addEventListener('click', () => cambiarTamano(1));
  botonReal.addEventListener('click', () => { tamano = real(); recolocar(); pinta(); datosDeObra(); cuenta(); });

  async function imagenFinal() {
    if (!lienzos.length) throw new Error('El cuadro aún no ha cargado');
    return componer({ foto, lienzos, centro, ppc: ppc(), ancho: tamano.ancho, alto: tamano.alto, hueco, pie: pie(), firma: 'Carmen del Río, cdelri.art' });
  }
  const nombreArchivo = () => `cuadro-en-tu-pared-${obra.slug}.jpg`;
  botonGuardar.addEventListener('click', async () => {
    botonGuardar.disabled = true;
    try { guardar(await imagenFinal(), nombreArchivo()); aviso('La foto se ha guardado en tus descargas.'); } catch { aviso('No he podido preparar la foto. Prueba otra vez.'); }
    botonGuardar.disabled = false;
  });
  if (puedeCompartir()) {
    botonCompartir.hidden = false;
    botonCompartir.addEventListener('click', async () => {
      botonCompartir.disabled = true;
      const texto = `${esReal() ? `Así quedaría “${obra.titulo}”, de Carmen del Río` : `Así quedaría un cuadro como “${obra.titulo}”, de Carmen del Río, a ${textoMedida(tamano, obra.paneles)}`}. Lo he probado en ${pagina}`;
      try { if (!(await compartir(await imagenFinal(), nombreArchivo(), texto))) aviso('No se ha podido compartir. Guarda la foto y mándala desde tu galería.'); } catch { aviso('No he podido preparar la foto. Prueba otra vez.'); }
      botonCompartir.disabled = false;
    });
  }

  let redimension = 0;
  window.addEventListener('resize', () => { cancelAnimationFrame(redimension); redimension = requestAnimationFrame(() => { medir(); pinta(); }); });

  // ---------- arranque ----------
  const pedida = new URL(location.href).searchParams.get('obra');
  const inicial = obras.find((o) => o.slug === pedida) ?? obras[0];
  const radio = raiz.querySelector<HTMLInputElement>(`input[name="pared-obra"][value="${CSS.escape(inicial.slug)}"]`);
  if (radio) {
    radio.checked = true;
    // La lista de cuadros se desliza de lado hasta el elegido, sin mover la página.
    const tarjeta = radio.closest('label'), lista = tarjeta?.parentElement;
    if (tarjeta && lista) lista.scrollLeft = tarjeta.offsetLeft - (lista.clientWidth - tarjeta.clientWidth) / 2;
  }
  obra = inicial;
  tamano = real();
  ejemplo();
  elegir(inicial, true);
  raiz.classList.add('activa');
}

document.querySelectorAll<HTMLElement>('[data-pared]').forEach(iniciar);
