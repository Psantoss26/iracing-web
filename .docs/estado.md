# Estado

Actualizado el 14-12-2026.

## Hecho: fase 1, landing

- Marca Tenthwise: paleta de la pantalla de tiempos, tipografía Archivo variable y lenguaje de
  movimiento ([diseno.md](diseno.md), [estilo.md](estilo.md)).
- Hero: shader WebGL2 de estelas que reacciona a la velocidad del scroll, circuito ficticio
  que se dibuja con un coche dando vueltas y sectores que se colorean, y una cuenta atrás al
  cambio de semana del calendario (martes 00:00 UTC).
- Secciones: solo tres, numeradas en el menú y en su rótulo: 01 Setups (filtro con Flip),
  02 Configurador (reglas orientativas) y 03 Coaching (trazas), más el cierre. La guía, los
  overlays y los datos del piloto se quitaron el 14-12-2026; su código está en `a429727`.
- Rutas por idioma (`/es`) y diccionario de textos, preparado para un segundo idioma.
- Reduced-motion respetado en todo; sin JS se ve el contenido en su estado final.
- 33 tests (lógica y componentes), tipos, lint y build en verde.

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
- Configurador: foto real de perfil del Porsche 911 GT3 R en `public/cars/porsche-911-gt3-r-perfil.webp`
  (2400×1000, exportada con sharp; el crédito va en el pie de foto). Sobre la foto hay puntos
  colocados en cada pieza (`SPOTS` en `configurator.tsx`, en % de la imagen); si se cambia la foto
  hay que recolocarlos. Las etiquetas salen desde `lg`; en pantallas pequeñas los ajustes van en una
  lista debajo. Cada consejo tiene «Ver en el coche» y resalta su pieza.

## Pendiente

- Diccionario en inglés.
- Páginas reales para cada sección (hoy son anclas de la landing).
- Guía, overlays y datos del piloto (calendario, estadísticas, rankings): fuera de la landing
  por ahora; los datos dependen de tener acceso a la API de iRacing.
- Setups públicos y configurador con datos reales, en lugar de mocks y reglas orientativas.
- Despliegue: no hay ninguno configurado.
