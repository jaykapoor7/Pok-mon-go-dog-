"use client";

/* A heading whose words rise into place, each from behind its own line, the
   first time it comes into view. A second sentence can follow in a quieter
   tone. Headings already on screen when the page opens are left as they are,
   and nothing moves under reduced motion. Without script the words simply
   show. */

import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type Props = { as?: "h2" | "h3"; id?: string; className?: string; text: string; after?: string; lead?: ReactNode };

export function Rise({ as: Tag = "h2", id, className, text, after, lead }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    el.classList.add("is-armed");
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.classList.add("is-in");
      io.disconnect();
    }, { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  let n = 0;
  const words = (s: string, quiet: boolean) => s.split(" ").map((w, i, all) => (
    <Fragment key={`${quiet ? "q" : "t"}${i}`}>
      <span className={`sx-w${quiet ? " is-quiet" : ""}`}><span style={{ ["--i" as string]: n++ } as CSSProperties}>{w}</span></span>
      {i < all.length - 1 ? " " : null}
    </Fragment>
  ));

  return (
    <Tag ref={ref} id={id} className={`sx-rise${className ? ` ${className}` : ""}`}>
      {lead}
      {words(text, false)}
      {after ? <>{" "}{words(after, true)}</> : null}
    </Tag>
  );
}
