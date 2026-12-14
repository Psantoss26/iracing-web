# Estilo · cómo construir sin salirse de la marca

Los tokens y su porqué están en [diseno.md](diseno.md). Esto son las reglas prácticas para
añadir páginas, secciones o componentes.

## Color

- Los colores de tiempos significan siempre lo mismo: `sector` (morado) es lo mejor de la
  sesión y la acción principal; `pb` (verde), mejora; `slow` (amarillo), pérdida o aviso;
  `brake` (rojo), freno o error. No se usan para decorar ni para distinguir series sin más.
- Sobre `paper`, el texto de color usa la variante `-ink` (`sector-ink`, `pb-ink`,
  `slow-ink`). Los colores base no llegan al contraste AA sobre claro.
- Superficies: `.surface-asphalt` (pista, oscura, con grano) y `.surface-paper` (garaje,
  clara). `.surface-asphalt` lleva `position: relative` e `isolation: isolate`, así que sus
  decorados absolutos con `-z-10` se quedan dentro. `.surface-paper` no los lleva: si se le
  pone un decorado absoluto, hay que añadir `relative isolate` a la sección.

## Tipografía

- Una sola familia, Archivo. Titulares con `.type-livery` (ancho 125, itálica, 800; el ancho
  se anima con la variable `--wdth`). Texto con `text-body`, `text-lead` y `text-small`.
- Cifras de tiempos con `.nums` (tabular) y siempre formateadas con `src/lib/format.ts`:
  `formatSeconds` y `formatLapTime`. Nunca se escribe «0,000» a mano.
- Sentence case. Nada de etiquetas en mayúsculas, palabras resaltadas en titulares ni flechas
  en los botones.

## Textos

- Todo texto visible va en `src/i18n/dictionaries/es.ts`. El tipo del diccionario sale de
  ese archivo: un idioma nuevo tiene que cumplirlo entero.
- Los datos de ejemplo van en `src/data/` y se marcan como ejemplo en la interfaz.
- Cada `<nav>` lleva su propia `aria-label`.

## Movimiento

- Todo con GSAP, dentro de `useGSAP` y de `gsap.matchMedia()` con la consulta `MOTION_OK` de
  `src/lib/gsap.ts`. Fuera de ella el componente se ve en su estado final.
- El estado inicial oculto lo pone GSAP, no el CSS.
- Lo que no crea el contexto de matchMedia (un `delayedCall` dentro de un callback, un
  `ticker.add`, un `ScrollTrigger.create` suelto) se mata en la función de limpieza que
  devuelve `mm.add`. Esa limpieza también devuelve el estado de React a su valor estático.
- Un movimiento por sección, y que cuente algo del contenido. Nada de fundidos genéricos
  repetidos.
- Lo que corre continuamente (shader, overlays) se pausa fuera de la vista con un
  ScrollTrigger `onToggle`.

## Componentes y lógica

- La lógica pura (cálculos, reglas, interpolaciones) va en `src/lib/`, con su test al lado.
  Los componentes solo pintan.
- Las secciones reciben del diccionario sus textos y el `locale`.
- Este Next.js 16 trae cambios: antes de usar una API suya, se lee su guía en
  `node_modules/next/dist/docs/` (lo recuerda `AGENTS.md`).
