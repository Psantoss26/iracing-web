# Diseño · Tenthwise, fase 1 (landing)

## Qué es

**Tenthwise** es una web independiente (no oficial) para pilotos de iRacing: setups públicos,
un configurador que adapta el setup a la forma de conducir de cada uno, una guía para aprender
a hacer setups, overlays y coaching con telemetría. Calendario, estadísticas personales,
scoreboards y rankings llegarán cuando haya acceso a la API de datos de iRacing; en la landing
se enseñan con datos de ejemplo y marcados como tales.

El nombre viene de «cada décima cuenta»: el piloto sabio con las décimas. Se buscó el
14-12-2026 y no lo usa ninguna marca, app ni web de sim racing.

## Objetivos de la fase 1

- Landing completa que fije la marca: paleta, tipografía, tono y lenguaje de movimiento.
- Cada sección presenta una funcionalidad futura con una demo visual que se mueve con el scroll
  o responde al usuario (el configurador funciona de verdad con reglas orientativas).
- Base técnica para crecer: Next.js App Router, rutas por idioma, diccionario de textos y datos
  mock separados de los componentes.

## No objetivos

- Cuentas, login, perfiles, backend, base de datos, pagos.
- Conexión con la API de iRacing o datos reales.
- Páginas más allá de la landing (las anclas apuntan a secciones de la misma página).
- Usar logos, tipografía o colores de iRacing: solo se le nombra como simulador.

## Stack

| Pieza | Versión | Motivo |
|---|---|---|
| Next.js (App Router, Turbopack) | 16.5 | Base para páginas, API y datos reales en las fases siguientes |
| React | 19.3 | |
| TypeScript | 5 | |
| Tailwind CSS | 4.3 | Tokens en `@theme`, utilidades para maquetar |
| GSAP + ScrollTrigger, DrawSVG, MotionPath, Flip | 3.15 | Toda la animación pasa por GSAP: timelines, scroll y `matchMedia` para reduced-motion |
| @gsap/react (`useGSAP`) | 2.1 | Limpieza automática en React |
| Lenis | 1.3 | Scroll suave sincronizado con el ticker de GSAP |
| WebGL2 a mano | | Shader del hero sin dependencias (sin three.js: no compensa para un fondo) |
| Vitest + Testing Library + jsdom | 5 / 16 | Tests de la lógica y de los componentes |

Decisión de Pablo (14-12-2026): Next.js + GSAP. Sustituye a la restricción del plan de «una
sola librería de animación»: GSAP es la única librería de animación; Lenis solo gestiona el scroll.

## Tokens

### Color

La paleta sale de la pantalla de tiempos: **morado** es el sector más rápido de la sesión,
**verde** tu mejor marca, **amarillo** más lento. Rojo es la traza de freno. Cada color
significa lo mismo en toda la web; no se usan como decoración.

| Token | Hex | Uso |
|---|---|---|
| `asphalt` | `#15161A` | Fondo de las secciones de pista (oscuras) |
| `carbon` | `#1F2127` | Paneles sobre asfalto |
| `line` | `#30333C` | Bordes y divisiones sobre oscuro |
| `fog` | `#A0A5B0` | Texto secundario sobre oscuro (7,2:1) |
| `chalk` | `#F2F3F5` | Texto principal sobre oscuro |
| `paper` | `#E6E8EB` | Fondo de las secciones de garaje (claras: hojas de setup) |
| `graphite` | `#5A5F6B` | Texto secundario sobre `paper` (5,4:1) |
| `sector` | `#B26DFF` | Marca, foco, acción principal. Sector más rápido |
| `sector-ink` | `#7A2FE0` | Morado para texto sobre `paper` (5,1:1) |
| `pb` | `#34D58A` | Mejora, ganancia, mejor marca personal |
| `slow` | `#F4C430` | Pérdida, más lento, avisos |
| `brake` | `#FF4D3D` | Freno, error |

### Tipografía

Una sola familia: **Archivo** variable (pesos 100–900, ancho 62–125 %, con itálica).
El eje de ancho es el recurso de marca: los titulares van anchos (125) en itálica y peso 800,
como rotulación de carrocería, y en la entrada del hero se estiran de 62 a 125, como un coche que
coge velocidad. El texto corrido va a ancho 100 y peso 400. Las cifras de tiempos usan
`tabular-nums` de la misma familia (nada de monoespaciada).

Escala (base 17 px, razón 1,333):

| Paso | Tamaño | Uso |
|---|---|---|
| display | `clamp(3.25rem, 8.5vw, 8.5rem)` | Titular del hero y del cierre |
| h2 | `clamp(2.25rem, 4.6vw, 4rem)` | Título de sección |
| h3 | `1.6rem` | Título de bloque |
| lead | `1.25rem` | Entradilla |
| body | `1.0625rem` / 1,6 | Texto |
| small | `0.875rem` | Datos secundarios |

Reglas: sentence case siempre (nada de etiquetas en mayúsculas), líneas de menos de 70
caracteres, sin palabras resaltadas en otro color dentro de un titular, sin flechas añadidas
a los botones.

### Forma

- Radios: 2 px en controles y chips, 6 px en paneles. El corte en diagonal (clip-path de 12 px)
  marca solo los elementos «de pista»: botón principal y paneles de overlay.
- Sin sombras grises genéricas: la profundidad sobre oscuro viene de `carbon` + borde `line`.
- Grano de asfalto (ruido SVG al 6 %) sobre las secciones oscuras.

## Estructura de la landing

```
┌ nav fija ─ logo · Setups Configurador Guía Overlays Coaching Datos · [Probar el configurador]
│
├ HERO (asfalto + shader WebGL de estelas)
│   Cada décima cuenta.              ┌ mapa de circuito ficticio ┐
│   entradilla                       │ coche dando la vuelta     │
│   [Explorar setups] [La guía]      └ S1 S2 S3 · vuelta · delta ┘
│   El calendario semanal cambia en 2 d 14 h 03 m
│
├ SETUPS (papel)        hojas de setup filtrables por clase (Flip al filtrar)
├ CONFIGURADOR (asfalto) síntoma por fase de curva + estabilidad↔agilidad → cambios
├ GUÍA (papel)          5 pasos en orden, carril horizontal fijado al scroll (vertical en móvil)
├ OVERLAYS (asfalto)    relativo, delta, combustible y entradas en vivo
├ COACHING (asfalto)    trazas tú vs referencia que se dibujan con el scroll + hallazgos
├ DATOS (papel)         «llega con la API»: calendario, ranking y perfil de ejemplo con contadores
├ CIERRE (asfalto)      titular ancho + dos acciones
└ FOOTER                navegación, aviso de proyecto no oficial
```

Alineación a la izquierda en todo el sitio; rejilla de 12 columnas con margen
`clamp(1.25rem, 4vw, 3.5rem)`. Las secciones alternan asfalto (pista) y papel (garaje).
La numeración solo aparece donde hay secuencia real: los pasos de la guía y los sectores S1–S3.

## Movimiento

Un solo momento orquestado al cargar (hero) y, en el resto, movimiento que cuenta algo
del contenido, no entradas genéricas iguales en cada sección:

| Sección | Movimiento | Disparo |
|---|---|---|
| Hero | Titular de ancho 62→125, el circuito se dibuja (DrawSVG), el coche recorre la vuelta (MotionPath) y los sectores se colorean al pasar | Carga |
| Hero (fondo) | Shader de estelas que acelera con la velocidad del scroll | Continuo, pausado fuera de vista |
| Setups | Las hojas se reparten como papeles sobre la mesa; al filtrar se recolocan con Flip | Scroll (una vez) / clic |
| Configurador | Las recomendaciones entran y salen al cambiar el síntoma; el coche resalta el eje afectado | Interacción |
| Guía | Carril horizontal fijado; la barra de progreso es una vuelta | Scroll (scrub) |
| Overlays | Los widgets cobran vida al entrar en vista y se pausan al salir | Scroll (toggle) |
| Coaching | Las trazas se dibujan con el scroll y aparecen los hallazgos en su punto | Scroll (scrub) |
| Datos | Los contadores suben hasta su cifra y las filas del ranking entran escalonadas | Scroll (una vez) |
| Cierre | Titular que se estira como el del hero | Scroll (una vez) |

Reglas:

- Solo `transform`, `opacity`, `stroke-dashoffset` y el eje `wdth`; nada que fuerce layout.
- Curvas: `power3.out` para entradas, `expo.inOut` para recolocaciones, `none` en scrub.
  Duraciones de 0,4 a 1,2 s.
- Todo el movimiento se crea dentro de `gsap.matchMedia()` con
  `(prefers-reduced-motion: no-preference)`. Con reduced-motion: Lenis apagado, el contenido
  aparece en su estado final, el shader pinta un solo fotograma, los overlays se quedan quietos
  y los contadores muestran su cifra final.
- El estado inicial oculto lo pone GSAP, nunca el CSS: sin JS, todo se ve.

## Textos e idioma

Español, en `src/i18n/dictionaries/es.ts`, con rutas `/[lang]` y `es` como único idioma por
ahora. Añadir inglés = un diccionario más con el mismo tipo.

Tono: directo y de pista, segunda persona, frases cortas. Se nombra lo que el piloto entiende
(«entrada en curva», «subviraje»), no cómo está hecho.

## Rediseño de diciembre: más carrera en cada sección

Decidido con Pablo el 14-12-2026. La landing se veía plana: el fondo de recta en perspectiva
no parecía un circuito y el GT3 del configurador era un dibujo de juguete.

**Objetivos**
- Hero: fondo WebGL de una curva de circuito de noche vista desde un dron, con estelas de larga
  exposición (faros blancos, pilotos rojos) que fluyen por la trazada. El scroll las acelera y el
  semáforo de salida las suelta a los 900 ms, como antes.
- Configurador como panel técnico de box: barra de sesión arriba, plano técnico con rejilla y cotas,
  el Porsche 911 GT3 R (992) redibujado a escala (1 mm = 0,19 px) en vista lateral y frontal, y los
  ocho ajustes como barras de telemetría con su rango. Al entrar en pantalla el coche llega rodando
  y asienta la suspensión.
- Setups: una franja de pista vista desde arriba con un GT que la recorre al ritmo del scroll y
  cruza la línea de meta.
- Coaching: duelo con el coche fantasma: tu coche y el de referencia recorren la misma curva con el
  scroll y se ve dónde se abre el hueco.

**Cambio del mismo día:** se quita la franja de pista de Setups; Pablo no quiere coches dibujados.

**Cambio del mismo día:** Pablo no quiere un coche dibujado. El configurador enseña una foto real
del GT3 con sus piezas señaladas y los ajustes encima, y nada más: se quitan el plano, las cotas,
la vista frontal y el esquema de curva.

**No objetivos:** cambiar los renders de Setups, datos reales, logos o marcas de terceros,
dependencias nuevas (todo en SVG, WebGL y GSAP).

**Decisiones**
- Las dos vistas del coche van dentro de un solo `role="img"` con la etiqueta del ajuste; los SVG
  de dentro son decorativos. Así el lector de pantalla oye un único coche.
- Los componentes nuevos (`GhostDuel`) usan ScrollTrigger con `scrub` dentro de
  `gsap.matchMedia(MOTION_OK)`; con reduced-motion se quedan en su fotograma final.
- Paleta y tipografía no cambian: asfalto, sector morado, verde de mejor vuelta y rojo de freno.
