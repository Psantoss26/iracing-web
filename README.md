# Tenthwise

Web independiente (no oficial) para pilotos de iRacing: setups públicos, configurador de setups
según tu forma de conducir, guía para hacer setups, overlays y coaching con telemetría.
Esta primera fase es la landing, que fija la marca y el lenguaje de movimiento.

iRacing es una marca de iRacing.com Motorsport Simulations. Tenthwise no está afiliado a ella.

## Arrancar

```bash
npm install
```

```bash
npm run dev
```

Abre http://localhost:3000 (redirige a `/es`).

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo (Turbopack) |
| `npm run build` | Build de producción |
| `npm test` | Tests con Vitest (`npx vitest run` para una sola pasada) |
| `npm run typecheck` | Comprobación de tipos |
| `npm run lint` | ESLint |

## Estructura

```
src/
  app/[lang]/        layout y página por idioma
  app/globals.css    tokens de marca (@theme de Tailwind 4) y superficies
  components/hero/   hero: shader WebGL, mapa del circuito, cuenta atrás
  components/sections/  una sección por archivo
  data/              datos de ejemplo (mock) separados de los componentes
  i18n/              idiomas, diccionario `es` y carga por idioma
  lib/               lógica pura con tests: formato, cuenta atrás, telemetría, reglas del configurador
```

## Documentación

- [.docs/diseno.md](.docs/diseno.md): qué es, stack, tokens, estructura y movimiento.
- [.docs/estilo.md](.docs/estilo.md): cómo construir algo nuevo sin salirse de la marca.
- [.docs/estado.md](.docs/estado.md): qué está hecho y qué falta.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, GSAP 3.15 (ScrollTrigger,
DrawSVG, MotionPath, Flip) con `@gsap/react`, Lenis y WebGL2 sin librerías. Tests con Vitest,
Testing Library y jsdom.

## Licencia

Código bajo licencia [MIT](LICENSE). La licencia no cubre las marcas: «iRacing» pertenece a iRacing.com Motorsport Simulations.
