/* A line between two painted points that bows to one side of the straight
   path (positive `k` bows to the left of the direction of travel), so a
   line that runs up or down the painting still reads as a thrown thread. */
const r1 = (n: number) => Math.round(n * 10) / 10;
export function bend(a: number[], b: number[], k = 0.2): string {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  return `M${r1(a[0])} ${r1(a[1])} Q${r1((a[0] + b[0]) / 2 + dy * k)} ${r1((a[1] + b[1]) / 2 - dx * k)} ${r1(b[0])} ${r1(b[1])}`;
}
