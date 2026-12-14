/**
 * GT visto desde arriba, mirando hacia +x y centrado en (0, 0): 96 de largo y 42 de ancho.
 * Decorativo: quien lo usa pone la etiqueta accesible en el SVG que lo contiene.
 */
export function TopCar({ livery, ghost = false }: { livery: string; ghost?: boolean }) {
  const body = ghost ? livery : "#1f2127";
  const edge = ghost ? livery : "#3a3d46";
  return (
    <g>
      {/* Sombra en el asfalto */}
      {!ghost && <rect x="-46" y="-21" width="96" height="44" rx="14" fill="#000" opacity="0.35" transform="translate(3 4)" />}
      {/* Neumáticos: asoman bajo los pasos de rueda */}
      {[-27, 29].map((x) =>
        [-21, 21].map((y) => (
          <rect key={`${x}${y}`} x={x - 9} y={y - 4.5} width="18" height="9" rx="2" fill={ghost ? "none" : "#0a0b0d"} stroke={ghost ? livery : "none"} strokeOpacity="0.6" />
        )),
      )}
      {/* Carrocería: morro afilado, pontones anchos y zaga recta */}
      <path
        d="M-44 -14C-44 -19 -41 -20 -35 -20L-16 -20C-8 -20 -4 -17 4 -17L22 -17C34 -17 44 -12 48 -4L49 0L48 4C44 12 34 17 22 17L4 17C-4 17 -8 20 -16 20L-35 20C-41 20 -44 19 -44 14Z"
        fill={body}
        fillOpacity={ghost ? 0.22 : 1}
        stroke={edge}
        strokeWidth={ghost ? 3.5 : 1}
        strokeDasharray={ghost ? "8 5" : undefined}
      />
      {/* Franjas de decoración a lo largo del coche */}
      <path d="M-44 -6H40C44 -6 47 -4 48 -2H-44Z M-44 6H40C44 6 47 4 48 2H-44Z" fill={livery} opacity={ghost ? 0.35 : 1} />
      {/* Capó: tomas de aire */}
      {!ghost && <path d="M26 -11L36 -8M26 11L36 8" stroke="#0d0e11" strokeWidth="2" strokeLinecap="round" />}
      {/* Habitáculo y luna */}
      <path d="M-18 -12C-18 -14 -16 -15 -12 -15L8 -14C16 -13 20 -8 20 0C20 8 16 13 8 14L-12 15C-16 15 -18 14 -18 12Z" fill={ghost ? "none" : "#0d0e11"} stroke={ghost ? livery : "none"} strokeOpacity="0.5" />
      {!ghost && <path d="M6 -11C13 -9 16 -5 16 0" stroke="#5a5f6b" strokeWidth="1.5" fill="none" opacity="0.7" />}
      {/* Disco del dorsal en el techo */}
      {!ghost && <circle cx="-6" cy="0" r="5" fill="#f2f3f5" />}
      {/* Alerón trasero con sus derivas */}
      <rect x="-50" y="-22" width="6" height="44" rx="1" fill={ghost ? "none" : "#2b2e35"} stroke={edge} strokeWidth="1" />
      <path d="M-52 -22H-42M-52 22H-42" stroke={ghost ? livery : "#4a4e58"} strokeWidth="2.5" />
      {/* Faros y pilotos */}
      {!ghost && (
        <>
          <path d="M42 -12L46 -8M42 12L46 8" stroke="#e8f1ff" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M-44 -15V-10M-44 15V10" stroke="#ff4d3d" strokeWidth="2" />
        </>
      )}
    </g>
  );
}
