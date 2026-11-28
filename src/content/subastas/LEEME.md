# Subastas

Cada subasta es un archivo `.json` en esta carpeta. El nombre del archivo es su dirección:
`horizonte-rojizo.json` se publica en `cdelri.art/subastas/horizonte-rojizo/`.

## Lo rápido: con una orden

Desde la carpeta del proyecto, sin abrir ningún archivo. Las fechas van en hora de Madrid.

| Quiero… | Escribo… |
| --- | --- |
| Ver cómo van | `npm run subasta -- ver` |
| Abrir una | `npm run subasta -- nueva horizonte-rojizo 150 10 "2026-12-01 10:00" "2026-12-08 21:00"` |
| Apuntar una puja | `npm run subasta -- puja horizonte-rojizo 180 2` |
| Publicarla | `npm run subasta -- publicar horizonte-rojizo` |
| Cerrarla y adjudicar | `npm run subasta -- cerrar horizonte-rojizo` |

En `nueva`, los números son el precio de salida y el incremento. En `puja`, el importe y la paleta; si el mensaje llegó antes,
se añade su hora: `"2026-12-02 18:40"`. El guion avisa si la puja no llega al mínimo o cae fuera de plazo.
Después de `nueva` hay que escribir en el archivo las frases de `entrega` y `pago`.

Lo que sigue explica lo mismo a mano, campo a campo.

## Abrir una subasta

1. Copia este bloque en un archivo nuevo, por ejemplo `horizonte-rojizo.json`.
2. Cambia los datos.
3. Pon `"publicada": true` cuando quieras que salga en la web.

```json
{
  "codigo": "S-2026-01",
  "obra": "horizonte-rojizo",
  "salida": 150,
  "incremento": 10,
  "abre": "2026-12-01T10:00:00+01:00",
  "cierra": "2026-12-08T21:00:00+01:00",
  "entrega": "Entrega en mano en Madrid, o envío a la península, que se suma al precio.",
  "pago": "Bizum o transferencia en los tres días siguientes al cierre.",
  "nota": null,
  "pujas": [],
  "actualizado": null,
  "adjudicada": null,
  "publicada": false
}
```

| Campo | Qué es |
| --- | --- |
| `codigo` | Número de la subasta. Año y orden: `S-2026-01`. Sale en el mensaje de WhatsApp de cada puja |
| `obra` | El nombre del archivo de la ficha en `src/content/obras/`, sin `.json`. De ahí salen el título, las fotos y las medidas |
| `salida` | Precio de salida, en euros |
| `incremento` | Cuánto hay que subir como mínimo sobre la puja más alta |
| `abre`, `cierra` | Día y hora. El final `+01:00` es la hora de Madrid en invierno; en verano es `+02:00` |
| `entrega`, `pago` | Una frase cada una. Salen tal cual en la página |
| `nota` | Cualquier aviso propio de esta subasta, o `null` |
| `pujas` | Las pujas confirmadas (ver abajo) |
| `actualizado` | Cuándo se apuntó la última puja. Sale como «Marcador puesto al día el…» |
| `adjudicada` | Al cerrar: `{ "importe": 230, "paleta": 3 }` |
| `publicada` | `true` para que salga en la web. Con `false` solo se ve en la vista previa |

## Apuntar una puja

Cuando Carmen confirma una puja por WhatsApp, se añade una línea a `pujas` y se cambia `actualizado`:

```json
"pujas": [
  { "importe": 150, "paleta": 1, "hora": "2026-12-01T10:12:00+01:00" },
  { "importe": 170, "paleta": 2, "hora": "2026-12-02T18:40:00+01:00" }
],
"actualizado": "2026-12-02T18:45:00+01:00"
```

La paleta es el número que Carmen le da a cada persona la primera vez que puja. En la web nunca sale el nombre ni el teléfono.
El orden da igual: la web las ordena sola. Al guardar el cambio en GitHub, la web se publica en unos dos minutos.

## Cerrar

A la hora de cierre la página deja de admitir pujas sola. Después, con el resultado confirmado, se pone
`"adjudicada": { "importe": 230, "paleta": 3 }` y la página enseña «Adjudicado por 230 €».
En la ficha de la obra conviene cambiar el estado a `"vendida"`.

## Qué pasa en el resto de la web

Mientras una subasta está abierta o a punto de abrir, sale sola en una franja arriba de todas las páginas,
en la portada y en la ficha del cuadro. Al cerrar, desaparece de esos sitios y queda en «Subastas cerradas».
