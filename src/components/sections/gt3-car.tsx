"use client";

import { useId, useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { GT3_BASELINE, type Gt3Setting, type Gt3Setup } from "@/lib/gt3-setup";

/*
 * Porsche 911 GT3 R (992) como plano técnico: vista lateral (mirando a la derecha) y frontal,
 * a escala de 1 mm = 0,19 px (largo 4619 mm, batalla 2507 mm, ancho 2050 mm).
 * Las ruedas se quedan en el suelo; la carrocería sube, baja y cabecea con las alturas,
 * el ala gira con su ángulo, los discos se encienden con el reparto de frenada y las piezas
 * internas (barras, diferencial, control de tracción) se ven en rayos X.
 */

const GROUND = 330;
const REAR = { x: 270, y: GROUND - 67, r: 67 };
const FRONT = { x: 745, y: GROUND - 65, r: 65 };
const WHEELBASE = FRONT.x - REAR.x;
/** Exagera los milímetros y los grados para que el cambio se vea. */
const PX_PER_MM = 3;
const DEG_PER_STEP = 3;
const WING_PIVOT = { x: 92, y: 86 };

const BODY =
  "M952 323 L944 318 C947 300 946 272 936 252 C926 230 909 208 884 195 C860 183 822 175 790 172" +
  " C758 169 700 167 636 164 C602 150 562 118 530 104 C502 94 462 91 430 93 C370 97 300 116 240 139" +
  " C182 159 124 170 84 175 C66 177 57 185 56 200 L54 288 C54 304 60 314 72 318 L223 318" +
  " A72 72 0 1 1 317 318 L699 318 A70 70 0 1 1 791 318 L900 321 Z";

const GLASS =
  "M618 170 C594 156 560 126 532 112 C508 102 476 100 448 101 C404 103 356 115 322 133" +
  " C308 141 306 152 320 155 L612 173 Z";

const WING = "M162 90 C154 81 124 78 76 80 L28 83 L26 88 L74 94 C124 97 154 96 162 90 Z";

const FRONT_BODY =
  "M30 236 C28 210 38 190 64 184 L118 178 C134 172 150 172 160 178 L300 178 C310 172 326 172 342 178" +
  " L396 184 C422 190 432 210 430 236 L426 300 C426 312 420 318 408 318 L52 318 C40 318 34 312 34 300 Z";

/** Dónde se ve cada ajuste: en qué vista y en qué punto. */
const ANCHORS: Record<Gt3Setting, { view: "side" | "front"; x: number; y: number; r: number }> = {
  wing: { view: "side", x: 94, y: 86, r: 34 },
  frontRide: { view: "front", x: 230, y: 322, r: 26 },
  rearRide: { view: "side", x: 110, y: 322, r: 30 },
  frontArb: { view: "front", x: 230, y: 284, r: 30 },
  rearArb: { view: "side", x: 196, y: 262, r: 26 },
  brakeBias: { view: "side", x: FRONT.x, y: FRONT.y, r: 52 },
  diff: { view: "side", x: 196, y: 214, r: 24 },
  tc: { view: "side", x: 560, y: 146, r: 22 },
};

type Props = {
  setup: Gt3Setup;
  /** El ajuste que se está enseñando. */
  active: Gt3Setting | null;
  label: string;
};

export function Gt3Car({ setup, active, label }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const id = useId().replace(/:/g, "");
  const base = GT3_BASELINE;

  // Altura: un milímetro menos baja la carrocería; el cabeceo sale de la diferencia entre ejes.
  const dyRear = -(setup.rearRide - base.rearRide) * PX_PER_MM;
  const dyFront = -(setup.frontRide - base.frontRide) * PX_PER_MM;
  const pitch = (Math.atan2(dyFront - dyRear, WHEELBASE) * 180) / Math.PI;
  const bodyMove = `translateY(${dyRear}px) rotate(${pitch}deg)`;
  const dyAt = (x: number) => dyRear + ((x - REAR.x) / WHEELBASE) * (dyFront - dyRear);
  const wingTurn = `rotate(${(setup.wing - base.wing) * DEG_PER_STEP}deg)`;

  // Reparto de frenada: el eje que frena más brilla más.
  const frontGlow = Math.min(1, Math.max(0.15, 0.55 + (setup.brakeBias - base.brakeBias) * 0.22));
  const rearGlow = Math.min(1, Math.max(0.15, 1.1 - frontGlow));

  const lit = (s: Gt3Setting) => active === s;
  const xray = (s: Gt3Setting) => (lit(s) ? "var(--color-sector)" : "var(--color-fog)");
  const anchor = active ? ANCHORS[active] : null;
  const ghostBody = active === "frontRide" || active === "rearRide";
  const motion = "motion-safe:transition-[transform,opacity] motion-safe:duration-700 motion-safe:ease-out";
  const num = (v: number) => v.toLocaleString("es-ES");

  // Al entrar en pantalla el coche llega rodando desde la izquierda y asienta la suspensión.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 85%", once: true } });
        tl.from("[data-roll]", { x: -620, duration: 1.5, ease: "power3.out" })
          .from("[data-spin]", { rotation: -900, transformOrigin: "50% 50%", duration: 1.5, ease: "power3.out" }, 0)
          .from("[data-front-view]", { opacity: 0, y: 14, duration: 0.7, ease: "power2.out" }, 0.5)
          .fromTo("[data-settle]", { y: -7 }, { y: 0, duration: 0.9, ease: "elastic.out(1.1, 0.35)" }, 1.25)
          .from("[data-dim]", { opacity: 0, duration: 0.6, stagger: 0.08 }, 1.3);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} role="img" aria-label={label} className="grid gap-4 sm:grid-cols-[1000fr_460fr] sm:gap-2">
      {/* Vista lateral */}
      <svg viewBox="0 0 1000 392" aria-hidden className="block w-full overflow-visible">
        <defs>
          <linearGradient id={`${id}-paint`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4a4f5c" />
            <stop offset="0.28" stopColor="#2b2e36" />
            <stop offset="0.62" stopColor="#1b1d22" />
            <stop offset="1" stopColor="#0e0f12" />
          </linearGradient>
          <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.45" stopColor="#fff" stopOpacity="0.35" />
            <stop offset="0.75" stopColor="#fff" stopOpacity="0.1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4b5366" />
            <stop offset="0.4" stopColor="#151820" />
            <stop offset="1" stopColor="#0a0b0e" />
          </linearGradient>
          <linearGradient id={`${id}-stripe`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--color-sector-ink)" />
            <stop offset="0.6" stopColor="var(--color-sector)" />
            <stop offset="1" stopColor="#d7b3ff" />
          </linearGradient>
          <linearGradient id={`${id}-tyre`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#26272c" />
            <stop offset="1" stopColor="#050506" />
          </linearGradient>
          <radialGradient id={`${id}-glow`}>
            <stop offset="0.25" stopColor="#ffd28a" />
            <stop offset="0.6" stopColor="var(--color-brake)" />
            <stop offset="1" stopColor="var(--color-brake)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-shadow`}>
            <stop offset="0" stopColor="#000" stopOpacity="0.8" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`${id}-body`}>
            <path d={BODY} />
          </clipPath>
        </defs>

        {/* Suelo y cotas fijas */}
        <line x1="0" x2="1000" y1={GROUND} y2={GROUND} stroke="var(--color-line)" strokeWidth="1.5" />
        <g data-dim fontSize="13" fill="var(--color-fog)" className="nums" textAnchor="middle">
          <Dim x1={REAR.x} x2={FRONT.x} y={358} />
          <text x={(REAR.x + FRONT.x) / 2} y={352} dy="-4">
            2507 mm
          </text>
          <Dim x1={54} x2={952} y={382} />
          <text x={503} y={376} dy="-4">
            4619 mm
          </text>
        </g>

        <g data-roll>
          <ellipse cx="500" cy={GROUND + 1} rx="470" ry="14" fill={`url(#${id}-shadow)`} />

          <g data-settle>
            <g className={motion} style={{ transform: bodyMove, transformOrigin: `${REAR.x}px ${REAR.y}px` }}>
              {/* Ala trasera: placas laterales, cuellos de cisne y el perfil que gira */}
              <path d="M22 70 C22 64 26 62 32 62 L62 64 L62 106 L30 104 C25 104 22 101 22 96 Z" fill="#1c1e24" stroke="#4a4e59" strokeWidth="1" />
              <path d="M150 162 C152 128 146 104 124 92 L112 88" fill="none" stroke="#2b2e36" strokeWidth="7" strokeLinecap="round" />
              <path d="M112 172 C114 136 104 106 86 94" fill="none" stroke="#22242a" strokeWidth="6" strokeLinecap="round" />
              {lit("wing") && <path d={WING} fill="none" stroke="var(--color-fog)" strokeDasharray="3 3" strokeWidth="1.2" />}
              <g className={motion} style={{ transform: wingTurn, transformOrigin: `${WING_PIVOT.x}px ${WING_PIVOT.y}px` }}>
                <path d={WING} fill={lit("wing") ? "var(--color-sector)" : "#5b5f6b"} stroke="#9aa0ab" strokeWidth="1" />
                <path d="M28 83 L26 76 L29 76 L31 83 Z" fill="#9aa0ab" />
              </g>
              <text x="40" y="52" fontSize="13" className="nums" fill={lit("wing") ? "var(--color-sector)" : "var(--color-fog)"}>
                {num(setup.wing)}°
              </text>

              {/* Carrocería */}
              <path d={BODY} fill={`url(#${id}-paint)`} stroke="#555a66" strokeWidth="1.2" />

              <g clipPath={`url(#${id}-body)`}>
                {/* Decoración: barrido morado de la aleta delantera a la trasera */}
                <path
                  d="M980 214 C860 210 760 238 640 252 C520 266 400 250 300 228 C220 210 140 214 30 236 L30 300 C140 270 230 268 320 286 C430 308 540 310 660 292 C780 274 880 262 980 262 Z"
                  fill={`url(#${id}-stripe)`}
                  opacity="0.92"
                />
                <path d="M980 270 C880 272 780 286 660 300 L660 306 C780 294 880 282 980 280 Z" fill="var(--color-chalk)" opacity="0.8" />
                {/* Brillo de la pintura en la línea de hombros */}
                <path d="M900 196 C820 178 700 172 620 170 M560 120 C500 100 440 98 400 100 M330 118 C260 136 180 160 90 176" fill="none" stroke={`url(#${id}-sheen)`} strokeWidth="5" strokeLinecap="round" />
                {/* Faldón, difusor y splitter */}
                <rect x="300" y="300" width="420" height="20" fill="#0b0c0e" />
                <path d="M54 284 L160 296 L160 322 L54 322 Z" fill="#0b0c0e" />
                {[66, 84, 102, 120, 138].map((x) => (
                  <line key={x} x1={x} x2={x + 6} y1="292" y2="322" stroke="#2b2e36" strokeWidth="2.5" />
                ))}
                <path d="M948 300 L900 304 L896 322 L952 322 Z" fill="#0b0c0e" />
                {/* Rejillas sobre el motor */}
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <line key={i} x1={118 + i * 16} y1={170 - i * 3.6} x2={128 + i * 16} y2={167 - i * 3.6} stroke="#0b0c0e" strokeWidth="2.5" />
                ))}
              </g>

              {/* Paso de rueda: la ceja oscura de las aletas */}
              <path d="M223 318 A72 72 0 1 1 317 318" fill="none" stroke="#0b0c0e" strokeWidth="5" />
              <path d="M699 318 A70 70 0 1 1 791 318" fill="none" stroke="#0b0c0e" strokeWidth="5" />

              {/* Cristales y pilar B */}
              <path d={GLASS} fill={`url(#${id}-glass)`} stroke="#0b0c0e" strokeWidth="1.5" />
              <path d="M452 102 C440 120 430 140 426 162" stroke="#1b1d22" strokeWidth="9" />
              <path d="M424 112 C392 116 360 124 336 136" stroke="#9fb4d8" strokeOpacity="0.25" strokeWidth="2" fill="none" />
              <path d="M600 160 C580 146 556 126 536 116" stroke="#9fb4d8" strokeOpacity="0.3" strokeWidth="2" fill="none" />

              {/* Puerta, retrovisor, toma trasera y salida de aire tras la rueda delantera */}
              <path d="M614 174 C618 214 618 262 612 300 M426 162 C414 200 410 250 414 300" fill="none" stroke="#0b0c0e" strokeWidth="1.6" />
              <path d="M598 160 L622 150 C630 148 634 154 630 160 L610 168 Z" fill="#2b2e36" stroke="#555a66" />
              <path d="M398 190 L352 182 C338 182 330 192 334 204 L344 236 L396 232 Z" fill="#0b0c0e" />
              {[0, 1, 2, 3].map((i) => (
                <line key={i} x1={346 + i * 12} y1={190} x2={352 + i * 12} y2={232} stroke="#2b2e36" strokeWidth="2" />
              ))}
              {[0, 1, 2, 3, 4].map((i) => (
                <path key={i} d={`M${646 + i * 9} 214 L${640 + i * 9} 270`} stroke="#0b0c0e" strokeWidth="4" strokeLinecap="round" />
              ))}

              {/* Faro de la aleta, piloto trasero, aletines y labio del splitter */}
              <ellipse cx="892" cy="204" rx="24" ry="11" transform="rotate(-26 892 204)" fill="#0b0c0e" />
              <ellipse cx="893" cy="204" rx="19" ry="8" transform="rotate(-26 893 204)" fill="#dfe8f5" />
              <g fill="var(--color-asphalt)" opacity="0.8">
                {[-1, 1].map((s) => (
                  <circle key={s} cx={893 + s * 7} cy={204 - s * 3.5} r="2.2" />
                ))}
              </g>
              <rect x="55" y="188" width="10" height="7" rx="1.5" fill="var(--color-brake)" />
              <rect x="50" y="186" width="16" height="11" rx="3" fill="var(--color-brake)" opacity="0.25" />
              <path d="M944 268 L972 264 L968 272 L944 276 Z M942 290 L970 288 L966 296 L942 298 Z" fill="#2b2e36" stroke="#555a66" strokeWidth="0.8" />
              <rect x="870" y="320" width="84" height="4" rx="1" fill="#2b2e36" />

              {/* Dorsal y nombre en el faldón */}
              <circle cx="520" cy="226" r="24" fill="var(--color-chalk)" />
              <text x="520" y="235" textAnchor="middle" fontSize="25" fontWeight="800" fontStyle="italic" fill="var(--color-asphalt)">
                10
              </text>
              <text x="470" y="314" fontSize="10" fontWeight="700" letterSpacing="3" fill="var(--color-fog)">
                TENTHWISE
              </text>

              {/* Rayos X: barra trasera, diferencial y control de tracción en el volante */}
              <Arb x={ANCHORS.rearArb.x} y={ANCHORS.rearArb.y} clicks={setup.rearArb} color={xray("rearArb")} on={lit("rearArb")} />
              <g opacity={lit("diff") ? 1 : 0.4}>
                <circle cx={ANCHORS.diff.x} cy={ANCHORS.diff.y} r="13" fill="none" stroke={xray("diff")} strokeWidth="5" strokeDasharray="3.5 2.4" />
                <circle cx={ANCHORS.diff.x} cy={ANCHORS.diff.y} r={2 + setup.diff * 0.65} fill={xray("diff")} className={motion} />
              </g>
              <g opacity={lit("tc") ? 1 : 0.4}>
                <circle cx={ANCHORS.tc.x} cy={ANCHORS.tc.y} r="11" fill="none" stroke={xray("tc")} strokeWidth="2.5" />
                <path
                  d={`M${ANCHORS.tc.x} ${ANCHORS.tc.y} L${ANCHORS.tc.x + 8 * Math.cos(Math.PI * (1.1 - setup.tc / 12))} ${ANCHORS.tc.y - 8 * Math.sin(Math.PI * (1.1 - setup.tc / 12))}`}
                  stroke={xray("tc")}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            </g>
          </g>

          {/* Contorno de la carrocería antes del cambio de altura */}
          {ghostBody && <path d={BODY} fill="none" stroke="var(--color-fog)" strokeDasharray="5 4" strokeWidth="1.2" opacity="0.6" />}

          <Wheel {...REAR} glow={rearGlow} id={id} lit={lit("brakeBias")} />
          <Wheel {...FRONT} glow={frontGlow} id={id} lit={lit("brakeBias")} />

          {/* Alturas al suelo: debajo del difusor y del splitter */}
          <RideHeight x={110} top={322 + dyAt(110)} value={`${num(setup.rearRide)} mm`} on={lit("rearRide")} anchor="end" />
          <RideHeight x={922} top={323 + dyAt(922)} value={`${num(setup.frontRide)} mm`} on={lit("frontRide")} anchor="start" />
          <text x={FRONT.x} y={FRONT.y - FRONT.r - 18} fontSize="13" textAnchor="middle" className="nums" fill={lit("brakeBias") ? "var(--color-sector)" : "var(--color-fog)"}>
            {num(setup.brakeBias)} %
          </text>
        </g>

        {anchor?.view === "side" && <Reticle key={active} {...anchor} />}
      </svg>

      {/* Vista frontal */}
      <svg data-front-view viewBox="0 0 460 392" aria-hidden className="block w-full overflow-visible max-sm:mx-auto max-sm:max-w-80">
        <line x1="0" x2="460" y1={GROUND} y2={GROUND} stroke="var(--color-line)" strokeWidth="1.5" />
        <g data-dim fontSize="13" fill="var(--color-fog)" className="nums" textAnchor="middle">
          <Dim x1={30} x2={430} y={382} />
          <text x={230} y={376} dy="-4">
            2050 mm
          </text>
        </g>
        <ellipse cx="230" cy={GROUND + 1} rx="220" ry="10" fill={`url(#${id}-shadow)`} />

        <g className={motion} style={{ transform: `translateY(${dyFront}px)` }}>
          {/* Ala por detrás del techo */}
          <rect x="54" y="62" width="6" height="54" rx="1" fill="#2b2e36" />
          <rect x="400" y="62" width="6" height="54" rx="1" fill="#2b2e36" />
          <rect
            x="58"
            y={80}
            width="344"
            height={8 + (setup.wing - base.wing) * 0.8}
            rx="2"
            fill={lit("wing") ? "var(--color-sector)" : "#5b5f6b"}
            className={motion}
          />
          {/* Habitáculo, parabrisas y retrovisores */}
          <path d="M134 182 L160 104 C186 92 274 92 300 104 L326 182 Z" fill={`url(#${id}-paint)`} stroke="#555a66" />
          <path d="M150 170 L172 110 C196 101 264 101 288 110 L310 170 Z" fill={`url(#${id}-glass)`} />
          <path d="M176 116 L196 112 L170 160 L160 162 Z" fill="#9fb4d8" opacity="0.15" />
          <path d="M136 160 L104 150 C98 150 96 158 100 162 L132 170 Z M324 160 L356 150 C362 150 364 158 360 162 L328 170 Z" fill="#2b2e36" stroke="#555a66" />
          {/* Frontal: aletas con los faros, capó, tomas y splitter */}
          <path d={FRONT_BODY} fill={`url(#${id}-paint)`} stroke="#555a66" strokeWidth="1.2" />
          <path d="M150 184 L310 184 L320 206 L140 206 Z" fill="#000" opacity="0.18" />
          <path d="M36 262 C120 252 340 252 424 262 L424 280 C340 270 120 270 36 280 Z" fill="var(--color-sector)" opacity="0.85" />
          {[96, 364].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="208" rx="30" ry="20" fill="#0b0c0e" />
              <ellipse cx={x} cy="208" rx="24" ry="15" fill="#dfe8f5" />
              {[-1, 1].map((s) =>
                [-1, 1].map((t) => <circle key={`${s}${t}`} cx={x + s * 7} cy={208 + t * 5} r="2.4" fill="var(--color-asphalt)" opacity="0.8" />),
              )}
            </g>
          ))}
          <path d="M156 232 L304 232 L296 296 L164 296 Z" fill="#0b0c0e" />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1="164" x2="296" y1={246 + i * 13} y2={246 + i * 13} stroke="#2b2e36" strokeWidth="1.5" />
          ))}
          <path d="M60 286 L126 284 L132 304 L56 306 Z M400 286 L334 284 L328 304 L404 306 Z" fill="#0b0c0e" />
          <rect x="30" y="314" width="400" height="8" rx="1.5" fill="#0b0c0e" />
          <rect x="30" y="314" width="400" height="2" fill="#555a66" />

          {/* Rayos X: barra delantera con sus bieletas a las manguetas */}
          <g opacity={lit("frontArb") ? 1 : 0.4}>
            <path
              d="M86 270 L104 286 L356 286 L374 270"
              fill="none"
              stroke={xray("frontArb")}
              strokeWidth={1.5 + setup.frontArb * 0.9}
              strokeLinejoin="round"
              strokeLinecap="round"
              className="motion-safe:transition-[stroke-width] motion-safe:duration-700"
            />
            <circle cx="86" cy="270" r="4" fill={xray("frontArb")} />
            <circle cx="374" cy="270" r="4" fill={xray("frontArb")} />
          </g>
        </g>

        {/* Neumáticos: se quedan en el suelo y asoman bajo las aletas */}
        {[30, 372].map((x) => (
          <g key={x}>
            <rect x={x} y="262" width="58" height="68" rx="10" fill={`url(#${id}-tyre)`} />
            {[0, 1, 2].map((i) => (
              <line key={i} x1={x + 14 + i * 15} x2={x + 14 + i * 15} y1="268" y2="324" stroke="#2c2e34" strokeWidth="1.2" />
            ))}
          </g>
        ))}
        <RideHeight x={230} top={322 + dyFront} value={`${num(setup.frontRide)} mm`} on={lit("frontRide")} anchor="start" />
        {anchor?.view === "front" && <Reticle key={active} {...anchor} />}
      </svg>
    </div>
  );
}

function Wheel({ x, y, r, glow, id, lit }: { x: number; y: number; r: number; glow: number; id: string; lit: boolean }) {
  const spokes = Array.from({ length: 5 }, (_, i) => (i * 2 * Math.PI) / 5 - Math.PI / 2);
  const rim = r * 0.7;
  return (
    <g>
      {/* Neumático slick con su flanco */}
      <circle cx={x} cy={y} r={r} fill={`url(#${id}-tyre)`} />
      <circle cx={x} cy={y} r={r - 4} fill="none" stroke="#2c2e34" strokeWidth="1.5" />
      <circle cx={x} cy={y} r={rim + 3} fill="#0a0a0c" />
      {/* Disco ventilado y su brillo de frenada */}
      <circle cx={x} cy={y} r={rim * 0.88} fill="#4a4d55" />
      <circle cx={x} cy={y} r={rim * 0.88} fill="none" stroke="#2b2e36" strokeWidth="1" strokeDasharray="2 3" />
      <circle cx={x} cy={y} r={rim * 0.95} fill={`url(#${id}-glow)`} opacity={glow} className="motion-safe:transition-opacity motion-safe:duration-700" />
      {/* Pinza de seis pistones */}
      <path
        d={`M${x + rim * 0.36} ${y - rim * 0.78} A${rim * 0.86} ${rim * 0.86} 0 0 1 ${x + rim * 0.84} ${y - rim * 0.24}`}
        fill="none"
        stroke={lit ? "var(--color-sector)" : "#c9ccd3"}
        strokeWidth={rim * 0.22}
        strokeLinecap="round"
      />
      {/* Llanta de cinco radios dobles con tuerca central: la que gira al llegar */}
      <g data-spin>
        <circle cx={x} cy={y} r={rim} fill="none" stroke="#3a3d45" strokeWidth="4" />
        {spokes.map((a) =>
          [-0.13, 0.13].map((d) => (
            <line
              key={`${a}${d}`}
              x1={x + Math.cos(a) * r * 0.16}
              y1={y + Math.sin(a) * r * 0.16}
              x2={x + Math.cos(a + d) * rim * 0.97}
              y2={y + Math.sin(a + d) * rim * 0.97}
              stroke="#3a3d45"
              strokeWidth="4"
              strokeLinecap="round"
            />
          )),
        )}
        <circle cx={x} cy={y} r={r * 0.18} fill="#1b1d22" stroke="#6b707c" strokeWidth="2" />
        <circle cx={x} cy={y} r={r * 0.08} fill="var(--color-sector)" />
        <circle cx={x} cy={y} r={rim} fill="none" stroke="#6b707c" strokeWidth="1" />
      </g>
    </g>
  );
}

/** Barra estabilizadora vista a través de la carrocería: más gruesa cuanto más dura. */
function Arb({ x, y, clicks, color, on }: { x: number; y: number; clicks: number; color: string; on: boolean }) {
  return (
    <g opacity={on ? 1 : 0.4}>
      <path
        d={`M${x - 24} ${y + 12} L${x - 18} ${y} L${x + 18} ${y} L${x + 24} ${y + 12}`}
        fill="none"
        stroke={color}
        strokeWidth={1.5 + clicks * 0.9}
        strokeLinejoin="round"
        strokeLinecap="round"
        className="motion-safe:transition-[stroke-width] motion-safe:duration-700"
      />
    </g>
  );
}

/** Cota horizontal con sus topes. */
function Dim({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  return (
    <g stroke="var(--color-fog)" strokeOpacity="0.55" strokeWidth="1">
      <line x1={x1} x2={x2} y1={y} y2={y} />
      <line x1={x1} x2={x1} y1={y - 6} y2={y + 6} />
      <line x1={x2} x2={x2} y1={y - 6} y2={y + 6} />
    </g>
  );
}

/** Altura al suelo: flecha del suelo a la carrocería con su valor. */
function RideHeight({ x, top, value, on, anchor }: { x: number; top: number; value: string; on: boolean; anchor: "start" | "end" }) {
  const color = on ? "var(--color-sector)" : "var(--color-fog)";
  return (
    <g className="motion-safe:transition-transform motion-safe:duration-700">
      <line x1={x} x2={x} y1={top + 1} y2={GROUND - 1} stroke={color} strokeWidth="1.5" />
      <line x1={x - 5} x2={x + 5} y1={GROUND} y2={GROUND} stroke={color} strokeWidth="1.5" />
      <text x={x + (anchor === "start" ? 8 : -8)} y={GROUND + 17} fontSize="13" textAnchor={anchor} className="nums" fill={color}>
        {value}
      </text>
    </g>
  );
}

/** Retícula que marca dónde mirar: cuatro esquinas que se cierran sobre la pieza. */
function Reticle({ x, y, r }: { x: number; y: number; r: number }) {
  const c = r * 0.45;
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ] as const;
  return (
    <g pointerEvents="none" className="motion-safe:animate-[reticle_0.5s_ease-out]" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
      {corners.map(([sx, sy]) => (
        <path
          key={`${sx}${sy}`}
          d={`M${x + sx * r} ${y + sy * (r - c)} L${x + sx * r} ${y + sy * r} L${x + sx * (r - c)} ${y + sy * r}`}
          fill="none"
          stroke="var(--color-sector)"
          strokeWidth="2.5"
          strokeLinecap="square"
        />
      ))}
      <circle cx={x} cy={y} r="2.5" fill="var(--color-sector)" />
    </g>
  );
}
