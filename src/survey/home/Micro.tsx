/* ════════════════════════════════════════════════════════════════════
   The view down the microscope: a stained field of host cells, a few
   bacteria and a cluster of virus particles, drawn in the paintings'
   palette. Everything drifts very slowly; with reduced motion it holds
   still. Pure SVG, so it stays sharp while the camera pulls back out of
   it. The layout is fixed (no randomness at render) so server and client
   draw the same field.
   ════════════════════════════════════════════════════════════════════ */

import type { CSSProperties } from "react";

/* host cells: centre, radius, nucleus offset */
const CELLS: [number, number, number, number, number][] = [
  [150, 170, 96, -18, 10], [372, 120, 82, 14, -12], [520, 300, 74, -10, 16], [118, 420, 88, 20, -6],
  [330, 368, 104, -22, 18], [470, 512, 86, 12, 10], [250, 560, 70, -8, -14], [560, 120, 52, 6, 8], [40, 250, 46, 6, -4],
];
/* virus particles: centre, radius */
const VIRIONS: [number, number, number][] = [
  [268, 250, 15], [292, 226, 11], [244, 222, 10], [300, 268, 9], [430, 236, 13], [452, 420, 12], [196, 318, 11],
  [404, 452, 9], [560, 420, 10], [96, 540, 12], [356, 520, 10], [520, 214, 8], [214, 96, 9],
];
/* rod bacteria: centre, length, angle */
const RODS: [number, number, number, number][] = [[470, 360, 46, 28], [200, 476, 38, -34], [410, 60, 40, 72], [76, 330, 34, 12], [560, 560, 40, -20]];

const spikes = (r: number) => {
  const n = Math.max(9, Math.round(r * 0.95));
  return Array.from({ length: n }, (_, k) => {
    const t = (k / n) * Math.PI * 2;
    const q = (v: number) => Math.round(v * 100) / 100;
    return [q(Math.cos(t) * r), q(Math.sin(t) * r), q(Math.cos(t) * (r + 5.5)), q(Math.sin(t) * (r + 5.5))] as const;
  });
};

export function MicroField({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 600 600" aria-hidden focusable="false">
      <defs>
        <radialGradient id="mc-ground" cx="0.46" cy="0.42" r="0.7">
          <stop offset="0" stopColor="#f3efe2" />
          <stop offset="0.55" stopColor="#e6ecdf" />
          <stop offset="1" stopColor="#c9dbd3" />
        </radialGradient>
        <radialGradient id="mc-cell" cx="0.42" cy="0.38" r="0.62">
          <stop offset="0" stopColor="#f6d9cf" stopOpacity="0.85" />
          <stop offset="0.7" stopColor="#eab6ab" stopOpacity="0.62" />
          <stop offset="1" stopColor="#d98f86" stopOpacity="0.55" />
        </radialGradient>
        <radialGradient id="mc-nuc" cx="0.4" cy="0.36" r="0.7">
          <stop offset="0" stopColor="#9c87b8" stopOpacity="0.7" />
          <stop offset="1" stopColor="#5f4f86" stopOpacity="0.78" />
        </radialGradient>
        <radialGradient id="mc-vir" cx="0.38" cy="0.34" r="0.7">
          <stop offset="0" stopColor="#f59a7a" />
          <stop offset="1" stopColor="#c2402a" />
        </radialGradient>
        <filter id="mc-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.07  0 0 0 0 0.14  0 0 0 0 0.25  0 0 0 0.09 0" />
        </filter>
      </defs>
      <rect width="600" height="600" fill="url(#mc-ground)" />
      {/* faint fibres of the slide */}
      <g className="mc-fibre" fill="none" stroke="#7fa69b" strokeOpacity="0.22" strokeWidth="1.4">
        <path d="M-10 90 C 120 130 220 40 360 80 S 560 150 620 110" />
        <path d="M-10 470 C 90 430 210 520 330 470 S 520 400 620 450" />
        <path d="M120 -10 C 160 120 90 240 170 340 S 150 520 210 620" />
      </g>
      <g className="mc-cells">
        {CELLS.map(([x, y, r, nx, ny], i) => (
          <g key={i} className="mc-drift" style={{ "--d": `${26 + (i % 4) * 7}s`, "--x": `${(i % 2 ? 1 : -1) * (5 + (i % 3) * 2)}px`, "--y": `${(i % 3 ? -1 : 1) * (4 + (i % 2) * 3)}px` } as CSSProperties}>
            <circle cx={x} cy={y} r={r} fill="url(#mc-cell)" stroke="#c97f74" strokeOpacity="0.55" strokeWidth="2" />
            <circle cx={x} cy={y} r={r - 7} fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.2" />
            <ellipse cx={x + nx} cy={y + ny} rx={r * 0.34} ry={r * 0.29} fill="url(#mc-nuc)" />
            <circle cx={x + nx + r * 0.08} cy={y + ny - r * 0.05} r={r * 0.07} fill="#3e3369" fillOpacity="0.6" />
          </g>
        ))}
      </g>
      <g className="mc-rods">
        {RODS.map(([x, y, l, a], i) => (
          <g key={i} className="mc-drift" style={{ "--d": `${19 + i * 5}s`, "--x": `${i % 2 ? 7 : -6}px`, "--y": `${i % 2 ? -5 : 6}px` } as CSSProperties}>
            <rect x={x - l / 2} y={y - 7} width={l} height={14} rx={7} transform={`rotate(${a} ${x} ${y})`} fill="#5f9e8f" fillOpacity="0.72" stroke="#2f6f63" strokeOpacity="0.6" strokeWidth="1.4" />
          </g>
        ))}
      </g>
      <g className="mc-virions">
        {VIRIONS.map(([x, y, r], i) => (
          <g key={i} className="mc-drift" style={{ "--d": `${14 + (i % 5) * 4}s`, "--x": `${(i % 2 ? 1 : -1) * (6 + (i % 4))}px`, "--y": `${(i % 3 ? 1 : -1) * (5 + (i % 3) * 2)}px` } as CSSProperties}>
            <g className="mc-spin" style={{ "--d": `${40 + i * 3}s`, transformOrigin: `${x}px ${y}px` } as CSSProperties}>
              {spikes(r).map(([a, b, c, d], k) => <line key={k} x1={(x + a).toFixed(2)} y1={(y + b).toFixed(2)} x2={(x + c).toFixed(2)} y2={(y + d).toFixed(2)} stroke="#b13b26" strokeWidth="1.6" strokeLinecap="round" />)}
              {spikes(r).map(([, , c, d], k) => <circle key={k} cx={(x + c).toFixed(2)} cy={(y + d).toFixed(2)} r="2" fill="#c2402a" />)}
              <circle cx={x} cy={y} r={r} fill="url(#mc-vir)" stroke="#8e2a1b" strokeWidth="1.2" />
              <circle cx={x - r * 0.3} cy={y - r * 0.32} r={r * 0.28} fill="#fff" fillOpacity="0.35" />
            </g>
          </g>
        ))}
      </g>
      <rect width="600" height="600" filter="url(#mc-grain)" />
    </svg>
  );
}
