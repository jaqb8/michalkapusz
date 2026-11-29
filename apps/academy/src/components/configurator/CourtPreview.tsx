import { useId } from "react";
import courtClay from "../../assets/court-clay.webp";

// Rozstawienie zawodników na połowie kortu (% szerokości i wysokości podglądu).
const POSITIONS: Record<number, [number, number][]> = {
  1: [[50, 84]],
  2: [
    [34, 84],
    [66, 84],
  ],
  3: [
    [28, 87],
    [50, 76],
    [72, 87],
  ],
  4: [
    [30, 74],
    [70, 74],
    [30, 90],
    [70, 90],
  ],
};

/*
 * Kort jest rysowany w gotowym rzucie 2D zamiast przez CSS 3D (perspective + rotateX).
 * Safari rysuje 3D tylko na osobnej warstwie kompozycji i przy przewijaniu przełącza się
 * między rzutem a płaskim kortem, przez co kort "rozciągał się". Liczby odtwarzają dawny
 * układ: kort 260×563 px pochylony o 60°, środek na 45% wysokości sceny, perspektywa 1000 px
 * od jej górnej krawędzi. Mączka (court-clay.webp) jest wyrenderowana w tym samym rzucie przez
 * scripts/textures.mjs, więc po zmianie tych liczb trzeba ją wygenerować ponownie.
 */
const STAGE_H = 490;
const COURT_W = 260;
const COURT_H = 563;
const TILT = Math.PI / 3;
const PERSPECTIVE = 1000;
const CENTER_Y = STAGE_H * 0.45;

/** Punkt kortu (u, v w zakresie 0–1) → przesunięcie od środka sceny i wysokość w px oraz skala głębi. */
function project(u: number, v: number) {
  const x = (u - 0.5) * COURT_W;
  const y = (v - 0.5) * COURT_H;
  const s = PERSPECTIVE / (PERSPECTIVE - y * Math.sin(TILT));
  return { x: x * s, y: (CENTER_Y + y * Math.cos(TILT)) * s, s };
}

/** Punkt w jednostkach dawnego viewBox kortu (300×650) jako "x,y" dla SVG. */
const pt = (u: number, v: number) => {
  const p = project(u / 300, v / 650);
  return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
};

const COURT_OUTLINE = [pt(0, 0), pt(300, 0), pt(300, 650), pt(0, 650)].join(" ");
const COURT_EDGE = [pt(1.5, 1.5), pt(298.5, 1.5), pt(298.5, 648.5), pt(1.5, 648.5)].join(" ");
const COURT_LINES: [number, number, number, number][] = [
  [37.5, 0, 37.5, 650],
  [262.5, 0, 262.5, 650],
  [37.5, 150, 262.5, 150],
  [37.5, 500, 262.5, 500],
  [150, 150, 150, 500],
  [150, 0, 150, 12],
  [150, 638, 150, 650],
];
const COURT_TOP = project(0, 0).y;
const COURT_BOTTOM = project(0, 1).y;

/** Owalny znacznik leżący na korcie: środek w % kortu, średnica w px płaszczyzny kortu. */
function marker(left: number, top: number, size: number) {
  const u = left / 100;
  const v = top / 100;
  const p = project(u, v);
  const half = size / 2 / COURT_H;
  const height = project(u, v + half).y - project(u, v - half).y;
  return {
    left: `calc(50% + ${p.x.toFixed(1)}px)`,
    top: `${p.y.toFixed(1)}px`,
    width: `${(size * p.s).toFixed(1)}px`,
    height: `${height.toFixed(1)}px`,
  };
}

const COACH = marker(50, 30, 24);

export function CourtPreview({ players }: { players: number }) {
  const gradientId = useId();
  const dots = [0, 1, 2, 3].map((i) => POSITIONS[players][i]);

  return (
    <div className="cfg-court-wrap" aria-hidden="true">
      <div className="cfg-court">
        <span className="cfg-court-glow" style={{ top: `${COURT_BOTTOM - 90}px` }} />
        <svg viewBox={`-190 0 380 ${STAGE_H}`} className="cfg-lines" fill="none" strokeLinejoin="round">
          <defs>
            <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="0" y1={COURT_TOP} x2="0" y2={COURT_BOTTOM}>
              <stop offset="0" style={{ stopColor: "var(--k-clay-top)" }} />
              <stop offset="1" style={{ stopColor: "var(--k-clay-bottom)" }} />
            </linearGradient>
          </defs>
          <polygon points={COURT_OUTLINE} fill={`url(#${gradientId})`} />
          <image href={courtClay.src} x={-190} y={0} width={380} height={STAGE_H} preserveAspectRatio="none" />
          <g stroke="rgba(255,255,255,0.82)" strokeWidth="2.6">
            <polygon points={COURT_EDGE} />
            {COURT_LINES.map(([x1, y1, x2, y2]) => (
              <polyline key={`${x1}-${y1}-${x2}-${y2}`} points={`${pt(x1, y1)} ${pt(x2, y2)}`} />
            ))}
          </g>
          <polyline points={`${pt(-16, 325)} ${pt(316, 325)}`} stroke="#ffffff" strokeWidth="4.3" />
        </svg>
        <span className="cfg-coach" style={COACH} />
        <span className="cfg-coach-pulse" style={COACH} />
        {dots.map((pos, i) => (
          <span
            key={i}
            className="cfg-dot"
            style={pos ? { ...marker(pos[0], pos[1], 22), opacity: 1 } : { ...marker(50, 84, 22), opacity: 0 }}
          />
        ))}
      </div>
    </div>
  );
}
