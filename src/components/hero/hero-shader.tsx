"use client";

import { useEffect, useRef } from "react";
import { getScrollVelocity } from "@/lib/scroll-velocity";

const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

// Recta de circuito de noche vista desde una cámara baja: asfalto con goma, línea blanca,
// pianos rojos y blancos, focos en el horizonte y estelas de velocidad hacia el punto de fuga.
// uDist es la distancia recorrida: la acumula JS, así un cambio de velocidad nunca hace saltar la escena.
const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uDist;
uniform float uBoost;
uniform float uTime;

const vec3 ASPHALT = vec3(0.082, 0.086, 0.102);
const vec3 SECTOR = vec3(0.698, 0.427, 1.0);
const vec3 KERB_RED = vec3(0.86, 0.2, 0.16);
const vec3 KERB_WHITE = vec3(0.82, 0.83, 0.85);

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  float horizon = 0.58;
  vec2 vp = vec2(0.66, horizon);
  vec3 col;

  // Brillo morado del horizonte, como los focos de un circuito de noche.
  float glowX = exp(-pow((uv.x - vp.x) * aspect * 1.4, 2.0));
  vec3 haze = SECTOR * 0.42 * glowX + vec3(0.07, 0.07, 0.1);

  if (uv.y > horizon) {
    float h = uv.y - horizon;
    col = mix(haze, ASPHALT * 0.8, smoothstep(0.0, 0.32, h));
    // Torres de focos: puntos de luz en fila sobre el horizonte. Se suman las celdas vecinas
    // para que el halo de un foco no se corte en el borde de su celda.
    float base = floor(uv.x * aspect * 18.0);
    for (int k = -1; k <= 1; k++) {
      float cell = base + float(k);
      float r = hash(vec2(cell, 7.0));
      vec2 lp = vec2((cell + 0.5) / (aspect * 18.0), horizon + 0.012 + r * 0.03);
      vec2 d = (uv - lp) * vec2(aspect, 1.0);
      float flicker = 0.75 + 0.25 * sin(uTime * (1.0 + r * 2.0) + r * 20.0);
      float on = step(0.55, r) * flicker;
      vec3 tint = mix(vec3(1.0, 0.93, 0.85), SECTOR, step(0.85, r));
      col += tint * on * exp(-dot(d, d) * 9000.0) * (0.35 + glowX) * 2.2;
      col += tint * on * exp(-dot(d, d) * 900.0) * 0.1;
    }
  } else {
    float dy = horizon - uv.y;
    float camH = 2.6;
    float z = camH * 1.6 / dy;
    // La recta se curva suavemente hacia el fondo y cambia de lado despacio.
    float bend = sin(uTime * 0.11) * 0.0045;
    float x = (uv.x - vp.x) * aspect * camH / dy - bend * z * z;

    float halfW = 6.0;
    float ax = abs(x);
    // Filtro por distancia: los detalles finos se funden lejos para que no hagan moiré.
    float far = smoothstep(18.0, 70.0, z);

    vec3 road = vec3(0.2, 0.205, 0.225);
    road *= 0.85 + 0.3 * mix(noise(vec2(x * 6.0, (z + uDist) * 3.0)), 0.5, far);
    // Goma de la trazada: banda más oscura que serpentea.
    float line = 1.8 * sin((z + uDist) * 0.05236); // periodo de 120 m
    road *= 1.0 - 0.4 * exp(-pow((x - line) * 0.9, 2.0));

    vec3 kerb = mix(KERB_RED, KERB_WHITE, step(0.5, fract((z + uDist) / 6.0)));
    kerb = mix(kerb, (KERB_RED + KERB_WHITE) * 0.5, far);

    vec3 runoff = vec3(0.1, 0.105, 0.115) * (0.8 + 0.4 * mix(noise(vec2(x * 2.0, (z + uDist) * 2.0)), 0.5, far));

    float edgeW = 0.18;
    float kerbW = 1.3;
    float aa = 0.02 * z;
    col = runoff;
    col = mix(col, kerb, smoothstep(halfW + kerbW + aa, halfW + kerbW - aa, ax));
    col = mix(col, KERB_WHITE * 0.9, smoothstep(halfW + aa, halfW - aa, ax));
    col = mix(col, road, smoothstep(halfW - edgeW + aa, halfW - edgeW - aa, ax));

    // Luz de los focos en el asfalto y niebla hacia el horizonte.
    col *= 0.6 + 0.9 * exp(-pow(x * 0.06, 2.0)) * (0.4 + glowX);
    // Reflejo morado del horizonte sobre el asfalto cercano a la trazada.
    col += SECTOR * 0.05 * exp(-pow(x * 0.12, 2.0)) * smoothstep(60.0, 12.0, z);
    col = mix(col, haze, smoothstep(12.0, 160.0, z));

    // Estelas de velocidad que nacen en el punto de fuga; crecen al hacer scroll.
    vec2 d = (uv - vp) * vec2(aspect, 1.0);
    float ang = atan(d.y, d.x);
    float lane = floor(ang * 60.0);
    float rnd = hash(vec2(lane, 3.0));
    float seg = fract(0.25 / max(length(d), 0.001) * (0.6 + rnd) - uDist / 60.0 - rnd * 7.0);
    float width = 1.0 - abs(fract(ang * 60.0) - 0.5) * 2.0;
    float streak = step(0.72, rnd) * smoothstep(0.0, 0.25, seg) * step(seg, 0.25) * smoothstep(0.6, 1.0, width);
    vec3 tint = rnd > 0.93 ? vec3(0.204, 0.835, 0.541) : rnd > 0.84 ? SECTOR : vec3(0.95);
    col += tint * streak * (0.12 + 0.45 * uBoost) * smoothstep(0.02, 0.3, length(d));
  }

  // Más oscuro a la izquierda, detrás del texto, y fundido con el asfalto abajo.
  float keep = mix(0.28, 1.0, smoothstep(0.12, 0.72, uv.x)) * smoothstep(0.0, 0.25, uv.y);
  col = mix(ASPHALT, col, keep);
  col += (hash(gl_FragCoord.xy) - 0.5) * 0.018;
  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** Metros por segundo a ritmo de crucero y con el scroll a tope. */
const CRUISE = 22;
const MAX_EXTRA = 70;

/**
 * Fondo del hero en WebGL: una recta de circuito que se recorre.
 * La salida arranca desde parado, el scroll acelera de forma suave, se pausa fuera de vista
 * y con reduced-motion pinta un solo fotograma.
 */
export function HeroShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = (canvas.getContext("webgl2", { antialias: false, alpha: false }) ??
      canvas.getContext("webgl", { antialias: false, alpha: false })) as WebGLRenderingContext | null;
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vs || !fs || !program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "uRes");
    const uDist = gl.getUniformLocation(program, "uDist");
    const uBoost = gl.getUniformLocation(program, "uBoost");
    const uTime = gl.getUniformLocation(program, "uTime");

    // La distancia se reinicia cada 6000 m (múltiplo del piano, la goma y las estelas) para no perder precisión en float.
    const WRAP = 6000;
    let dist = 0;
    let speed = 0;
    let time = 0;

    // La resolución va en cada fotograma: si el efecto se monta dos veces (StrictMode, recarga en caliente)
    // el lienzo ya tiene su tamaño y resize no la volvería a mandar al programa nuevo.
    const draw = () => {
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uDist, dist);
      gl.uniform1f(uBoost, Math.min(Math.max((speed - CRUISE) / MAX_EXTRA, 0), 1));
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // Redimensiona y repinta en el mismo paso: así el lienzo nunca se queda en blanco un fotograma
    // (pasaba al ocultarse la barra del navegador en móvil mientras se hace scroll).
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width === w && canvas.height === h) {
        gl.viewport(0, 0, w, h);
        return;
      }
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      draw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      dist = 37;
      time = 4;
      draw();
      return () => ro.disconnect();
    }

    let raf = 0;
    let last = performance.now();
    let visible = true;
    const launchAt = performance.now() + 900;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      // Hasta que se apaga el semáforo el coche está parado; luego sale y el scroll suma velocidad.
      const launched = now >= launchAt;
      const extra = Math.min(Math.abs(getScrollVelocity()) * 1.6, MAX_EXTRA);
      const target = launched ? CRUISE + extra : 0;
      // Aceleración y frenada con su propia inercia, independientes del framerate.
      const rate = target > speed ? 2.2 : 1.4;
      speed += (target - speed) * (1 - Math.exp(-rate * dt));
      dist = (dist + speed * dt) % WRAP;
      time += dt;
      draw();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !document.hidden) start();
      else stop();
    });
    io.observe(canvas);

    const onVisibility = () => (document.hidden || !visible ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 h-full w-full bg-asphalt"
    />
  );
}
