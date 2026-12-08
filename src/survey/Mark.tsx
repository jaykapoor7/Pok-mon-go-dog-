/* The Junewell symbol: a J whose bowl is a well, with one point of flame where the stroke begins. Drawn on the page itself, so it sits on paper or on night without a tile behind it. */
export function Mark({ size = 26, night = false }: { size?: number; night?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M27 8v13a10 10 0 0 1-20 0" stroke={night ? "#8fb0ff" : "#141a35"} strokeWidth="6.5" strokeLinecap="square" />
      <path d="M27 8h.01" stroke="#F05B40" strokeWidth="6.5" strokeLinecap="square" />
    </svg>
  );
}
