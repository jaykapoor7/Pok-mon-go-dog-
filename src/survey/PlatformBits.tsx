import type { PlatformId, Stage } from "./platforms";
import { STAGE_LABEL } from "./platforms";

/* Small parts every platform surface shares: the stage mark and each
   platform's own glyph. The glyphs are drawn here, by hand, for StrayPaw:
   a confluence, an eye made of the map's round areas, a wheel, and a
   point that reaches in four directions. */
const CLS: Record<Stage, string> = { live: "is-live", staging: "is-demo", building: "is-ahead", research: "is-research" };
export function StageMark({ stage }: { stage: Stage }) {
  return <span className={`sy-st ${CLS[stage]}`}>{STAGE_LABEL[stage]}</span>;
}

export function Glyph({ id, size = 44 }: { id: PlatformId; size?: number }) {
  return (
    <svg className="sy-glyph" data-pf={id} width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden focusable="false">
      {id === "sangam" ? <><path d="M5 9C17 9 19 24 30 24" /><path d="M5 24H43" /><path d="M5 39C17 39 19 24 30 24" /><circle cx="30" cy="24" r="3.4" fill="currentColor" stroke="none" /></> : null}
      {id === "drishti" ? <><ellipse cx="24" cy="24" rx="20" ry="12.4" /><ellipse cx="24" cy="24" rx="10.5" ry="6.5" /><circle cx="24" cy="24" r="2.8" fill="currentColor" stroke="none" /></> : null}
      {id === "chakra" ? <><circle cx="24" cy="24" r="18.5" /><circle cx="24" cy="24" r="3.2" fill="currentColor" stroke="none" />{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M24 13V5.5" transform={`rotate(${a} 24 24)`} />)}<path d="M24 13a11 11 0 0 1 9.5 5.5" /><path d="M33.5 29.5A11 11 0 0 1 14.5 29.5" /><path d="M14.5 18.5A11 11 0 0 1 20 13.8" /></> : null}
      {id === "kaju" ? <><path d="M24 4C25.6 16.6 31.4 22.4 44 24C31.4 25.6 25.6 31.4 24 44C22.4 31.4 16.6 25.6 4 24C16.6 22.4 22.4 16.6 24 4Z" /><circle cx="24" cy="24" r="2.8" fill="currentColor" stroke="none" /></> : null}
    </svg>
  );
}
