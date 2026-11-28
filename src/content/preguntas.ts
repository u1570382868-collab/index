// Preguntas típicas, por tema. Es el único sitio donde se escriben: de aquí salen las de cada apartado y la página de preguntas frecuentes.
// Solo llevan lo que se sabe. Lo que depende de Carmen (precios, plazos, envíos) lo dice así y manda a WhatsApp.
export interface Pregunta { p: string; r: string; enlace?: { href: string; texto: string } }
export interface Tema { id: string; titulo: string; pagina: { href: string; texto: string }; preguntas: Pregunta[] }

export const ENCARGOS: Pregunta[] = [
  { p: '¿Cómo te encargo un cuadro?', r: 'Por WhatsApp. Cuéntame el lugar o el motivo, para quién es, para cuándo y dónde irá colgado.' },
  { p: '¿Pintas a partir de fotos?', r: 'Sí. Mándame las que tengas del lugar y dime qué es lo que no puede faltar.' },
  { p: '¿Cuánto cuesta?', r: 'Depende de la medida y del formato. Te lo digo por mensaje, antes de empezar.' },
  { p: '¿Cuánto tarda?', r: 'Depende de la medida y de los encargos que tenga en marcha. Dime para cuándo lo necesitas y te digo si llego.' },
  { p: '¿Qué medida elijo?', r: 'La que pida tu pared. Como regla, entre dos tercios y tres cuartos del ancho del sofá o del mueble que tenga debajo.', enlace: { href: '/encargos/que-medida-elegir/', texto: 'Prueba con el ancho de tu sofá' } },
  { p: '¿Puede ser más de un lienzo?', r: 'Sí. He pintado dípticos, trípticos y una serie de seis lienzos pequeños.' },
  { p: '¿Con qué pintas?', r: 'Acrílico sobre lienzo, casi siempre con textura. En muchos cuadros lleva harina, azúcar, sal o arena. Sobre papel, acuarela.' },
  { p: '¿Va enmarcado?', r: 'No hace falta. Pinto los cantos del lienzo para que se pueda colgar tal cual.' },
  { p: '¿Va firmado?', r: 'Sí, con mi firma: C.delri.' },
  { p: '¿Envías fuera de Madrid?', r: 'Estoy en Madrid. Si vives fuera, cuéntame dónde y vemos cómo hacértelo llegar.' },
  { p: '¿Puede ser un regalo?', r: 'Sí. Varios de mis encargos han sido regalos de boda, y alguno de cumpleaños.', enlace: { href: '/encargos/regalo-de-boda/', texto: 'Un cuadro como regalo de boda' } },
  { p: '¿Y si lo quiero en acuarela?', r: 'También pinto en acuarela: ciudades, fachadas y playas, sobre papel.', enlace: { href: '/acuarelas/', texto: 'Ver las acuarelas' } },
  { p: '¿Haces talleres?', r: 'Sí, y voy a tu casa: para cumpleaños, celebraciones y planes con amigos en Madrid.', enlace: { href: '/talleres/', texto: 'Talleres de pintura a domicilio' } },
];

export const BODAS: Pregunta[] = [
  { p: '¿Qué pintas para una boda?', r: 'La iglesia y los lugares de vuestra boda, en acuarela. Con esas acuarelas se hacen la invitación, los meseros y los recordatorios.', enlace: { href: '/bodas/invitaciones/', texto: 'Cómo son las invitaciones' } },
  { p: '¿Cómo son los meseros?', r: 'Cada mesa, un lugar pintado en acuarela. Los he pintado de temática extremeña, de ciudades y monumentos, y de montañas.', enlace: { href: '/bodas/meseros-y-seating-plan/', texto: 'Ideas para nombrar las mesas' } },
  { p: '¿Haces recordatorios de Primera Comunión?', r: 'Sí. Por delante, el niño pintado en acuarela, con su nombre y la fecha. Por detrás, una oración.', enlace: { href: '/bodas/recordatorios/', texto: 'Cómo son los recordatorios' } },
  { p: '¿Puedes pintar cualquier iglesia o lugar?', r: 'Sí, a partir de fotos. He pintado iglesias, ciudades, monumentos y paisajes.' },
  { p: '¿Con cuánto tiempo hay que pedirlo?', r: 'Cuanto antes, mejor. Dime la fecha de la boda y qué necesitáis, y te digo si llego.' },
  { p: '¿Y un cuadro como regalo de boda?', r: 'También. Es un cuadro del lugar de los novios, sobre lienzo.', enlace: { href: '/encargos/regalo-de-boda/', texto: 'Cómo se encarga' } },
];

export const TALLERES: Pregunta[] = [
  { p: '¿Hace falta saber pintar?', r: 'No. Es un plan para pasarlo bien. Yo os voy guiando.' },
  { p: '¿Dónde se hace?', r: 'En tu casa, en Madrid. Si tienes otro sitio en mente, cuéntamelo.' },
  { p: '¿Cuánto cuesta?', r: 'Depende de cuántos seáis y de lo que pintemos. Te lo digo por mensaje, antes de cerrar la fecha.' },
  { p: '¿Qué hay que tener en casa?', r: 'Sitio para sentar al grupo. Lo demás te lo cuento al concretar.' },
  { p: '¿Buscabas clases de pintura en Madrid?', r: 'Esto es una clase de una tarde, en grupo y en casa. Si lo que quieres es aprender poco a poco, escríbeme y vemos si encaja.' },
  { p: '¿Se puede regalar?', r: 'Sí. Dime para quién es y qué celebra, y lo organizamos.' },
  { p: '¿Y si prefiero un cuadro hecho por ti?', r: 'Eso es un encargo.', enlace: { href: '/encargos/', texto: 'Mira cómo funcionan' } },
];

export const SUBASTAS: Pregunta[] = [
  { p: '¿Hay que registrarse?', r: 'No. Pujas con un mensaje de WhatsApp y te contesto yo.' },
  { p: '¿Cómo sé si voy ganando?', r: 'Al confirmarte la puja te digo cómo va. El marcador de la web lo pongo al día a mano, así que puede ir unos minutos por detrás.' },
  { p: '¿Puedo ver mejor el cuadro antes de pujar?', r: 'Sí. Cada foto se abre a tamaño completo. Si quieres más fotos o un vídeo, pídemelos por WhatsApp.' },
  { p: '¿Qué pasa si gano?', r: 'Te escribo al cierre para acordar el pago y la entrega, como diga esa subasta.' },
  { p: '¿Y si me gusta un cuadro que no está en subasta?', r: 'Escríbeme. Y si lo que quieres es uno pintado para ti, eso es un encargo.', enlace: { href: '/encargos/', texto: 'Cómo funciona un encargo' } },
];

export const OBRA: Pregunta[] = [
  { p: '¿Se pueden comprar los cuadros que salen en la web?', r: 'Casi todos fueron encargos y ya tienen casa. Si te gusta uno, puedo pintarte algo parecido. Cuando un cuadro está disponible o sale a subasta, lo dice su ficha.' },
  { p: '¿Puedo ver un cuadro de cerca?', r: 'Cada foto de una ficha se abre a tamaño completo. Es la mejor manera de ver la textura sin tener el cuadro delante.' },
  { p: '¿Cuánto ocupa un cuadro en mi pared?', r: 'Cada ficha lo dibuja a escala sobre un sofá de 200 cm.', enlace: { href: '/encargos/que-medida-elegir/', texto: 'Aquí puedes probar con el ancho del tuyo' } },
  { p: '¿Puedo usar las fotos de tus cuadros?', r: 'Las obras y las fotos son mías. Pregúntame antes de usarlas.' },
];

export const WEB: Pregunta[] = [
  { p: '¿Cómo hablo contigo?', r: 'Por WhatsApp, en el +34 616 43 98 14, o por Instagram, en @c.delri. Te contesto yo.' },
  { p: '¿Esta web guarda mis datos?', r: 'No. No usa cookies ni guarda lo que escribes. Los botones abren WhatsApp con el mensaje hecho y lo mandas tú.', enlace: { href: '/privacidad/', texto: 'Privacidad' } },
];

export const TEMAS: Tema[] = [
  { id: 'encargos', titulo: 'Cuadros por encargo', pagina: { href: '/encargos/', texto: 'Todo sobre los encargos' }, preguntas: ENCARGOS },
  { id: 'bodas', titulo: 'Bodas en acuarela', pagina: { href: '/bodas/', texto: 'Bodas en acuarela' }, preguntas: BODAS },
  { id: 'talleres', titulo: 'Talleres en casa', pagina: { href: '/talleres/', texto: 'Talleres de pintura a domicilio' }, preguntas: TALLERES },
  { id: 'subastas', titulo: 'Subastas', pagina: { href: '/subastas/', texto: 'Cómo funcionan las subastas' }, preguntas: SUBASTAS },
  { id: 'obra', titulo: 'La obra', pagina: { href: '/obra/', texto: 'Ver toda la obra' }, preguntas: OBRA },
  { id: 'web', titulo: 'Contacto y web', pagina: { href: '/contacto/', texto: 'Contacto' }, preguntas: WEB },
];
