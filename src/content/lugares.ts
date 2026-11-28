// Los lugares con nombre que ha pintado Carmen, para la página /lugares/.
// La página lee el campo «lugar» de cada ficha. Aquí se dice a qué zona pertenece cada lugar y dónde cae en el mapa.
// Cuando una ficha traiga un lugar nuevo, se añade aquí con su zona y sus coordenadas. Si no se añade, la web
// lo enseña igual, en «Otros lugares» y sin punto en el mapa, así que nada se rompe.

export interface Lugar {
  /** Cómo se nombra en la página, sin la región detrás. */
  nombre: string;
  zona: string;
  /** Longitud y latitud en grados. Solo los lugares de la España peninsular llevan punto en el mapa. */
  lon?: number;
  lat?: number;
}

/** Orden en que salen las zonas, de oeste a este por el norte y luego hacia el sur. */
export const ZONAS = ['Galicia', 'Asturias', 'Cantabria', 'País Vasco', 'Aragón', 'Madrid', 'Andalucía', 'Fuera de España'];
/** Las zonas que cuentan como «el norte» en la frase de la entrada. */
export const NORTE = ['Galicia', 'Asturias', 'Cantabria', 'País Vasco'];
export const OTROS = 'Otros lugares';

/** La clave es el campo «lugar» de la ficha, escrito igual. */
export const LUGARES: Record<string, Lugar> = {
  'Santo André de Teixido, Galicia': { nombre: 'Santo André de Teixido', zona: 'Galicia', lon: -7.983, lat: 43.709 },
  // Carmen escribió «Playa Os Castelos, Galicia». Hay una playa con ese nombre en O Vicedo, en Lugo, y ahí está el punto. Por confirmar con ella.
  'Playa Os Castelos, Galicia': { nombre: 'Playa Os Castelos', zona: 'Galicia', lon: -7.668, lat: 43.737 },
  'Playa de Covas, Viveiro, Galicia': { nombre: 'Playa de Covas, en Viveiro', zona: 'Galicia', lon: -7.612, lat: 43.668 },
  'Covadonga, Asturias': { nombre: 'Covadonga', zona: 'Asturias', lon: -5.055, lat: 43.308 },
  'Playa de Andrín, Asturias': { nombre: 'Playa de Andrín', zona: 'Asturias', lon: -4.713, lat: 43.405 },
  'Peñamellera Baja, Asturias': { nombre: 'Peñamellera Baja', zona: 'Asturias', lon: -4.585, lat: 43.321 },
  'Playa de Arnía, Cantabria': { nombre: 'Playa de Arnía', zona: 'Cantabria', lon: -3.917, lat: 43.471 },
  'Playa de Berria, Cantabria': { nombre: 'Playa de Berria', zona: 'Cantabria', lon: -3.464, lat: 43.463 },
  'Playa de Zarautz': { nombre: 'Playa de Zarautz', zona: 'País Vasco', lon: -2.17, lat: 43.286 },
  Formigal: { nombre: 'Formigal', zona: 'Aragón', lon: -0.378, lat: 42.775 },
  Madrid: { nombre: 'Madrid', zona: 'Madrid', lon: -3.703, lat: 40.417 },
  'El Puerto de Santa María': { nombre: 'El Puerto de Santa María', zona: 'Andalucía', lon: -6.233, lat: 36.598 },
  Lovaina: { nombre: 'Lovaina', zona: 'Fuera de España' },
  'Florencia, Italia': { nombre: 'Florencia', zona: 'Fuera de España' },
};

/** Cómo se nombra una obra en el índice cuando el nombre del lugar no basta. La clave es el nombre del archivo de la ficha. */
export const ETIQUETAS: Record<string, string> = {
  'cdr-2022-06': 'Playa de Berria, en dos lienzos',
  'corzos-en-penamellera-baja': 'Peñamellera Baja, con sus corzos',
  'familia-de-esquiadores-en-formigal': 'Formigal, con una familia esquiando',
  'invitacion-santa-barbara-real-casino': 'Santa Bárbara y el Real Casino, en una invitación',
  'tres-piezas-para-un-cafe-de-madrid': 'Tres piezas para un café',
  'invitacion-iglesia-prioral': 'La Iglesia Prioral de El Puerto de Santa María, en una invitación',
  'biblioteca-y-ayuntamiento-de-lovaina': 'Lovaina, con su biblioteca y su ayuntamiento',
  'florencia-cuaderno-de-viajes': 'Florencia, en un cuaderno de viajes',
};

// Contorno de la España peninsular, sacado de Natural Earth a escala 1:50.000.000 y simplificado.
// Va con su proyección, para que los puntos de los lugares caigan en su sitio a partir de la longitud y la latitud.
export const MAPA = {
  ancho: 620,
  alto: 502,
  lon0: -9.2359,
  lat1: 43.7653,
  k: 63.2797,
  cos: 0.766044,
  margen: 6,
  contorno: 'M366.7 28.6L366.9 30.8L368.6 33.9L374.9 36.5L382.4 37.5L385.4 39.3L385.6 41.9L384.7 45.0L381.9 49.9L384.5 52.1L387.3 52.0L389.8 48.3L390.6 48.1L391.3 50.6L396.7 53.1L408.4 57.6L416.8 58.3L417.8 60.2L425.4 67.2L430.4 67.1L434.4 66.5L437.2 65.2L439.1 65.4L443.7 68.0L451.7 74.1L463.4 72.1L466.0 73.9L471.9 73.5L478.8 74.3L484.3 74.1L485.4 67.1L486.3 64.8L487.5 64.2L490.8 64.7L502.7 68.4L512.3 72.6L516.4 72.8L519.1 74.0L522.9 80.0L522.4 83.0L522.9 88.5L524.0 90.0L528.1 89.7L536.3 85.9L547.2 90.7L550.0 95.0L552.2 95.3L560.4 91.0L578.2 95.9L582.2 96.2L583.1 92.8L593.9 88.8L597.6 88.2L606.5 90.5L609.5 90.5L610.7 94.4L613.1 96.0L614.0 99.4L609.8 101.2L607.2 101.5L606.5 107.4L607.5 109.2L610.0 110.7L610.7 112.4L611.2 121.2L606.3 126.5L599.3 132.4L565.7 151.4L557.6 160.7L554.7 162.8L529.7 168.6L512.1 174.8L503.7 177.0L488.4 192.2L492.4 193.4L496.9 198.6L495.3 200.9L488.7 204.4L485.7 205.5L484.2 204.9L482.6 205.4L471.4 224.1L461.3 237.6L455.7 243.4L450.1 252.1L437.9 274.7L437.7 281.2L443.9 303.6L447.2 309.5L452.1 314.5L461.3 318.6L463.4 322.8L460.3 326.8L451.2 333.8L435.3 343.3L428.5 350.7L427.1 358.0L422.4 361.3L420.6 371.4L417.2 380.3L414.2 385.4L413.8 389.1L418.7 394.2L416.3 396.4L413.8 397.4L389.4 398.6L374.2 409.6L366.5 419.4L359.7 437.5L351.4 448.3L347.7 450.2L341.9 445.5L334.8 444.8L327.8 446.4L324.3 450.0L318.6 452.1L313.0 450.4L301.1 449.4L295.7 449.6L287.3 452.6L280.2 450.6L268.1 449.6L241.9 451.9L238.8 453.1L235.5 457.6L227.1 465.3L214.5 465.6L203.0 470.6L200.2 473.8L195.3 482.4L193.8 488.8L192.9 488.9L191.7 487.4L189.8 487.8L188.9 492.8L184.5 495.0L181.0 495.7L172.1 491.8L164.8 485.8L161.0 485.5L154.7 476.3L151.9 470.4L150.0 464.1L149.8 459.6L144.2 457.1L142.8 451.2L147.0 443.8L150.3 440.5L152.4 439.6L147.4 439.9L143.7 444.8L139.0 437.0L120.0 421.8L121.2 418.4L121.0 416.4L117.9 420.5L115.6 421.6L105.8 420.9L94.7 422.8L89.9 397.1L92.9 388.1L96.0 384.3L100.2 376.8L105.5 370.4L113.3 368.0L116.5 359.0L115.6 358.5L109.3 359.4L97.8 341.9L100.6 329.7L100.8 325.6L103.7 322.0L108.3 318.5L112.1 313.5L114.0 308.4L114.5 303.9L112.3 300.7L106.0 299.0L99.5 286.1L98.1 278.1L92.7 273.6L88.4 265.7L92.4 264.5L108.6 264.4L112.6 262.4L115.6 257.0L118.7 248.2L119.4 242.8L118.4 240.6L113.0 235.3L112.8 233.6L113.7 231.1L121.2 225.3L123.6 222.5L121.7 218.2L121.5 216.3L122.4 213.7L122.6 205.1L123.3 202.9L122.4 195.1L121.4 188.7L117.9 180.4L118.6 178.6L120.1 177.0L125.2 174.2L129.4 167.4L135.5 161.8L143.3 157.3L148.8 152.2L151.0 148.4L152.6 147.3L152.1 145.5L151.0 142.9L147.9 140.4L143.9 138.9L136.5 138.5L135.8 136.4L135.8 125.6L135.0 123.2L132.9 121.3L128.7 121.9L125.2 120.4L122.4 120.0L120.8 121.1L113.0 120.8L107.2 118.9L104.9 120.6L104.3 124.3L101.3 126.3L94.8 128.3L89.6 128.0L84.7 126.7L80.9 124.8L70.9 125.9L69.7 125.1L61.3 129.5L58.5 129.6L57.5 129.1L55.0 124.3L55.6 122.3L59.6 116.5L59.2 115.2L57.5 113.3L55.6 109.3L52.9 109.0L50.3 110.5L37.4 114.3L32.9 117.2L28.2 121.5L24.7 122.3L23.3 121.0L22.9 111.0L32.4 100.4L30.6 99.6L26.4 99.7L26.6 96.5L28.7 95.1L30.6 91.7L26.6 88.0L27.1 79.7L26.6 77.2L18.0 80.7L15.8 80.2L15.8 75.8L20.5 69.2L21.0 67.2L15.4 66.2L11.2 62.9L6.0 55.9L6.0 52.1L8.8 43.5L16.3 39.3L23.6 33.2L33.6 34.3L39.9 33.1L53.8 26.7L53.6 23.0L51.9 20.3L53.5 17.8L65.7 10.5L73.0 9.7L80.5 6.0L85.6 8.4L89.9 7.6L95.0 10.4L101.6 16.8L111.4 19.4L119.3 17.3L132.9 17.0L139.9 17.8L152.1 16.2L159.0 16.8L170.2 13.6L179.1 17.5L196.0 19.4L206.2 22.7L234.4 28.1L244.7 28.2L259.0 25.1L265.2 22.8L270.7 24.2L278.9 21.6L283.0 22.0L288.0 25.9L306.2 30.9L310.9 26.7L314.4 25.7L327.3 28.3L340.4 33.7L347.2 34.0L357.1 32.6Z',
};

/** De longitud y latitud a coordenadas del dibujo. */
export const proyecta = (lon: number, lat: number): [number, number] => [
  Math.round((MAPA.margen + (lon - MAPA.lon0) * MAPA.cos * MAPA.k) * 10) / 10,
  Math.round((MAPA.margen + (MAPA.lat1 - lat) * MAPA.k) * 10) / 10,
];
