// Preguntas típicas, por tema. Es el único sitio donde se escriben: de aquí salen las de cada apartado y la página de preguntas frecuentes.
// Solo llevan lo que se sabe. Lo que depende de Carmen (precios, plazos, envíos) lo dice así y manda a WhatsApp.
import { GRUPO, PRECIO_DESDE, TALLER } from './talleres';
import { ESCALA, PRORROGA_MIN } from '../lib/subastas';
import { enumera } from '../lib/site';

// La escala de pujas dicha en una frase, sacada de la misma tabla que usa la web.
const tramos = ESCALA.map((e, i) => (i === 0 ? `por debajo de ${e.hasta} € se sube de ${e.sube} en ${e.sube}` : e.hasta === Infinity ? `a partir de ahí de ${e.sube} en ${e.sube}` : `hasta ${e.hasta} € de ${e.sube} en ${e.sube}`));
const escalaFrase = enumera(tramos).replace(/^./, (c) => c.toUpperCase());

export interface Pregunta { p: string; r: string; enlace?: { href: string; texto: string } }
export interface Tema { id: string; titulo: string; pagina: { href: string; texto: string }; preguntas: Pregunta[] }

export const ENCARGOS: Pregunta[] = [
  { p: '¿Cómo te encargo un cuadro?', r: 'Escríbeme por WhatsApp y cuéntame el lugar o el motivo, para quién es, para cuándo lo necesitas y dónde irá colgado.' },
  { p: '¿Pintas a partir de fotos?', r: 'Sí, mándame las que tengas del lugar y dime qué es lo que no puede faltar.' },
  { p: '¿Cuánto cuesta?', r: 'Depende de la medida y del formato, y te lo digo por mensaje antes de empezar.' },
  { p: '¿Cuánto tarda?', r: 'Depende de la medida y de los encargos que tenga en marcha, así que dime para cuándo lo necesitas y te digo si llego.' },
  { p: '¿Qué medida elijo?', r: 'La que pida tu pared. Como regla general, el cuadro debería ocupar entre dos tercios y tres cuartos del ancho del sofá o del mueble que tenga debajo.', enlace: { href: '/encargos/que-medida-elegir/', texto: 'Prueba con el ancho de tu sofá' } },
  { p: '¿Puede ser más de un lienzo?', r: 'Sí, he pintado dípticos, trípticos y una serie de seis lienzos pequeños.', enlace: { href: '/dipticos-y-tripticos/', texto: 'Ver los dípticos y los trípticos' } },
  { p: '¿Con qué pintas?', r: 'Sobre lienzo pinto con acrílico, casi siempre con textura, y en muchos cuadros lo mezclo con harina, azúcar, sal o arena. Sobre papel pinto con acuarela.' },
  { p: '¿Va enmarcado?', r: 'No hace falta, porque pinto los cantos del lienzo para que se pueda colgar tal cual.' },
  { p: '¿Va firmado?', r: 'Sí, todos llevan mi firma, que es C.delri.' },
  { p: '¿Envías fuera de Madrid?', r: 'Yo estoy en Madrid, pero si vives fuera cuéntame dónde y vemos cómo hacértelo llegar.' },
  { p: '¿Puede ser un regalo?', r: 'Sí, varios de mis encargos han sido regalos de boda o de cumpleaños.', enlace: { href: '/encargos/regalo-de-boda/', texto: 'Un cuadro como regalo de boda' } },
  { p: '¿Y para un cumpleaños?', r: 'Para regalar en un cumpleaños he pintado Covadonga, unos corzos en Asturias y la playa de Zarautz.', enlace: { href: '/encargos/regalo-de-cumpleanos/', texto: 'Un cuadro como regalo de cumpleaños' } },
  { p: '¿Y si lo quiero en acuarela?', r: 'También pinto en acuarela ciudades, fachadas y playas, sobre papel.', enlace: { href: '/acuarelas/', texto: 'Ver las acuarelas' } },
  { p: '¿Haces talleres?', r: 'Sí, voy a tu casa, en Madrid, para cumpleaños, celebraciones y planes con amigos.', enlace: { href: '/talleres/', texto: 'Talleres de pintura a domicilio' } },
];

export const BODAS: Pregunta[] = [
  { p: '¿Qué pintas para una boda?', r: 'Pinto en acuarela la iglesia y los lugares de vuestra boda, y con esas acuarelas se hacen la invitación, los meseros y los recordatorios.', enlace: { href: '/bodas/invitaciones/', texto: 'Cómo son las invitaciones' } },
  { p: '¿Cómo son los meseros?', r: 'Son las tarjetas que dan nombre a cada mesa del banquete, y en los míos cada mesa lleva un lugar y su acuarela. Los he pintado de temática extremeña, de ciudades y monumentos, y de montañas.', enlace: { href: '/bodas/meseros-y-seating-plan/', texto: 'Ideas para nombrar las mesas' } },
  { p: '¿Haces recordatorios de Primera Comunión?', r: 'Sí, llevan por delante al niño pintado en acuarela, con su nombre y la fecha, y por detrás una oración.', enlace: { href: '/bodas/recordatorios/', texto: 'Cómo son los recordatorios' } },
  { p: '¿Puedes pintar cualquier iglesia o lugar?', r: 'Sí, los pinto a partir de fotos, y ya he pintado iglesias, ciudades, monumentos y paisajes.' },
  { p: '¿Con cuánto tiempo hay que pedirlo?', r: 'Cuanto antes mejor, así que decidme la fecha de la boda y qué necesitáis, y os digo si llego.' },
  { p: '¿Y un cuadro como regalo de boda?', r: 'También lo pinto, y es un cuadro sobre lienzo del lugar que elijáis para los novios.', enlace: { href: '/encargos/regalo-de-boda/', texto: 'Cómo se encarga' } },
  { p: '¿Y un plan para la despedida?', r: 'También doy talleres de pintura en casa, que son un plan tranquilo para la despedida de soltera.', enlace: { href: '/talleres/despedida-de-soltera/', texto: 'Taller para despedidas de soltera' } },
];

export const TALLERES: Pregunta[] = [
  { p: '¿Cuánto cuesta?', r: `El taller cuesta ${PRECIO_DESDE}, con todo el material. El precio cerrado te lo digo por mensaje antes de reservar.` },
  { p: '¿Cuánto dura?', r: `Dura ${TALLER.duracion}, y si lo necesitáis más corto o más largo lo hablamos.` },
  { p: '¿Para cuántas personas es?', r: `Es para grupos ${GRUPO}. Si sois menos o sois más, cuéntamelo y vemos cómo hacerlo.` },
  { p: '¿Qué incluye?', r: 'Llevo yo todo el material, con un lienzo para cada persona, las pinturas y los pinceles. Tú pones la mesa, las sillas y lo que queráis beber.' },
  { p: '¿Hace falta saber pintar?', r: 'No hace falta, es un plan para pasarlo bien y yo os voy guiando.' },
  { p: '¿Dónde se hace?', r: 'En tu casa, en Madrid, y si tienes otro sitio en mente cuéntamelo.' },
  { p: '¿Qué hay que tener en casa?', r: 'Una mesa donde quepa el grupo y sillas para todos, porque el material lo llevo yo.' },
  { p: '¿Sirve para un cumpleaños?', r: 'Sí, desde el primer taller pienso que es un plan perfecto para un cumpleaños en casa.', enlace: { href: '/talleres/cumpleanos/', texto: 'Taller de pintura para cumpleaños' } },
  { p: '¿Y para una despedida de soltera?', r: 'Sí, es un plan tranquilo para hacer en casa con la novia.', enlace: { href: '/talleres/despedida-de-soltera/', texto: 'Taller para despedidas de soltera' } },
  { p: '¿Lo haces para empresas?', r: 'Sí, voy a la oficina o al sitio que elijáis y pinta todo el equipo.', enlace: { href: '/talleres/empresas/', texto: 'Taller para empresas y equipos' } },
  { p: '¿Pueden pintar niños?', r: 'Sí, también doy talleres con niños, para cumpleaños infantiles y tardes en familia.', enlace: { href: '/talleres/ninos/', texto: 'Mira los talleres con niños' } },
  { p: '¿Buscabas clases de pintura en Madrid?', r: 'Esto es una clase de una tarde, en grupo y en casa. Si lo que quieres es aprender poco a poco, escríbeme y vemos si encaja.' },
  { p: '¿Se puede regalar?', r: 'Sí, dime para quién es y qué celebra y lo organizamos.' },
  { p: '¿Y si prefiero un cuadro hecho por ti?', r: 'Entonces lo que necesitas es un encargo.', enlace: { href: '/encargos/', texto: 'Mira cómo funcionan' } },
];

export const SUBASTAS: Pregunta[] = [
  { p: '¿Hay que registrarse?', r: 'No, pujas con un mensaje de WhatsApp y te contesto yo con tu número de paleta.' },
  { p: '¿Cómo sé si voy ganando?', r: 'Te escribo si alguien te supera. El marcador de la web lo pongo al día a mano, así que puede ir unos minutos por detrás.' },
  { p: '¿Qué es una puja máxima?', r: 'Es lo máximo que pagarías. Me lo dices y pujo por ti solo lo justo para que vayas ganando, sin pasar de ahí, así que no tienes que estar pendiente. Nadie más sabe tu máxima.' },
  { p: '¿Cuánto tengo que subir?', r: `Depende del precio al que va el cuadro. ${escalaFrase}.` },
  { p: '¿Por qué se alarga el cierre?', r: `Para que nadie gane por pujar en el último segundo. Si entra una puja en los últimos ${PRORROGA_MIN} minutos, el cierre pasa a ${PRORROGA_MIN} minutos después de esa puja.` },
  { p: '¿Qué pasa si gano?', r: 'Te mando por escrito el resultado, cómo se paga y cómo se entrega, según lo que diga esa subasta.' },
  { p: '¿Y si quien gana no paga?', r: 'Si no se paga en el plazo de la subasta, puedo ofrecer el cuadro a la segunda puja más alta.' },
  { p: '¿Puedo devolverlo?', r: 'Sí, tienes 14 días desde que lo recibes y te devuelvo lo que pagaste. El envío de vuelta corre de tu cuenta.' },
  { p: '¿Puedo ver mejor el cuadro antes de pujar?', r: 'Sí, cada foto se abre a tamaño completo y, si quieres más fotos o un vídeo, me los pides por WhatsApp.' },
  { p: '¿Y si me gusta un cuadro que no está en subasta?', r: 'Escríbeme y lo vemos. Y si lo que quieres es uno pintado para ti, eso es un encargo.', enlace: { href: '/encargos/', texto: 'Cómo funciona un encargo' } },
];

export const OBRA: Pregunta[] = [
  { p: '¿Se pueden comprar los cuadros que salen en la web?', r: 'Casi todos fueron encargos y ya tienen casa, pero si te gusta uno puedo pintarte algo parecido. Cuando un cuadro está disponible o sale a subasta, lo dice su ficha.' },
  { p: '¿Puedo ver un cuadro de cerca?', r: 'Cada foto de una ficha se abre a tamaño completo, que es la mejor manera de ver la textura sin tener el cuadro delante.' },
  { p: '¿Cuánto ocupa un cuadro en mi pared?', r: 'En cada ficha está dibujado a escala sobre un sofá de 200 cm.', enlace: { href: '/encargos/que-medida-elegir/', texto: 'Aquí puedes probar con el ancho del tuyo' } },
  { p: '¿Puedo ver cómo queda un cuadro en mi pared?', r: 'Sí, haz una foto de la pared, marca algo que sepas cuánto mide, como el sofá, y la web pone el cuadro encima a su tamaño real. La foto no sale de tu móvil.', enlace: { href: '/encargos/en-tu-pared/', texto: 'Probar con una foto de tu pared' } },
  { p: '¿Qué lugares has pintado?', r: 'Sobre todo playas y sitios del norte, de Galicia al País Vasco, y también Formigal, Madrid y El Puerto de Santa María.', enlace: { href: '/lugares/', texto: 'Ver los lugares en un mapa' } },
  { p: '¿Puedo usar las fotos de tus cuadros?', r: 'Las obras y las fotos son mías, así que pregúntame antes de usarlas.' },
];

export const WEB: Pregunta[] = [
  { p: '¿Cómo hablo contigo?', r: 'Por WhatsApp, en el +34 616 43 98 14, o por Instagram, en @c.delri, y te contesto yo.' },
  { p: '¿Esta web guarda mis datos?', r: 'No, no usa cookies ni guarda lo que escribes. Los botones abren WhatsApp con el mensaje ya hecho y lo mandas tú.', enlace: { href: '/privacidad/', texto: 'Privacidad' } },
];

export const TEMAS: Tema[] = [
  { id: 'encargos', titulo: 'Cuadros por encargo', pagina: { href: '/encargos/', texto: 'Todo sobre los encargos' }, preguntas: ENCARGOS },
  { id: 'bodas', titulo: 'Papelería de boda en acuarela', pagina: { href: '/bodas/', texto: 'Papelería de boda en acuarela' }, preguntas: BODAS },
  { id: 'talleres', titulo: 'Talleres en casa', pagina: { href: '/talleres/', texto: 'Talleres de pintura a domicilio' }, preguntas: TALLERES },
  { id: 'subastas', titulo: 'Subastas', pagina: { href: '/subastas/', texto: 'Cómo funcionan las subastas' }, preguntas: SUBASTAS },
  { id: 'obra', titulo: 'La obra', pagina: { href: '/obra/', texto: 'Ver toda la obra' }, preguntas: OBRA },
  { id: 'web', titulo: 'Contacto y web', pagina: { href: '/contacto/', texto: 'Contacto' }, preguntas: WEB },
];
