"use client";

/* The workspace, loaded in the browser only: it reads files, the
   clipboard and the address bar, and keeps everything in this page. */

import dynamic from "next/dynamic";

const Workspace = dynamic(() => import("./Workspace").then((m) => m.Workspace), {
  ssr: false,
  loading: () => <div className="de-wait" role="status"><span>Opening the workspace in your browser</span></div>,
});

export function WorkspaceBlock() {
  return <Workspace label="Workspace demo, on sample data or your own file" />;
}
