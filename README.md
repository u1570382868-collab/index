# Web de Carmen del Río

Código de [cdelri.art](https://cdelri.art): cuadros con textura, acuarelas y papelería de boda de Carmen del Río.

Es un sitio estático hecho con [Astro](https://astro.build). Cada obra es un archivo de datos y sus fotos. Vercel lo publica solo al subir cambios a GitHub.

## Lo esencial

| Quiero… | Hago… |
| --- | --- |
| Ver la web en mi ordenador | `npm install` una vez y después `npm run dev` |
| Aprobar una ficha | En `src/content/obras/<obra>.json`, cambiar `"aprobada": false` por `"aprobada": true` |
| Marcar una obra como disponible | En su archivo: `"estado": "disponible"` y `"precio": 450` |
| Cambiar un título, una medida o la historia | Editar su archivo en `src/content/obras/` |
| Que Carmen cambie sus textos ella misma | Desde el panel, en app.pagescms.org (ver «El panel de textos de Carmen») |
| Ver qué falta por confirmar | Abrir `PENDIENTE.md` (se regenera con `npm run pendientes`) |
| Añadir una obra | Copiar un archivo de `src/content/obras/`, cambiar los datos y poner las fotos en `src/assets/obras/` |
| Escribir una nota del diario | Seguir `src/content/diario/_LEEME.md` |
| Que un lugar nuevo salga en el mapa de `/lugares/` | Poner el campo `lugar` en la ficha y añadir ese mismo texto, con su zona y sus coordenadas, en `src/content/lugares.ts` |
| Cambiar o añadir una pregunta frecuente | Editar `src/content/preguntas.ts`: sale sola en su apartado y en la página de preguntas |
| Cambiar el texto de invitaciones, meseros o recordatorios | Editar `src/content/bodas.ts`: cada pieza tiene su página en `/bodas/…` |
| Cambiar el precio, la duración o el tamaño de grupo de los talleres | Editar `TALLER` en `src/content/talleres.ts`. Sale solo en la página de talleres, en las de cada ocasión, en la tabla de precios, en las preguntas, en la portada y en las guías en texto |
| Cambiar el texto de un taller por ocasión (cumpleaños, despedidas, empresas, niños) | Editar `OCASIONES` en `src/content/talleres.ts`: cada una tiene su página en `/talleres/…` |
| Cambiar cómo se presenta un servicio a buscadores y asistentes | Editar `src/content/guia.ts` (ver «Buscadores y asistentes con IA») |
| Comprobar que un texto nuevo suena a Carmen | Leer «Cómo se escribe» y pasar `npm run estilo` después de `npm run build` |
| Que los buscadores sepan qué páginas he cambiado | Antes de subir, `VISTA_PREVIA=0 npm run build && npm run huellas`, y subir también `src/data/huellas.json` (ver «Buscadores y asistentes con IA») |
| Que un cuadro se pueda probar en «En tu pared» | Apuntar en `src/content/pared.json` qué foto de su ficha sirve y las cuatro esquinas de cada lienzo en ella, y pasar `npm run pared` (ver «La herramienta En tu pared») |
| Que un díptico o un tríptico nuevo salga en su página | Nada: basta con que la ficha diga `"formato": "diptico"` o `"triptico"`. Si cambia la medida más pequeña o la más grande, se repasa el texto de `src/content/colecciones.ts` |
| Abrir una subasta, apuntar una puja o cerrarla | `npm run subasta -- ver` y las demás órdenes de `src/content/subastas/LEEME.md`. Cada orden escribe los mensajes de WhatsApp y calcula las pujas máximas y la prórroga de 10 minutos. Las pujas máximas nunca se guardan en el repositorio |
| Cambiar la escala de pujas o los minutos de prórroga | `ESCALA` y `PRORROGA_MIN` en `src/lib/subastas.ts` y lo mismo en `scripts/subasta.mjs`. Las normas y las preguntas se ponen al día solas |

## Vista previa y web publicada

- **Vista previa** (cualquier rama que no sea la principal): salen todas las fichas, con una franja arriba y notas «Por confirmar» para Carmen. Los buscadores no entran.
- **Web publicada** (rama principal): solo salen las fichas con `"aprobada": true`, sin notas. Desde el 28 de noviembre de 2026 están todas aprobadas; para retirar una, se pone `false`.

En local, `npm run dev` enseña la vista previa. Para ver la versión publicada: `VISTA_PREVIA=0 npm run build && npm run preview`.

## Buscadores y asistentes con IA

- Cada página lleva su título y su descripción en la primera línea de `<Base …>`. Título de 70 caracteres como mucho; descripción entre 70 y 165.
- `sitemap-index.xml` y `sitemap-imagenes.xml` se generan solos con todas las páginas y las fotos de las fichas. `/sitemap.xml` enseña lo mismo que `sitemap-index.xml`, para quien lo busca con ese nombre.
- El sitemap dice qué día cambió cada página por última vez (`lastmod`). Ese día no se apunta a mano: `npm run huellas` compara lo que dice cada página (título, descripción, texto y textos de las fotos) con lo apuntado en `src/data/huellas.json` y pone la fecha de hoy solo a las que han cambiado. Se pasa sobre la web publicada, después de `VISTA_PREVIA=0 npm run build`, y el archivo se sube con el resto. Si se olvida no se rompe nada: el sitemap pone la fecha del día a lo que no cuadra y la construcción lo avisa.
- Esa misma fecha va en los datos estructurados de las notas del diario y de «Sobre Carmen» (`dateModified`) y en la frase «La web se actualizó por última vez el…» de las dos guías en texto. Sale de `src/lib/fechas.ts`.
- `llms.txt` es la guía corta para asistentes con IA y `llms-full.txt` reúne todo el texto de la web en un documento. Los dos salen de las fichas, las preguntas, el diario y `src/content/guia.ts`: no se editan a mano. `robots.txt` los anuncia en dos líneas de comentario. Llevan la cabecera `X-Robots-Tag: noindex` (en `vercel.json`) para que un buscador no los enseñe como resultado en lugar de las páginas; leerlos los puede leer cualquiera.
- Cada página dice a los buscadores que pueden enseñar el texto que necesiten y las fotos en grande (`max-snippet:-1, max-image-preview:large` en `src/layouts/Base.astro`). Es lo que piden las respuestas con IA de Google y de Bing para citar una página con su foto.
- `robots.txt` deja entrar a todos, también a los rastreadores de los asistentes (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot…). Si Carmen prefiere que sus fotos no sirvan para entrenar modelos, se puede cerrar solo a los que rastrean para entrenar y dejar los que buscan y citan. Es una decisión suya y hoy está todo abierto.
- Los formularios que componen el mensaje de WhatsApp llevan los atributos de WebMCP (`toolname`, `tooldescription` y `toolparamdescription`), la propuesta de Chrome para que un asistente que navega por alguien sepa qué hace el formulario y qué se pregunta en cada campo. El nombre y la descripción se pasan en `herramienta` al usar `Compositor`. En las casillas la descripción va en el `fieldset`, no en cada casilla. No llevan `toolautosubmit` a propósito: el asistente rellena y el botón lo pulsa la persona. Los navegadores que no lo entienden lo ignoran.
- No se publican copias de las páginas en Markdown ni un manifiesto de agentes (`/.well-known/ard.json`). Lo primero ya lo cubre `llms-full.txt` y lo segundo es para webs que ofrecen servicios a otros programas, que no es el caso.
- Los datos de Carmen que leen los buscadores (nombre, firma, oficio, ciudad, contacto y servicios) están en `src/layouts/Base.astro` y se repiten, visibles, en «En pocas palabras» de `/sobre-carmen/`. Si cambia uno, se cambia en los dos sitios.
- Dos colecciones no se apuntan en las fichas, porque salen solas de sus datos. En «Cuadros grandes» entran los lienzos que ocupan 120 cm de pared o más (`ANCHO_GRANDE` en `src/lib/obras.ts`), y en «Dípticos y trípticos», los lienzos cuyo formato es díptico o tríptico (`esConjunto`).
- Cada ficha lleva al final el paso a la anterior y a la siguiente, en el mismo orden en que salen en `/obra/` (`CATALOGO` en `src/lib/obras.ts`).
- La web está dada de alta en Google Search Console con la cuenta de Pelayo. Google comprueba que es nuestra con el código `BUSCADORES.google` de `src/lib/site.ts` y con el archivo `public/google….html`. Si se borra cualquiera de los dos, hay que volver a verificarla.
- Bing y los buscadores que usan IndexNow se avisan solos al terminar cada publicación: `.github/workflows/indexnow.yml` espera a que Vercel dé por buena la web publicada y pasa `npm run indexnow -- --cambios`, que compara las huellas de lo publicado con las de la publicación anterior y avisa solo de las páginas que han cambiado. Si no ha cambiado ninguna, no avisa. Para quitar el aviso automático basta con borrar ese archivo.
- A mano sigue valiendo `npm run indexnow`, que manda todas las páginas del sitemap ya publicado, y `npm run indexnow -- /ruta/`, que avisa solo de una. La clave es el archivo de texto de `public/` que se llama igual que su contenido y tampoco se borra.
- Las direcciones que la gente y los asistentes prueban de memoria (`/about`, `/contact`, `/faq`, `/blog`, `/portfolio`, `/precios`, `/rss.xml`…) redirigen a la página que de verdad lo cuenta. La lista está en `vercel.json`. Solo entran las que tienen una página equivalente; lo que no existe, como un aviso legal, sigue dando la página de error.
- `www.cdelri.art` redirige a `cdelri.art`. Está configurado en los dominios del proyecto de Vercel, no en el código.
- Cada ficha dice a los buscadores quién firma sus fotos y a quién pedir permiso para usarlas, y qué lugar representa el cuadro. Sale solo de la ficha.
- Las piezas hechas para un niño, que son las de ocasión «Primera Comunión» o «Regalo de nacimiento», se publican pero sus fotos no van al mapa de imágenes, porque en alguna se lee el nombre que lleva la pieza (`paraMenores` en `src/lib/obras.ts`).

## Dónde está cada cosa

```
src/content/obras/        Una ficha por obra (datos)
src/content/textos/       Los textos de la portada y de Sobre Carmen que Carmen cambia desde el panel
src/content/colecciones.ts  Textos de las siete colecciones
src/content/bodas.ts      Invitaciones, meseros y recordatorios: el texto de cada página
src/content/guia.ts       Los servicios en una línea, para llms.txt, llms-full.txt y los datos estructurados
src/content/lugares.ts    Zonas, coordenadas y contorno del mapa de la página de lugares
src/content/talleres.ts   Los talleres, con su precio, duración, grupo, lo que incluyen y una página por ocasión
src/content/campos.ts     Las cuatro preguntas que componen el mensaje de un encargo
src/content/subastas/     Una subasta por archivo, con sus pujas (ver LEEME.md)
src/content/diario/       Una nota por archivo, en Markdown (ver _LEEME.md)
src/content/preguntas.ts  Las preguntas frecuentes, por tema
src/assets/obras/         Fotos de las obras, en su tamaño original
src/assets/carmen/        Fotos de Carmen y del estudio
src/content/pared.json    Qué foto y qué esquinas tiene cada lienzo para «En tu pared»
src/assets/pared/         Cada lienzo enderezado para «En tu pared» (lo escribe npm run pared)
src/cliente/              El código que corre en el navegador para «En tu pared»
src/pages/                Las páginas
src/components/           Piezas que se repiten: tarjeta, dibujo a escala, preguntas de WhatsApp
src/lib/site.ts           Teléfono, enlaces y mensajes de WhatsApp
src/lib/obras.ts          Cómo se leen y ordenan las fichas
src/lib/subastas.ts       Cómo se leen las subastas, sus fases y sus fechas
src/lib/fechas.ts         El día del último cambio de cada página, para los datos estructurados y las guías en texto
src/data/huellas.json     La huella y el día del último cambio de cada página (lo escribe npm run huellas)
src/styles/base.css       Colores, tipografías y espacios
public/                   Iconos del logo, manifiesto, imagen para compartir, vídeo y los dos archivos de verificación de buscadores
marca/                    El logo en vectorial y en 720 px para perfiles (ver LEEME.md)
scripts/                  Las órdenes de mantenimiento (pendientes, subasta, pared, estilo, huellas, indexnow) y espacios.mjs, que al construir une las medidas con espacios duros
vercel.json               Cabeceras, redirecciones de direcciones probadas de memoria y el alias /sitemap.xml
.pages.yml                Qué textos se pueden cambiar desde el panel de Carmen y cómo se ven en él
.github/workflows/        El aviso automático a Bing al terminar cada publicación y las huellas de lo que cambia el panel
```

## Una ficha, campo a campo

```json
{
  "titulo": "Orilla viva",
  "provisional": false,            // true si el título lo he puesto yo y Carmen debe confirmarlo
  "referencia": "CDR-2025-06",     // año y orden. No se reutiliza ni se renumera
  "fecha": "2025-07-23",           // sirve para ordenar: lo último sale primero
  "soporte": "lienzo",             // lienzo o papel
  "tecnica": "Acrílico sobre lienzo",
  "formato": "unica",              // unica, diptico, triptico o serie
  "medidas": { "ancho": 150, "alto": 50, "paneles": 1 },   // en centímetros, de cada lienzo
  "estado": "vendida",             // disponible, reservada, vendida, encargo-entregado, obra-de-estudio o por-confirmar
  "precio": null,                  // solo si está disponible, con IVA
  "ocasion": null,                 // «Regalo de boda», «Regalo de cumpleaños», «Encargo»… Escrita así, la ficha sale sola en su página de regalos
  "lugar": null,
  "historia": "Dos a cuatro frases de Carmen. Un salto de línea separa párrafos.",
  "colecciones": ["marinas"],      // la primera es la principal
  "imagenes": [{ "archivo": "orilla-viva-01.jpg", "tipo": "obra", "alt": "Descripción para quien no ve la foto", "pie": null }],
  "tarjeta": 0,                    // qué foto sale en el catálogo (0 es la primera)
  "portada": 5,                    // orden en «Últimos cuadros» de la portada, o null
  "instagram": "DMcmTBfIjuy",      // código de la publicación
  "aprobada": false,
  "pendiente": ["Dudas para Carmen. Solo se ven en la vista previa"]
}
```

El botón de cada ficha cambia solo según el estado: «Me interesa esta obra», «Avísame si se libera» o «Quiero algo parecido». Todos abren WhatsApp con el título y la referencia ya escritos.

## La herramienta En tu pared

En `/encargos/en-tu-pared/` la persona hace una foto de su pared, marca algo que sabe cuánto mide, como el respaldo del sofá, y ve encima un cuadro a su tamaño real. Puede moverlo, cambiarlo por otro, probarlo más grande o más pequeño con la misma proporción, guardar o compartir la foto con el título y la web en una franja abajo y escribir a Carmen por WhatsApp con el cuadro y la medida ya escritos. «Compartir la foto» solo sale en los navegadores que dejan compartir archivos, que son casi todos los del móvil. Sin foto, se prueba sobre una pared de ejemplo con un sofá de 200 cm.

- La foto se abre en el navegador y no sale de él. No se envía ni se guarda en ningún sitio, y así lo dice `/privacidad/`.
- Cada cuadro que se puede probar está en `src/content/pared.json`, con la foto de su ficha que sirve (`foto`, empezando en 0) y las cuatro esquinas de cada lienzo en píxeles de esa foto, en este orden, arriba a la izquierda, arriba a la derecha, abajo a la derecha y abajo a la izquierda, y los lienzos de izquierda a derecha.
- `npm run pared` endereza cada lienzo con esas esquinas y lo guarda en `src/assets/pared/<obra>-<n>.jpg` con la proporción de sus medidas. Esas fotos se suben con el resto. Si se cambian las esquinas o la foto de una ficha, se vuelve a pasar.
- La ficha de cada cuadro que está en `pared.json` enlaza con la herramienta y le pasa la obra en la dirección (`?obra=`).
- Hoy se pueden probar 22 obras. Las demás no tienen una foto de frente que sirva, porque el cuadro sale de lado, tapado por algo o cortado, y la vista previa de la página dice cuáles son. Con una foto de frente nueva se añaden.
- El código del navegador está en `src/cliente/` y la página, en `src/components/EnTuPared.astro`.

## Las fotos

Las fotos de `src/assets/obras/` son los originales de Instagram, sin recomprimir. Al construir la web se generan versiones AVIF y WebP en varios anchos, y cada foto de una ficha enlaza al original para verlo grande.

Dos imágenes son recortes guardados sin pérdida: la invitación de la Iglesia Prioral, sin el sobre con apellidos, y el cuadro de la playa de Arnía, sin el salón simulado.

Cuando Carmen tenga los archivos del móvil o fotos nuevas, se sustituyen con el mismo nombre.

## El logo

Es la C y el punto de la firma de Carmen, sacados de su firma en “Orilla viva”. En Google y en la pestaña del navegador va en azul sin fondo, y en el móvil y en los perfiles, en crema sobre azul. En la web sale junto al nombre en la cabecera y encima del nombre en el pie (`src/components/Firma.astro`). Las versiones, los colores y qué hacer si se cambia están en `marca/LEEME.md`.

## El panel de textos de Carmen

Carmen cambia algunos textos ella misma, sin tocar el código, con [Pages CMS](https://pagescms.org), un panel gratuito que edita los archivos de este repositorio. Entra en app.pagescms.org con el email al que la invita Pelayo y funciona también en el móvil. Lo que se puede cambiar está en `.pages.yml`.

- **Portada.** La frase junto a su foto y la presentación de debajo (`src/content/textos/portada.json`).
- **Sobre Carmen.** La primera frase, los títulos y textos de cada apartado y la cita (`src/content/textos/sobre-carmen.json`).
- **Cuadros.** De cada ficha, el título, si es provisional, la historia, el estado y el precio. Nada más, ni fotos, ni medidas, ni colecciones.
- **Diario.** El título, la descripción, el resumen y el texto de las notas que ya hay. Las notas nuevas y las fotos siguen pasando por aquí.

Cómo funciona.

- Al guardar, el panel hace un commit en `main` y Vercel publica en un minuto. Si la web no se pudiera construir, Vercel sigue enseñando la versión anterior.
- `.github/workflows/huellas.yml` apunta después qué páginas han cambiado (lo mismo que `npm run huellas`) y sube `src/data/huellas.json`. Esa construcción no procesa las fotos (`HUELLAS_SIN_FOTOS=1`) y tarda segundos. El aviso a Bing no se repite por ese commit.
- En los textos del panel cada línea es un párrafo, y un enlace se escribe `[lo que se lee](/ruta/)`. Las direcciones que no empiezan por `/`, `https://`, `http://`, `mailto:` o `#` se quedan como texto. Lo hace `src/lib/texto.ts`, sin pasar HTML a la página.
- Si falta un texto de `src/content/textos/`, la web no se construye y el error dice cuál (`src/lib/textos.ts`). El panel no deja guardar campos vacíos.

Cuidado al tocarlo.

- `settings.content.merge: true` es imprescindible. Sin él, al guardar una ficha desde el panel se borrarían las fotos, las medidas y todo lo que no está en sus campos.
- `.pages.yml` tiene que valer en la versión 2.1 de Pages CMS, la que corre hoy en app.pagescms.org, y en la 3. Por eso las operaciones se apagan con `{ create: false, rename: false, delete: false }` y no con `operations: false`, y la colección de cuadros lleva `filename: '{primary}.json'`, sin el que la versión 2 solo lista archivos `.md`.
- Al guardar una ficha, el panel quita del archivo los `null` y las listas vacías, como `"precio": null` o `"pendiente": []`. Probado el 30 de noviembre en una rama. La web los lee igual que si estuvieran, porque `src/lib/obras.ts` y los scripts ponen el valor por defecto, y así tiene que seguir.
- No se añaden al panel campos que sean listas, como `imagenes` o `colecciones`, con solo una parte de sus datos. Una lista se guarda entera tal como sale del formulario.
- Los textos de `src/content/textos/` y lo que Carmen escribe en el panel son suyos. No se reescriben sin preguntarle, aunque `npm run estilo` avise de un dos puntos.
- Para que Carmen pueda cambiar otro texto, se pasa a un archivo de `src/content/textos/`, se pinta con `parrafos()`, se añade a la comprobación de `src/lib/textos.ts` y se describe en `.pages.yml`.

## El estilo

Desde el 29 de noviembre de 2026 la web tiene estilo de galería, el que pidió Pelayo tomando como referencia la web de otra artista y el que prefiere Carmen. Pelayo pidió igualarlo todo lo posible. No se ha copiado de ella ni textos ni fotos ni código, solo el estilo, medido en su web.

- Letra Lato, fina en lo grande. El menú y los botones van en mayúsculas de 12 px y los rótulos de sección en mayúsculas de 11 px, sobre un filete negro de un píxel. El texto seguido, a 15 px. Las citas de Carmen van en Cormorant Garamond, una letra con remates.
- Fondo de pared de sala (`--niebla`), texto casi negro y un tostado (`--arena-texto`) para la página en la que se está y algún acento. Hojas claras con filete negro (`.panel` y `.banda`) para separar tramos. Están en `src/styles/base.css`.
- Cabecera con un filete de lado a lado y debajo el menú repartido a partes iguales, con el nombre y la C de la firma en el centro. En la portada, en pantalla ancha, va encima de las fotos sin fondo y lo recupera al bajar. En el móvil, tres rayas a la izquierda y el nombre a la derecha.
- Sin migas de pan a la vista. Siguen en los datos estructurados de cada página.
- Botones de recuadro fino con el texto en mayúsculas pequeñas, que se rellenan al pasar por encima.
- Rejillas solo con fotos, sin pie, cuatro por fila en pantalla ancha y dos en el móvil, con mucho aire. El título y las medidas van dentro del enlace, ocultos a la vista, para los lectores de pantalla y los buscadores. Con ratón, al pasar por encima se ve un detalle o el cuadro colgado, salvo en las piezas para un niño. Si un cuadro está disponible o reservado, lo dice una etiqueta sobre la foto.
- La portada son dos mitades a toda la pantalla, el vídeo de Carmen pintando y la textura de un cuadro de cerca, que se acerca muy despacio. El vídeo se mueve solo, sin sonido, cuando termina de cargar la página y mientras se ve, salvo si el sistema pide menos movimiento o el móvil va en ahorro de datos, y siempre tiene un botón para pararlo. Es un recorte de su vídeo de Instagram, solo la parte en la que pinta (fotogramas 281 a 386, a 0,8 de velocidad, sin sonido), y su póster es el primer fotograma de ese recorte. Debajo van el título de la página como rótulo, ocho cuadros, Carmen a sangre en blanco y negro con su frase, y después qué pinta, la materia, cómo es un encargo y el diario.
- En la ficha, la cartela va a la izquierda y se queda quieta mientras pasan las fotos, grandes y una debajo de otra, a la derecha. En el móvil las fotos se pasan de lado y la cartela va debajo en letra grande. El título de la obra va en mayúsculas finas y cursiva, como en las cartelas de galería, y es la única cursiva de la web.
- La página de obra es como una sala, con un rótulo, los tipos de obra en pequeño y los cuadros en 2 por 3.
- Pie mínimo, con una línea de enlaces y la firma de la casa. «Escríbeme» flota abajo solo en el móvil.
- Contacto y Sobre Carmen siguen la misma idea, con una foto de Carmen y hojas claras con filete.

## Normas de la casa

1. Ningún dato entra en una ficha si Carmen no lo ha escrito o confirmado. Lo que falta se deja vacío.
2. El nombre o la casa de un cliente solo aparecen con su permiso.
3. Los textos los firma Carmen y tienen que sonar a ella. Las reglas están en «Cómo se escribe».
4. Esquinas rectas. El texto seguido nunca por debajo de 13 px. Solo las mayúsculas del menú, los botones y los rótulos bajan a 12 y 11 px, como en una galería.
5. Sin cookies ni analítica mientras no se decida lo contrario. Si se añade, se actualiza `/privacidad/`.

## Cómo se escribe

Los textos tienen que leerse como los escribiría Carmen a mano, no como un anuncio ni como una máquina.

- Habla Carmen, en primera persona y de tú. En bodas, de vosotros.
- Frases completas, con su verbo, unidas con comas y con «y», «pero», «porque» o «así que».
- Sin dos puntos ni punto y coma en el texto. Lo que se enumera va dentro de la frase, con comas y con «como» o «por ejemplo».
- Sin frases sueltas de dos o tres palabras puestas para hacer efecto, y sin contraponer «no es esto, es lo otro».
- Nada cursi ni de anuncio. Si un adjetivo no aporta un dato, sobra.
- Sin rayas largas, sin cursivas y sin números romanos. La única cursiva es la del título de cada obra en su ficha, que es parte del diseño y no del texto.
- Los títulos de los cuadros van entre comillas inglesas, “así”, como los escribe Carmen.
- Solo hechos que Carmen haya contado o que estén en una ficha. Cuando se cita algo que ella escribió, se dice dónde y cuándo.
- Los títulos de las páginas terminan en « | Carmen del Río».
- Las medidas, los importes y el teléfono se escriben con espacios normales, como «60 × 60 cm» o «190 €». Al construir la web se unen solos con espacios duros para que no se partan entre dos líneas, así que no hay que teclearlos.

Después de `npm run build`, `npm run estilo` avisa si se ha colado algún dos puntos, punto y coma o raya en el texto de la web.

## Lo que aún no está

- Aviso legal y condiciones de venta: necesitan los datos de la titular y la revisión de una asesoría.
- Precios «desde», plazos y forma de pago.
- Más notas del diario contadas por Carmen.
- De los talleres: qué se pinta, edades y precio con niños, zona de desplazamiento, señal y cancelación, factura a empresas y fotos reales con permiso. El precio de partida (40 € por persona), la duración (unas dos horas), el grupo (de seis a doce) y que el material lo lleva Carmen están puestos desde el 29 de noviembre de 2026.
- Panel para que Carmen publique sin tocar archivos.
- Medición de visitas y de clics en WhatsApp.
