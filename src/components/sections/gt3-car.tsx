import { useId } from "react";
import { GT3_BASELINE, type Gt3Setting, type Gt3Setup } from "@/lib/gt3-setup";

/*
 * Porsche 911 GT3 R (992) de perfil, mirando a la derecha, a unos 150 px por metro.
 * Las ruedas se quedan en el suelo; la carrocería sube, baja y cabecea con las alturas,
 * el ala gira con su ángulo y los discos se encienden según el reparto de frenada.
 */

const GROUND = 272;
const REAR = { x: 199, y: GROUND - 56, r: 56 };
const FRONT = { x: 575, y: GROUND - 52, r: 52 };
const WHEELBASE = FRONT.x - REAR.x;
/** Exagera los milímetros y los grados para que el cambio se vea. */
const PX_PER_MM = 3;
const DEG_PER_STEP = 3;
const WING_PIVOT = { x: 82, y: 70 };

const BODY =
  "M738 258 L746 246 C750 234 749 220 741 210 C729 195 708 185 682 178 C652 171 600 165 548 164 L500 162" +
  " C470 130 440 100 418 93 C390 86 350 85 325 88 C280 94 220 118 160 146 C130 158 100 164 78 168" +
  " C60 171 50 178 48 190 L46 236 C46 248 52 256 62 258 L151 258 A64 64 0 0 1 247 258 L529 258" +
  " A60 60 0 0 1 621 258 Z";

const WING = "M118 68 C112 63 90 64 46 70 L44 66 L42 66 L42 74 C70 77 100 78 112 76 C118 75 121 71 118 68 Z";

/** Dónde se ve cada ajuste en el coche. */
const ANCHORS: Record<Gt3Setting, { x: number; y: number }> = {
  wing: { x: 80, y: 70 },
  frontRide: { x: 700, y: 262 },
  rearRide: { x: 84, y: 258 },
  frontArb: { x: 668, y: 220 },
  rearArb: { x: 112, y: 214 },
  brakeBias: { x: FRONT.x, y: FRONT.y },
  diff: { x: 282, y: 218 },
  tc: { x: 452, y: 134 },
};

type Props = {
  setup: Gt3Setup;
  /** El ajuste que se está enseñando. */
  active: Gt3Setting | null;
  label: string;
};

export function Gt3Car({ setup, active, label }: Props) {
  const id = useId().replace(/:/g, "");
  const base = GT3_BASELINE;

  // Altura: un milímetro menos baja la carrocería; el cabeceo sale de la diferencia entre ejes.
  const dyRear = -(setup.rearRide - base.rearRide) * PX_PER_MM;
  const dyFront = -(setup.frontRide - base.frontRide) * PX_PER_MM;
  const pitch = (Math.atan2(dyFront - dyRear, WHEELBASE) * 180) / Math.PI;
  const bodyMove = `translateY(${dyRear}px) rotate(${pitch}deg)`;
  const wingTurn = `rotate(${(setup.wing - base.wing) * DEG_PER_STEP}deg)`;

  // Reparto de frenada: el eje que frena más brilla más.
  const frontGlow = Math.min(1, Math.max(0.1, 0.5 + (setup.brakeBias - base.brakeBias) * 0.25));
  const rearGlow = Math.min(1, Math.max(0.1, 1 - frontGlow));

  const lit = (s: Gt3Setting) => active === s;
  const xray = (s: Gt3Setting) => (lit(s) ? "var(--color-chalk)" : "var(--color-fog)");
  const anchor = active ? ANCHORS[active] : null;
  const ring = active === "brakeBias" ? FRONT.r * 0.75 : 22;
  const ghostBody = active === "frontRide" || active === "rearRide";
  const motion = "motion-safe:transition-[transform,opacity] motion-safe:duration-700 motion-safe:ease-out";

  return (
    <svg viewBox="0 0 800 300" role="img" aria-label={label} className="block w-full overflow-visible">
      <defs>
        <linearGradient id={`${id}-paint`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3e48" />
          <stop offset="0.45" stopColor="#24262d" />
          <stop offset="1" stopColor="#121317" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b4150" />
          <stop offset="0.5" stopColor="#0d0e12" />
          <stop offset="1" stopColor="#1a1c22" />
        </linearGradient>
        <linearGradient id={`${id}-stripe`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--color-sector-ink)" />
          <stop offset="1" stopColor="var(--color-sector)" />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0.35" stopColor="#ffb347" />
          <stop offset="0.7" stopColor="var(--color-brake)" />
          <stop offset="1" stopColor="var(--color-brake)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-shadow`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.7" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-body`}>
          <path d={BODY} />
        </clipPath>
      </defs>

      {/* Pista */}
      <ellipse cx="400" cy={GROUND + 2} rx="380" ry="16" fill={`url(#${id}-shadow)`} />
      <line x1="0" x2="800" y1={GROUND} y2={GROUND} stroke="var(--color-line)" strokeWidth="2" />
      <g stroke="var(--color-line)" strokeWidth="2" strokeLinecap="round" opacity="0.7">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1={20 + i * 140} x2={80 + i * 140} y1={GROUND + 18} y2={GROUND + 18} />
        ))}
      </g>

      {/* Carrocería: se mueve con las alturas */}
      <g className={motion} style={{ transform: bodyMove, transformOrigin: `${REAR.x}px ${REAR.y}px` }}>
        {/* Ala trasera sobre cuellos de cisne */}
        <path d="M104 167 C108 128 100 96 92 72" fill="none" stroke="#2c2f37" strokeWidth="6" strokeLinecap="round" />
        <path d="M70 168 C72 132 68 100 66 74" fill="none" stroke="#24262d" strokeWidth="5" strokeLinecap="round" />
        <path d="M34 56 Q34 50 40 50 L116 58 Q122 59 122 65 L120 88 Q119 94 113 95 L44 100 Q36 101 35 94 Z" fill="#2c2f37" fillOpacity="0.45" stroke="#5b5f6b" strokeOpacity="0.6" strokeWidth="1" />
        {lit("wing") && <path d={WING} fill="none" stroke="var(--color-fog)" strokeDasharray="3 3" strokeWidth="1.2" />}
        <g className={motion} style={{ transform: wingTurn, transformOrigin: `${WING_PIVOT.x}px ${WING_PIVOT.y}px` }}>
          <path d={WING} fill={lit("wing") ? "var(--color-sector)" : "#5b5f6b"} stroke="#8b909b" strokeWidth="1" />
        </g>

        <path d={BODY} fill={`url(#${id}-paint)`} stroke="#4a4e59" strokeWidth="1.2" />

        <g clipPath={`url(#${id}-body)`}>
          {/* Decoración: franja de la marca y la línea de hombros */}
          <path d="M760 200 C640 196 520 214 420 222 C330 230 220 214 30 206 L30 236 C220 246 330 252 420 246 C520 240 640 226 760 230 Z" fill={`url(#${id}-stripe)`} opacity="0.9" />
          <path d="M740 212 C680 186 600 170 520 168 L500 166 M160 150 C120 166 90 170 46 176" fill="none" stroke="#fff" strokeOpacity="0.14" strokeWidth="2" />
          {/* Faro sobre la aleta delantera */}
          <ellipse cx="704" cy="190" rx="20" ry="8" transform="rotate(-18 704 190)" fill="var(--color-chalk)" opacity="0.9" />
          <ellipse cx="708" cy="191" rx="9" ry="3.5" transform="rotate(-18 708 191)" fill="#cfe3ff" />
          {/* Taloneras y difusor */}
          <rect x="240" y="248" width="300" height="12" fill="#0d0e11" />
          <path d="M46 244 L130 250 L130 262 L46 262 Z" fill="#0d0e11" />
          {[60, 78, 96, 114].map((x) => (
            <line key={x} x1={x} x2={x + 4} y1="246" y2="262" stroke="#2c2f37" strokeWidth="2" />
          ))}
        </g>

        {/* Ventanas */}
        <path d="M500 162 C470 130 440 100 418 93 L414 100 C434 108 462 134 488 160 Z" fill={`url(#${id}-glass)`} opacity="0.9" />
        <path d="M484 156 L426 106 Q418 99 404 99 L335 98 Q300 100 268 122 L246 142 Q242 152 256 154 Z" fill={`url(#${id}-glass)`} />
        <path d="M356 98 L362 154" stroke="#24262d" strokeWidth="7" />

        {/* Puertas, retrovisor, toma lateral y rejilla tras la rueda delantera */}
        <path d="M498 166 L504 248 M362 156 C356 190 356 222 362 248" fill="none" stroke="#0d0e11" strokeWidth="1.5" />
        <path d="M486 150 L503 144 L508 154 L492 158 Z" fill="#2c2f37" stroke="#4a4e59" />
        <path d="M336 176 L298 170 L284 192 L326 196 Z" fill="#0d0e11" />
        {[0, 1, 2].map((i) => (
          <line key={i} x1={520 + i * 7} x2={514 + i * 7} y1="200" y2="240" stroke="#0d0e11" strokeWidth="3" strokeLinecap="round" />
        ))}

        {/* Faros, piloto trasero, alerones del paragolpes y splitter */}
        <path d="M47 184 L66 180 L66 186 L47 190 Z" fill="var(--color-brake)" />
        <path d="M728 236 L752 232 L746 240 Z M722 248 L750 246 L744 252 Z" fill="#2c2f37" />
        <rect x="660" y="258" width="92" height="5" rx="1" fill="#0d0e11" />

        {/* Dorsal */}
        <circle cx="430" cy="206" r="20" fill="var(--color-chalk)" />
        <text x="430" y="213" textAnchor="middle" fontSize="20" fontWeight="800" fontStyle="italic" fill="var(--color-asphalt)">
          10
        </text>

      </g>

      {/* Contorno de la carrocería antes del cambio de altura */}
      {ghostBody && <path d={BODY} fill="none" stroke="var(--color-fog)" strokeDasharray="5 4" strokeWidth="1.2" opacity="0.7" />}

      <Wheel {...REAR} glow={rearGlow} gradient={`${id}-glow`} lit={lit("brakeBias")} />
      <Wheel {...FRONT} glow={frontGlow} gradient={`${id}-glow`} lit={lit("brakeBias")} />

      <g className={motion} style={{ transform: bodyMove, transformOrigin: `${REAR.x}px ${REAR.y}px` }}>
        {/* Rayos X: barras estabilizadoras, diferencial y volante */}
        <Arb x={ANCHORS.frontArb.x} y={ANCHORS.frontArb.y} clicks={setup.frontArb} color={xray("frontArb")} on={lit("frontArb")} />
        <Arb x={ANCHORS.rearArb.x} y={ANCHORS.rearArb.y} clicks={setup.rearArb} color={xray("rearArb")} on={lit("rearArb")} />
        <g opacity={lit("diff") ? 1 : 0.45}>
          <circle cx={ANCHORS.diff.x} cy={ANCHORS.diff.y} r="11" fill="none" stroke={xray("diff")} strokeWidth="5" strokeDasharray="3.5 2.4" />
          <circle cx={ANCHORS.diff.x} cy={ANCHORS.diff.y} r={2 + setup.diff * 0.55} fill={xray("diff")} className={motion} />
        </g>
        <g opacity={lit("tc") ? 1 : 0.45}>
          <circle cx={ANCHORS.tc.x} cy={ANCHORS.tc.y} r="9" fill="none" stroke={xray("tc")} strokeWidth="2.5" />
          <path
            d={`M${ANCHORS.tc.x} ${ANCHORS.tc.y} L${ANCHORS.tc.x + 7 * Math.cos(Math.PI * (1.1 - setup.tc / 12))} ${ANCHORS.tc.y - 7 * Math.sin(Math.PI * (1.1 - setup.tc / 12))}`}
            stroke={xray("tc")}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* Dónde mirar */}
      {anchor && (
        <g key={active} pointerEvents="none">
          <circle cx={anchor.x} cy={anchor.y} r={ring} fill="none" stroke="var(--color-asphalt)" strokeWidth="6" opacity="0.6" />
          <circle cx={anchor.x} cy={anchor.y} r={ring} fill="none" stroke="var(--color-sector)" strokeWidth="3" />
          <circle
            cx={anchor.x}
            cy={anchor.y}
            r={ring}
            fill="none"
            stroke="var(--color-sector)"
            strokeWidth="2"
            className="motion-safe:animate-ping"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
        </g>
      )}
    </svg>
  );
}

function Wheel({ x, y, r, glow, gradient, lit }: { x: number; y: number; r: number; glow: number; gradient: string; lit: boolean }) {
  const spokes = Array.from({ length: 10 }, (_, i) => (i * Math.PI) / 5);
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#09090b" />
      <circle cx={x} cy={y} r={r - 3} fill="none" stroke="#25262b" strokeWidth="2" />
      {/* Disco y pinza */}
      <circle cx={x} cy={y} r={r * 0.6} fill="#5b5e66" />
      <circle
        cx={x}
        cy={y}
        r={r * 0.62}
        fill={`url(#${gradient})`}
        opacity={glow}
        className="motion-safe:transition-opacity motion-safe:duration-700"
      />
      <path
        d={`M${x + r * 0.2} ${y - r * 0.52} A${r * 0.56} ${r * 0.56} 0 0 1 ${x + r * 0.52} ${y - r * 0.2}`}
        fill="none"
        stroke={lit ? "var(--color-sector)" : "#c9ccd3"}
        strokeWidth={r * 0.16}
        strokeLinecap="round"
      />
      {/* Llanta de diez radios con tuerca central */}
      <circle cx={x} cy={y} r={r * 0.68} fill="none" stroke="#8b909b" strokeWidth="3" />
      {spokes.map((a) => (
        <line
          key={a}
          x1={x + Math.cos(a) * r * 0.16}
          y1={y + Math.sin(a) * r * 0.16}
          x2={x + Math.cos(a) * r * 0.66}
          y2={y + Math.sin(a) * r * 0.66}
          stroke="#8b909b"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      ))}
      <circle cx={x} cy={y} r={r * 0.17} fill="#2c2f37" stroke="#8b909b" strokeWidth="2" />
      <circle cx={x} cy={y} r={r * 0.07} fill="var(--color-sector)" />
    </g>
  );
}

/** Barra estabilizadora vista a través de la carrocería: más gruesa cuanto más dura. */
function Arb({ x, y, clicks, color, on }: { x: number; y: number; clicks: number; color: string; on: boolean }) {
  return (
    <g opacity={on ? 1 : 0.45}>
      <path
        d={`M${x - 22} ${y + 12} L${x - 18} ${y} L${x + 18} ${y} L${x + 22} ${y + 12}`}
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
