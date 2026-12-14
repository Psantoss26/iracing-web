"use client";

import { useEffect, useRef } from "react";
import { getScrollVelocity } from "@/lib/scroll-velocity";

const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

// Estelas de luz en carriles: morado (sector), verde (mejor marca) y tiza.
const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uSpeed;

float hash(float n) { return fract(sin(n) * 43758.5453123); }

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = vec2(uv.x * uRes.x / uRes.y, uv.y);
  p.x += p.y * 0.42;
  vec3 col = vec3(0.0);

  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float lanes = 22.0 + fi * 16.0;
    float y = p.y * lanes;
    float lane = floor(y);
    float fy = fract(y) - 0.5;
    float h = hash(lane * 13.71 + fi * 91.37);
    if (h < 0.5) continue;

    float speed = (0.18 + h * 0.5) * (1.0 + fi * 0.6) * uSpeed;
    float x = p.x * (1.2 + fi * 0.8) - uTime * speed - h * 31.0;
    float seg = fract(x * 0.3);
    float len = 0.18 + h * 0.3;
    float head = smoothstep(0.0, len, seg) * step(seg, len);
    float line = exp(-fy * fy * (520.0 + fi * 260.0));

    vec3 tint = h > 0.85 ? vec3(0.204, 0.835, 0.541)
              : h > 0.62 ? vec3(0.698, 0.427, 1.0)
              : vec3(0.95, 0.95, 0.96);
    col += tint * head * head * line * (0.55 / (1.0 + fi));
  }

  // Menos estelas detrás del texto (izquierda) y fundido abajo.
  float fade = mix(0.28, 1.0, smoothstep(0.05, 0.85, uv.x)) * smoothstep(0.0, 0.35, uv.y);
  col *= fade;
  float a = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
  gl_FragColor = vec4(col, a);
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

/** Fondo del hero en WebGL. Acelera con el scroll, se pausa fuera de vista y con reduced-motion pinta un solo fotograma. */
export function HeroShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = (canvas.getContext("webgl2", { premultipliedAlpha: true }) ??
      canvas.getContext("webgl", { premultipliedAlpha: true })) as WebGLRenderingContext | null;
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
    const uTime = gl.getUniformLocation(program, "uTime");
    const uSpeed = gl.getUniformLocation(program, "uSpeed");

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    };

    let time = 14;
    let speed = 1;
    const draw = () => {
      gl.uniform1f(uTime, time);
      gl.uniform1f(uSpeed, speed);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resize();

    if (reduced) {
      draw();
      const onResize = () => {
        resize();
        draw();
      };
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }

    let raf = 0;
    let last = performance.now();
    let visible = true;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const target = 1 + Math.min(Math.abs(getScrollVelocity()) * 0.12, 5);
      speed += (target - speed) * 0.06;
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
    window.addEventListener("resize", resize);
    start();

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
