"use client";

/* The builder runs only in the browser: it is loaded when the page is,
   never rendered on the server, and the reserved height keeps the page
   from jumping when it arrives. */

import dynamic from "next/dynamic";

const Builder = dynamic(() => import("./Builder"), {
  ssr: false,
  loading: () => <div className="ad-wait" aria-hidden />,
});

export function BuilderBlock() {
  return <Builder />;
}
