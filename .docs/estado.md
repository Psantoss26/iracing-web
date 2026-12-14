# Estado

Actualizado el 14-12-2026.

## Hecho: fase 1, landing

- Marca Tenthwise: paleta de la pantalla de tiempos, tipografía Archivo variable y lenguaje de
  movimiento ([diseno.md](diseno.md), [estilo.md](estilo.md)).
- Hero: shader WebGL2 de estelas que reacciona a la velocidad del scroll, circuito ficticio
  que se dibuja con un coche dando vueltas y sectores que se colorean, y una cuenta atrás al
  cambio de semana del calendario (martes 00:00 UTC).
- Secciones: setups (filtro con Flip), configurador (funciona con reglas orientativas),
  guía en carril horizontal, overlays en vivo, coaching con trazas, datos de ejemplo y cierre.
- Rutas por idioma (`/es`) y diccionario de textos, preparado para un segundo idioma.
- Reduced-motion respetado en todo; sin JS se ve el contenido en su estado final.
- 39 tests (lógica y componentes), tipos, lint y build en verde.

## Hecho: landing más visual (14-12-2026)

- Hero: el shader es ahora una recta de circuito de noche (asfalto con goma, pianos, focos y
  estelas). La distancia recorrida la acumula JS y el scroll solo suma velocidad con inercia,
  así que no da saltos ni se raya al hacer scroll. La resolución se manda en cada fotograma
  porque, con StrictMode, el segundo montaje se quedaba sin ella y pintaba negro.
- Setups: cada hoja lleva el nombre exacto del coche en iRacing y su render oficial de iRacing
  sin fondo, sobre un fondo de estudio oscuro, más el tiempo de referencia y las condiciones:
  asfalto, aire, cielo y hora, y goma en pista. Los renders salen de
  `images-static.iracing.com/img/cars/<coche>/<coche>-small.jpg` (480×270, el mismo encuadre
  3/4 para todos). Se recortaron con rembg (`isnet-general-use`) y están en `public/cars/` como
  WebP transparente de 480×240, todos con el mismo margen y apoyados en la misma línea. Tienen
  copyright de iRacing: Pablo decidió usarlos igualmente. Si se cambia un render en
  `public/cars/`, hay que borrar `.next/dev/cache/images` o el servidor de desarrollo sigue
  sirviendo la imagen vieja.
- Configurador: Porsche 911 GT3 R (992) dibujado en SVG (`gt3-car.tsx`). La altura, el ala,
  el reparto de frenada, las barras, el diferencial y el control de tracción se ven en el coche;
  cada consejo tiene «Ver en el coche» y la hoja de setup marca el valor que cambia.

## Pendiente

- Repositorio sin commits propios: todo el trabajo está sin commitear.
- Diccionario en inglés.
- Páginas reales para cada sección (hoy son anclas de la landing).
- Calendario, estadísticas, scoreboards y rankings: dependen de tener acceso a la API de datos
  de iRacing. En la landing se enseñan con datos de ejemplo marcados como tales.
- Setups públicos y configurador con datos reales, en lugar de mocks y reglas orientativas.
- Despliegue: no hay ninguno configurado.
