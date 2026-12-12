/* ════════════════════════════════════════════════════════════════════
   The view down the microscope: a stained field of host cells, a few
   bacteria and a cluster of virus particles, in the paintings' palette.
   One SVG filter gives every shape a watercolour edge (a slight wobble,
   a darker rim where the pigment pools, paper grain), so the field reads
   as painted, like the landscape it is found in. It holds still: the
   scroll is the motion. The layout is fixed so server and client draw
   the same field.
   ════════════════════════════════════════════════════════════════════ */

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
        <radialGradient id="mc-ground" cx="0.46" cy="0.42" r="0.72">
          <stop offset="0" stopColor="#f5f1e4" />
          <stop offset="0.6" stopColor="#e9ede0" />
          <stop offset="1" stopColor="#d3ddd2" />
        </radialGradient>
        {/* watercolour: wobble the edge, pool pigment at the rim, lay paper grain over it */}
        <filter id="mc-paint" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="3" seed="11" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="9" xChannelSelector="R" yChannelSelector="G" result="wet" />
          <feMorphology in="wet" operator="erode" radius="2.8" result="core" />
          <feComposite in="wet" in2="core" operator="out" result="rim" />
          <feGaussianBlur in="rim" stdDeviation="0.9" result="rimSoft" />
          <feColorMatrix in="rimSoft" type="matrix" values="0.7 0 0 0 0  0 0.68 0 0 0  0 0 0.72 0 0  0 0 0 0.75 0" result="pool" />
          <feMerge result="paint"><feMergeNode in="wet" /><feMergeNode in="pool" /></feMerge>
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="5" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -0.9 0.95" result="tooth" />
          <feComposite in="paint" in2="tooth" operator="arithmetic" k1="0" k2="1" k3="-0.26" k4="0" />
        </filter>
      </defs>
      <rect width="600" height="600" fill="url(#mc-ground)" />
      <g filter="url(#mc-paint)">
        {/* faint fibres of the slide */}
        <g fill="none" stroke="#8fae9f" strokeOpacity="0.3" strokeWidth="2">
          <path d="M-10 90 C 120 130 220 40 360 80 S 560 150 620 110" />
          <path d="M-10 470 C 90 430 210 520 330 470 S 520 400 620 450" />
          <path d="M120 -10 C 160 120 90 240 170 340 S 150 520 210 620" />
        </g>
        {CELLS.map(([x, y, r, nx, ny], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill="#e8b7a8" fillOpacity="0.55" />
            <circle cx={x - r * 0.12} cy={y - r * 0.1} r={r * 0.7} fill="#f3d6c9" fillOpacity="0.5" />
            <ellipse cx={x + nx} cy={y + ny} rx={r * 0.33} ry={r * 0.28} fill="#8f7aa8" fillOpacity="0.62" />
            <circle cx={x + nx + r * 0.07} cy={y + ny - r * 0.04} r={r * 0.08} fill="#5b4d7e" fillOpacity="0.55" />
          </g>
        ))}
        {RODS.map(([x, y, l, a], i) => (
          <rect key={i} x={x - l / 2} y={y - 7} width={l} height={14} rx={7} transform={`rotate(${a} ${x} ${y})`} fill="#6f9f91" fillOpacity="0.7" />
        ))}
        {VIRIONS.map(([x, y, r], i) => (
          <g key={i}>
            {spikes(r).map(([a, b, c, d], k) => <line key={k} x1={(x + a).toFixed(2)} y1={(y + b).toFixed(2)} x2={(x + c).toFixed(2)} y2={(y + d).toFixed(2)} stroke="#b9553f" strokeOpacity="0.8" strokeWidth="1.5" strokeLinecap="round" />)}
            <circle cx={x} cy={y} r={r} fill="#c9604a" fillOpacity="0.82" />
          </g>
        ))}
      </g>
    </svg>
  );
}
