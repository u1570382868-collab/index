import type { Campo } from '../components/Compositor.astro';

// Las cuatro preguntas con las que se compone el mensaje de un encargo. Las usan la página de encargos y la de lugares.
export const CAMPOS_ENCARGO: Campo[] = [
  { id: 'lugar', etiqueta: 'Lugar o motivo', frase: 'El lugar o el motivo es ….', pregunta: '¿Qué lugar o motivo quieres?', ayuda: 'Puede ser una playa, una casa, una montaña o una frase.' },
  { id: 'cuando', etiqueta: 'Para cuándo', frase: 'Lo querría para ….', pregunta: '¿Para cuándo lo necesitas?', ayuda: 'Por ejemplo, el 15 de marzo, o cuando puedas si no tienes prisa.' },
  { id: 'donde', etiqueta: 'Dónde irá', frase: 'Irá colgado en ….', pregunta: '¿Dónde irá colgado?', ayuda: 'Por ejemplo, el salón, encima de un sofá de dos metros.' },
  { id: 'presupuesto', etiqueta: 'Presupuesto aproximado', frase: 'Mi presupuesto es de unos ….', pregunta: '¿Qué presupuesto aproximado tienes?', ayuda: 'Me sirve para proponerte medida y formato.' },
];
