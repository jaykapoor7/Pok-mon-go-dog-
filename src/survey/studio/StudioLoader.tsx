"use client";

import dynamic from "next/dynamic";

const Studio = dynamic(() => import("./Studio").then((m) => m.Studio), {
  ssr: false,
  loading: () => <div className="st st-shell st-boot" role="status"><span>Opening the Studio</span></div>,
});

export function StudioLoader() {
  return <Studio />;
}
