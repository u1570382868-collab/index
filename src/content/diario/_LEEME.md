# Diario

Cada nota es un archivo `.md` en esta carpeta. El nombre del archivo es su dirección:
`harina-azucar-sal-y-arena-la-receta-de-cada-cuadro.md` se publica en `cdelri.art/diario/harina-azucar-sal-y-arena-la-receta-de-cada-cuadro/`.
Los archivos que empiezan por `_`, como este, no se publican.

## Una nota nueva

```md
---
titulo: "El título, tal como sale en la página y en Google"
descripcion: "Una o dos frases para Google y para cuando se comparte. Entre 70 y 165 caracteres."
resumen: "La entradilla: una o dos frases que salen bajo el título y en la portada del diario."
fecha: 2026-12-05
orden: 1
categoria: Encargos
portada: { obra: orilla-viva, n: 1 }
fotos:
  - { obra: orilla-viva, n: 2 }
obras: [orilla-viva]
llamada: encargo
publicada: false
---

El texto, en párrafos cortos.

## Un apartado

Más texto. Un [enlace a una ficha](/obra/orilla-viva/).
```

| Campo | Qué es |
| --- | --- |
| `fecha` | El día en que se publica la nota. Las más nuevas salen primero |
| `orden` | Para ordenar dos notas del mismo día: la de número más bajo va antes |
| `categoria` | Encargos, Técnica, Guías, Bodas, Talleres o Estudio |
| `portada` y `fotos` | Fotos de una ficha: el nombre de la obra y el número de la foto (1 es la primera) |
| `obras` | Las fichas que salen al final, en “Obras de esta nota” |
| `llamada` | El cierre de la nota: `encargo`, `medida`, `boda` o `taller` |
| `publicada` | Con `false` la nota solo se ve en la vista previa |

## Cómo se escribe

- Habla Carmen, en primera persona y de tú, como cuando contesta un mensaje.
- Frases completas, unidas con comas y con “y”, “pero”, “porque” o “así que”. Nada de frases sueltas de dos palabras para hacer efecto.
- Sin dos puntos ni punto y coma, tampoco en el título. Lo que se enumera va dentro de la frase.
- Nada cursi ni de anuncio. Primero el dato, y el adjetivo solo si aporta algo.
- Solo hechos que Carmen haya contado o que estén en una ficha. Lo que no se sabe, no se pone.
- Sin rayas largas, sin cursivas y sin números romanos.
- Cada nota enlaza a las fichas de las que habla y termina diciendo qué puede hacer quien la lee.

## Ideas para las siguientes

Cada una sale de un audio de dos minutos de Carmen.

1. El primer taller: qué pintaron, cuántas eran y qué se llevaron.
2. Una boda en acuarela de principio a fin: de la foto de la iglesia a la invitación impresa.
3. Por qué harina y azúcar: cómo llegó a esa mezcla y qué hace cada cosa.
4. Tres piezas para un café de Madrid: el encargo, los tonos tierra y el arte rupestre.
5. El título escrito en el canto: “Que grande Tu mar, que pequeña mi barca”.
6. Qué fotos mandar para un encargo y cuáles no sirven.
7. Cuaderno de viajes: Florencia y el norte, del natural.
8. Cómo cuidar un cuadro con textura en casa.
