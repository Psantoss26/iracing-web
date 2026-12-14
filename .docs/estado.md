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
- 34 tests (lógica y componentes), tipos, lint y build en verde.

## Pendiente

- Repositorio sin commits propios: todo el trabajo está sin commitear.
- Diccionario en inglés.
- Páginas reales para cada sección (hoy son anclas de la landing).
- Calendario, estadísticas, scoreboards y rankings: dependen de tener acceso a la API de datos
  de iRacing. En la landing se enseñan con datos de ejemplo marcados como tales.
- Setups públicos y configurador con datos reales, en lugar de mocks y reglas orientativas.
- Despliegue: no hay ninguno configurado.
