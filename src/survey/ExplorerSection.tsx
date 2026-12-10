"use client";

/* The public data explorer, loaded when the page reaches it rather than
   with the first screen. The reserved height keeps the page from jumping
   when it arrives. */

import dynamic from "next/dynamic";

const Explorer = dynamic(() => import("./explorer/Explorer"), {
  ssr: false,
  loading: () => <div className="sy-xp-wait" aria-hidden />,
});

export function ExplorerBlock({ label, initial }: { label?: string; initial?: "canine" | "livestock" | "coldchain" }) {
  return <div className="sy-wrap sy-xp"><Explorer label={label} initial={initial} /></div>;
}
