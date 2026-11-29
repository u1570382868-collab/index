# Subastas

Cada subasta es un archivo `.json` en esta carpeta. El nombre del archivo es su dirección:
`horizonte-rojizo.json` se publica en `cdelri.art/subastas/horizonte-rojizo/`.

Todo se lleva con la orden `npm run subasta`, desde la carpeta del proyecto. No hace falta abrir los archivos.
Cada orden dice qué ha cambiado y escribe los mensajes de WhatsApp que Carmen tiene que mandar, listos para copiar.
Al subir el cambio a GitHub, la web se publica en unos dos minutos.

## El método, en corto

- Se puja por WhatsApp, sin registro. Carmen confirma cada puja y da a cada persona un número de paleta. En la web solo sale la paleta, nunca el nombre ni el teléfono.
- Cada puja sube como mínimo lo que marca la escala (abajo), salvo que la subasta tenga un incremento fijo.
- Quien no va a estar pendiente puede dejar una puja máxima. Carmen puja por esa persona lo justo para que vaya ganando, hasta su máximo. El máximo no se guarda en ningún sitio público.
- Si entra una puja en los últimos 10 minutos, el cierre pasa a 10 minutos después de esa puja. La orden lo calcula sola.
- Al llegar la hora, la web enseña la subasta como «en el cierre» hasta que Carmen confirma el resultado. Si en un día no se confirma, la da por cerrada igualmente.
- Gana la puja más alta. Si dos son iguales, gana la que llegó primero.
- Quien gana recibe por escrito el resultado, el pago y la entrega. Si no paga en plazo, el cuadro se ofrece a la segunda puja más alta.
- Hay 14 días para devolver el cuadro desde que se recibe, con el envío de vuelta a cargo de quien lo devuelve.

## Las órdenes

| Quiero… | Escribo… |
| --- | --- |
| Ver cómo van | `npm run subasta -- ver` |
| Abrir una que suba según la escala | `npm run subasta -- nueva horizonte-rojizo 150 "2026-12-01 10:00" "2026-12-08 21:00"` |
| Abrir una que suba de 10 en 10 € | `npm run subasta -- nueva horizonte-rojizo 150 10 "2026-12-01 10:00" "2026-12-08 21:00"` |
| Publicarla | `npm run subasta -- publicar horizonte-rojizo` |
| Sacar los mensajes de anuncio y de última llamada | `npm run subasta -- mensajes horizonte-rojizo` |
| Apuntar una puja | `npm run subasta -- puja horizonte-rojizo 180 2` |
| Apuntar una puja, y quien va ganando dejó una máxima | `npm run subasta -- puja horizonte-rojizo 180 2 1=300` |
| Apuntar una puja máxima nueva | `npm run subasta -- maximas horizonte-rojizo 1=300 3=250` |
| Quitar lo que apuntó la última orden | `npm run subasta -- deshacer horizonte-rojizo` |
| Cerrar y adjudicar | `npm run subasta -- cerrar horizonte-rojizo` |
| Ofrecerla a la segunda puja | `npm run subasta -- segunda horizonte-rojizo` |
| Cerrar sin venta | `npm run subasta -- cerrar horizonte-rojizo --sin-venta` |

Las fechas van en hora de Madrid. Si un mensaje llegó antes de lo que se apunta, se añade su hora de llegada entre comillas
al final, por ejemplo `npm run subasta -- puja horizonte-rojizo 180 2 "2026-12-08 20:57"`. Esa hora es la que cuenta para el
cierre y para los empates. La orden avisa si la puja no llega al mínimo o cae fuera de plazo. Si Carmen la ha aceptado
igualmente, se repite con `--forzar`.

## Una subasta de principio a fin

1. **Prepararla.** `nueva` crea el archivo con su código (`S-2026-01`). Después se escriben en él las frases de `entrega` y `pago`,
   y con `publicar` queda lista. Se sube el cambio y `mensajes` da el texto del anuncio para Instagram y para quien pidió aviso.
2. **Mientras está abierta.** Por cada mensaje de WhatsApp con una puja:
   - Si es alguien nuevo, se le da la paleta que dice `ver` («la próxima paleta nueva es la…»).
   - Se mira en WhatsApp si quien va ganando dejó una puja máxima. Si la dejó, se añade a la orden como `1=300`.
   - Se apunta con `puja` (importe fijo) o con `maximas` (si el mensaje es una puja máxima).
   - Se copian los mensajes que escribe la orden y se sube el cambio.
3. **El último día.** `mensajes` da el recordatorio de un día antes y el de un cuarto de hora antes. Cada puja de los últimos
   10 minutos alarga el cierre, y el mensaje de confirmación ya lo dice.
4. **El cierre.** A la hora, la web pasa sola a «en el cierre» y deja de enseñar el formulario. Antes de cerrar se repasa WhatsApp
   por si quedó algún mensaje de antes de la hora sin apuntar (se apunta con su hora de llegada). Luego `cerrar` adjudica a la
   puja más alta y escribe el mensaje para quien gana, el del resto y el justificante. Se sube el cambio.
5. **El pago.** Cuando está pagado, en la ficha de la obra (`src/content/obras/…`) se cambia el estado a `"vendida"`.
   Si no se paga en plazo, `segunda` la ofrece a la siguiente paleta con su mejor puja. Si nadie la quiere, `cerrar … --sin-venta`.

## Las pujas máximas

El repositorio de la web es público, así que una puja máxima nunca se escribe en un archivo. Se queda en el mensaje de WhatsApp
en el que llegó. Cuando hay que tenerla en cuenta, se pasa a la orden como `paleta=máximo`, de la más antigua a la más nueva.

En la práctica solo hay una viva cada vez, la de quien va ganando, porque las demás ya se han gastado. Por eso, antes de apuntar
una puja, la pregunta es siempre la misma: ¿quien va ganando dejó una máxima? Si se olvida, la orden lo recuerda y basta con
`deshacer` y repetir.

Lo que hace la orden es lo de cualquier puja automática:

- Gana la máxima más alta y se queda en lo justo para superar a la segunda, es decir, la segunda más lo que marque la escala,
  sin pasar de su máximo.
- Si una puja directa iguala una máxima que llegó antes, gana la máxima.
- Las pujas automáticas se apuntan como pujas normales, con la hora del mensaje que las provocó. En la web no se distinguen.
- Una máxima que ya no gana se apunta por su importe completo, para que conste como la puja que fue.

Ejemplo. Va ganando la paleta 1 con 100 € y dejó una máxima de 300 €. Llega una puja de 150 € de la paleta 2.
Con `puja horizonte-rojizo 150 2 1=300` se apuntan 150 € de la paleta 2 y 160 € de la paleta 1, que sigue ganando.

## Los campos del archivo

```json
{
  "codigo": "S-2026-01",
  "obra": "horizonte-rojizo",
  "salida": 150,
  "incremento": null,
  "abre": "2026-12-01T10:00:00+01:00",
  "cierra": "2026-12-08T21:00:00+01:00",
  "entrega": "Entrega en mano en Madrid, o envío a la península, que se suma al precio.",
  "pago": "Bizum o transferencia en los tres días siguientes al cierre.",
  "nota": null,
  "pujas": [
    { "importe": 150, "paleta": 1, "hora": "2026-12-01T10:12:00+01:00" }
  ],
  "actualizado": "2026-12-01T10:15:00+01:00",
  "adjudicada": null,
  "desierta": false,
  "publicada": false
}
```

| Campo | Qué es |
| --- | --- |
| `codigo` | Número de la subasta, con el año y el orden. Sale en el mensaje de cada puja |
| `obra` | El nombre del archivo de la ficha en `src/content/obras/`, sin `.json`. De ahí salen el título, las fotos y las medidas |
| `salida` | Precio de salida, en euros |
| `incremento` | Cuánto sube cada puja, si es fijo. Con `null` va por la escala |
| `abre`, `cierra` | Día y hora. `cierra` es el cierre previsto. El que vale, con las prórrogas, lo calcula la web con las pujas |
| `entrega`, `pago` | Una frase cada una. Salen tal cual en la página y en el justificante |
| `nota` | Cualquier aviso propio de esta subasta, o `null` |
| `pujas` | Las pujas confirmadas. El orden da igual, la web las ordena sola |
| `actualizado` | Cuándo se tocó por última vez. Sale como «Marcador puesto al día el…» |
| `adjudicada` | Al cerrar, el importe y la paleta que se lleva el cuadro |
| `desierta` | `true` si terminó sin venta, sin pujas o porque nadie pagó |
| `publicada` | `true` para que salga en la web. Con `false` solo se ve en la vista previa |

El final `+01:00` de las fechas es la hora de Madrid en invierno. En verano es `+02:00`. La orden lo pone sola.

## La escala

| Si la puja más alta va | La siguiente sube como mínimo |
| --- | --- |
| Por debajo de 100 € | 5 € |
| De 100 € a 299 € | 10 € |
| De 300 € a 999 € | 20 € |
| Desde 1000 € | 50 € |

La escala y los 10 minutos de prórroga están en `src/lib/subastas.ts` y repetidos en `scripts/subasta.mjs`.
Si se cambian, hay que cambiarlos en los dos sitios. La página de normas y las preguntas frecuentes se ponen al día solas.

## Qué pasa en el resto de la web

Mientras una subasta está abierta, a punto de abrir o en el cierre, sale sola en una franja arriba de todas las páginas,
en la portada y en la ficha del cuadro. Cada visitante ve la fase con su hora real, aunque la web se publicara antes.
Al confirmarse el resultado, desaparece de esos sitios y queda en «Subastas cerradas».

## Antes de la primera

Falta que una asesoría confirme tres cosas: si Carmen puede vender en subasta tal como está dada de alta (la Ley 7/1996 limita
la venta en subasta pública a empresas que se dedican a subastar o al comercio al por menor), si se aplican los 14 días de
devolución y cómo se factura. Hasta entonces, la página de subastas lo dice en la vista previa y no hay ninguna publicada.
