"use client";

import { useEffect, useRef } from "react";
import { getScrollVelocity } from "@/lib/scroll-velocity";

const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

// Curva de circuito de noche vista desde un dron, como una foto de larga exposición:
// hierba y grava a oscuras, pianos en el vértice, torres de focos y las estelas de los coches
// (faros blancos delante, pilotos rojos detrás) que fluyen por la trazada.
// uDist es la distancia recorrida: la acumula JS, así un cambio de velocidad nunca hace saltar la escena.
const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uDist;
uniform float uBoost;
uniform float uTime;

const vec3 ASPHALT = vec3(0.082, 0.086, 0.102);
const vec3 SECTOR = vec3(0.698, 0.427, 1.0);
const vec3 KERB_RED = vec3(0.78, 0.17, 0.14);
const vec3 KERB_WHITE = vec3(0.8, 0.81, 0.83);
const vec3 HEAD = vec3(1.0, 0.95, 0.86);
const vec3 TAIL = vec3(1.0, 0.16, 0.1);
const float HALF_W = 0.105;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

float fbm(vec2 p) { return 0.6 * noise(p) + 0.3 * noise(p * 2.3 + 7.1) + 0.1 * noise(p * 5.1 + 3.7); }

// Eje del circuito: una ese enlazada, y = f(x) en coordenadas del mundo.
float track(float x) { return 0.34 * sin(x * 1.2 + 0.5) + 0.1 * sin(x * 2.6 + 1.9); }
float dTrack(float x) { return 0.408 * cos(x * 1.2 + 0.5) + 0.26 * cos(x * 2.6 + 1.9); }
float ddTrack(float x) { return -0.4896 * sin(x * 1.2 + 0.5) - 0.676 * sin(x * 2.6 + 1.9); }

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  float zoom = 1.8;
  float px = zoom / uRes.y;

  // Cámara de dron: cenital, girada y con una deriva lenta, como si flotara sobre la curva.
  vec2 p = (uv - vec2(0.64, 0.52)) * vec2(aspect, 1.0) * zoom;
  float a = -0.38 + 0.025 * sin(uTime * 0.05);
  p = mat2(cos(a), sin(a), -sin(a), cos(a)) * p;
  p += vec2(0.05 * sin(uTime * 0.043), 0.03 * cos(uTime * 0.037));

  float slope = dTrack(p.x);
  float nrm = inversesqrt(1.0 + slope * slope);
  float off = (p.y - track(p.x)) * nrm;      // distancia con signo al eje
  float curv = ddTrack(p.x) * nrm * nrm * nrm; // curvatura: signo = lado del vértice
  float side = sign(curv);
  float bend = smoothstep(0.25, 1.1, abs(curv));
  float ao = abs(off);
  float along = p.x / nrm;

  // Torres de focos junto a la pista: charcos de luz cálida sobre el suelo.
  float pools = 0.0;
  for (int k = 0; k < 5; k++) {
    float lx = -2.4 + float(k) * 1.25;
    float sd = mod(float(k), 2.0) * 2.0 - 1.0;
    vec2 lp = vec2(lx, track(lx) + sd * 0.36);
    pools += exp(-dot(p - lp, p - lp) * 5.0);
  }
  float light = 0.5 + 1.1 * pools;

  // Hierba, grava fuera de las curvas y escapatoria de asfalto.
  vec3 col = vec3(0.03, 0.045, 0.038) * (0.6 + 0.8 * fbm(p * 14.0));
  col = mix(col, vec3(0.05, 0.07, 0.055), 0.5 * smoothstep(0.5, 0.75, noise(p * 3.0)));
  float gravelW = 0.2 * bend;
  float outer = step(0.0, -off * side);
  float gravel = outer * smoothstep(HALF_W + 0.05 + gravelW + px, HALF_W + 0.05 + gravelW - px, ao) * step(0.001, gravelW);
  vec3 gravelCol = vec3(0.16, 0.145, 0.12) * (0.7 + 0.6 * hash(floor(p * 260.0)));
  col = mix(col, gravelCol, gravel);
  col = mix(col, vec3(0.075, 0.078, 0.085) * (0.8 + 0.4 * noise(p * 40.0)), smoothstep(HALF_W + 0.05 + px, HALF_W + 0.05 - px, ao));

  // Pianos en el interior de las curvas y uno más fino por fuera.
  float stripe = step(0.5, fract(along * 22.0));
  vec3 kerb = mix(KERB_RED, KERB_WHITE, stripe);
  float kerbIn = (1.0 - outer) * bend * smoothstep(HALF_W + 0.03 + px, HALF_W + 0.03 - px, ao);
  float kerbOut = outer * bend * smoothstep(HALF_W + 0.015 + px, HALF_W + 0.015 - px, ao);
  col = mix(col, kerb, max(kerbIn, kerbOut));

  // Asfalto con grano, goma en la trazada y líneas blancas de borde.
  float racing = clamp(curv * 0.09, -0.07, 0.07);
  vec3 road = vec3(0.12, 0.125, 0.135) * (0.8 + 0.35 * fbm(p * 60.0));
  road *= 1.0 - 0.35 * exp(-pow((off - racing) * 28.0, 2.0));
  col = mix(col, road, smoothstep(HALF_W + px, HALF_W - px, ao));
  float edge = smoothstep(px * 1.5, 0.0, abs(ao - HALF_W + 0.006));
  col = mix(col, KERB_WHITE * 0.75, edge * 0.8);

  col *= light;

  // Estelas: cuatro coches por la trazada, cada uno con su ritmo; la cola se apaga en rojo.
  vec3 trails = vec3(0.0);
  for (int k = 0; k < 4; k++) {
    float fk = float(k);
    float lane = racing + (hash(vec2(fk, 1.0)) - 0.5) * 0.06;
    float lat = off - lane;
    float spacing = 2.2 + fk * 0.55;
    float travel = uDist * (0.028 + fk * 0.004);
    float q = (along - travel) / spacing + hash(vec2(fk, 2.0));
    float cell = floor(q);
    float on = step(0.3, hash(vec2(cell, fk + 5.0)));
    float len = 0.55 + 0.25 * hash(vec2(cell, fk));
    float t = (fract(q) - (1.0 - len)) / len; // 0 = cola, 1 = el coche
    float inTrail = step(0.0, t) * on;
    float w = max(0.0035, px * 0.9);
    float headL = exp(-pow((lat - 0.008) / w, 2.0)) + exp(-pow((lat + 0.008) / w, 2.0));
    float tailL = exp(-pow((lat - 0.009) / w, 2.0)) + exp(-pow((lat + 0.009) / w, 2.0));
    float fade = t * t;
    vec3 c = mix(TAIL * tailL, HEAD * headL, smoothstep(0.55, 1.0, t)) * fade;
    // El coche: un punto brillante con halo al frente de la estela.
    float head = exp(-pow((t - 1.0) * len * spacing / 0.03, 2.0)) * exp(-pow(lat / 0.03, 2.0));
    trails += (c * 1.6 + HEAD * head * 0.9) * inTrail;
  }
  // La exposición larga deja un rastro tenue de todas las vueltas anteriores.
  float ghost = exp(-pow((off - racing) / 0.022, 2.0));
  trails += mix(TAIL, HEAD, 0.35) * ghost * 0.06;
  col += trails * (0.85 + 0.6 * uBoost);

  // Torres de focos: el punto de luz y su destello.
  for (int k = 0; k < 5; k++) {
    float lx = -2.4 + float(k) * 1.25;
    float sd = mod(float(k), 2.0) * 2.0 - 1.0;
    vec2 lp = vec2(lx, track(lx) + sd * 0.36);
    vec2 d = p - lp;
    float flicker = 0.85 + 0.15 * sin(uTime * 1.3 + float(k) * 2.1);
    col += vec3(1.0, 0.93, 0.82) * flicker * (exp(-dot(d, d) * 9000.0) * 1.4 + exp(-dot(d, d) * 400.0) * 0.08);
  }

  // Bruma morada de los focos en la parte alta.
  col += SECTOR * 0.05 * smoothstep(0.4, 1.0, uv.y) * smoothstep(0.2, 0.9, uv.x);

  // Más oscuro a la izquierda, detrás del texto, y fundido con el asfalto abajo.
  float keep = mix(0.3, 1.0, smoothstep(0.1, 0.7, uv.x)) * smoothstep(0.0, 0.28, uv.y);
  col = mix(ASPHALT * 0.7, col, keep);
  vec2 v = uv - 0.5;
  col *= 1.0 - 0.45 * dot(v, v);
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
 * Fondo del hero en WebGL: una curva de noche vista desde un dron con las estelas de los coches.
 * Las estelas arrancan desde parado, el scroll acelera de forma suave, se pausa fuera de vista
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

    // La distancia se reinicia de tarde en tarde para no perder precisión en float (un salto cada hora larga).
    const WRAP = 100000;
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
    // Libera lo que se creó en la GPU. No se pierde el contexto a propósito: en StrictMode el efecto se
    // vuelve a montar sobre el mismo lienzo y getContext devolvería un contexto perdido.
    const release = () => {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      dist = 37;
      time = 4;
      draw();
      return () => {
        ro.disconnect();
        release();
      };
    }

    let raf = 0;
    let last = performance.now();
    let visible = true;
    const launchAt = performance.now() + 900;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      // Hasta que se apaga el semáforo los coches están parados; luego sale y el scroll suma velocidad.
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
      release();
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
