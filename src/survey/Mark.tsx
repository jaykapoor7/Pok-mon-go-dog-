/* The StrayPaw symbol, drawn on the page itself so it sits on paper or on night without a tile behind it. */
export function Mark({ size = 26, night = false }: { size?: number; night?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M31 8H15a7 7 0 0 0 0 14h10a5 5 0 0 1 0 10H8" stroke={night ? "#8fb0ff" : "#2457CE"} strokeWidth="7" strokeLinecap="square" />
      <path d="M31 8h1M8 32H7" stroke="#F47D45" strokeWidth="7" strokeLinecap="square" />
    </svg>
  );
}
