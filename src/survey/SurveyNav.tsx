"use client";

/* ════════════════════════════════════════════════════════════════════
   The survey site's header, on every public page: the sheet's margin
   (SurveyRail) and, under it, the navigation.

   Four words: Technology, Applications, Science, Company. Each opens a
   sheet of links (a title and one quiet line each) with a line beside
   them; a lead column is set larger. Then Sign in (Open app for someone
   signed in) and one button, Work with us. The margin stays while the page is read; the navigation steps
   out of the way going down and comes back on the first move up. On a
   phone the four words open as one sheet that holds the keyboard until
   it closes.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Menu, Plus, X } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { DEMO_SITE } from "@/lib/demo-site";
import { SV_FONTS } from "./fonts";
import { Lockup } from "./Mark";
import { MENUS, type NavMenu } from "./nav";
import "./survey.css";
import "./nav.css";

const CTA = DEMO_SITE ? { href: "/try?go=1", label: "Start the live demo" } : { href: "/contact", label: "Work with us" };
/* the order the four words are read in */
const ORDER: (NavMenu | { href: string; label: string })[] = MENUS;
const isMenu = (x: (typeof ORDER)[number]): x is NavMenu => "cols" in x;

/** `night`: the page opens on a dark ground, so the bar starts in the night lockup until a menu opens. */
export function SurveyNav({ night = false }: { night?: boolean } = {}) {
  const path = usePathname() ?? "/";
  const { user } = useAuth();
  const [menu, setMenu] = useState<NavMenu["id"] | null>(null);
  const [sheet, setSheet] = useState(false);
  const [state, setState] = useState<"top" | "bar" | "away">("top");
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const head = useRef<HTMLElement>(null);
  const last = useRef(0);
  const timer = useRef<number | null>(null);
  const byHover = useRef(false);

  useEffect(() => { setMenu(null); setSheet(false); }, [path]);
  useEffect(() => { if (menu) setSeen((s) => (s.has(menu) ? s : new Set(s).add(menu))); }, [menu]);

  useEffect(() => {
    const on = () => {
      const y = window.scrollY, d = y - last.current;
      last.current = y;
      setState((s) => (y < 16 ? "top" : d > 4 && y > 520 ? "away" : d < -4 ? "bar" : s === "top" ? "bar" : s));
    };
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  /* a menu closes on Escape (focus back to its word), on a press outside, and when the page moves on */
  useEffect(() => {
    if (!menu) return;
    const out = (e: PointerEvent) => { if (!head.current?.contains(e.target as Node)) setMenu(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { head.current?.querySelector<HTMLElement>(`[aria-controls="sy-dd-${menu}"]`)?.focus(); setMenu(null); } };
    document.addEventListener("pointerdown", out); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", out); document.removeEventListener("keydown", esc); };
  }, [menu]);

  /* the phone sheet holds focus while open and gives it back to the menu button */
  useEffect(() => {
    if (!sheet) return;
    const burger = head.current?.querySelector<HTMLElement>(".sy-burger");
    const first = window.requestAnimationFrame(() => head.current?.querySelector<HTMLElement>("#sy-sheet summary, #sy-sheet a")?.focus());
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setSheet(false); burger?.focus(); return; }
      if (e.key !== "Tab" || !head.current) return;
      const f = [...head.current.querySelectorAll<HTMLElement>(".sy-nav a[href], .sy-nav button, #sy-sheet a[href], #sy-sheet summary")].filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener("keydown", key); document.body.style.overflow = "hidden";
    return () => { window.cancelAnimationFrame(first); document.removeEventListener("keydown", key); document.body.style.overflow = ""; };
  }, [sheet]);

  const here = (href: string) => path === href || path.startsWith(`${href}/`);
  const hold = () => { if (timer.current) { window.clearTimeout(timer.current); timer.current = null; } };
  const hoverIn = (id: NavMenu["id"], e: React.PointerEvent) => { if (e.pointerType !== "mouse") return; hold(); timer.current = window.setTimeout(() => { byHover.current = true; setMenu(id); }, menu ? 0 : 90); };
  const hoverOut = (e: React.PointerEvent) => { if (e.pointerType !== "mouse") return; hold(); timer.current = window.setTimeout(() => setMenu(null), 180); };
  const press = (id: NavMenu["id"]) => { hold(); setMenu((m) => (m === id && !byHover.current ? null : id)); byHover.current = false; };

  return (
    <header ref={head} className={`sy sy-head ${SV_FONTS} is-${state}${sheet ? " is-open" : ""}${menu ? " has-menu" : ""}${path === "/" ? "" : " is-page"}`}>
      <a href="#sy-main" className="sy-skip">Skip to the page</a>
      <div className="sy-nav" onPointerLeave={hoverOut} onPointerEnter={(e) => { if (e.pointerType === "mouse") hold(); }}>
        <div className="sy-wrap sy-nav-in">
          <Link href="/" className="sy-brand" aria-label="Junewell home">{night ? <><span className="sy-brand-day"><Lockup height={34} /></span><span className="sy-brand-night"><Lockup night height={34} /></span></> : <Lockup height={34} />}</Link>
          <nav className="sy-links" aria-label="Site">
            {ORDER.map((x) => isMenu(x) ? (
              <div key={x.id} className="sy-item">
                <button type="button" aria-expanded={menu === x.id} aria-controls={`sy-dd-${x.id}`} onClick={() => press(x.id)} onPointerEnter={(e) => hoverIn(x.id, e)}>{x.label}<ChevronDown size={14} aria-hidden /></button>
                <div id={`sy-dd-${x.id}`} className={`sy-dd${menu === x.id ? " is-open" : ""}`} inert={menu === x.id ? undefined : true}>
                  <div className="sy-wrap sy-dd-in">
                    {x.cols.map((c) => (
                      <div key={c.title} className={`sy-dd-col${c.lead ? " is-lead" : ""}`}>
                        <p className="sy-m">{c.title}</p>
                        <ul>{c.links.map((l) => <li key={l.href + l.label}><Link href={l.href} aria-current={here(l.href) ? "page" : undefined}><b>{l.label}</b>{l.hint ? <small>{l.hint}</small> : null}</Link></li>)}</ul>
                      </div>
                    ))}
                    <div className="sy-dd-aside">
                      {/* the painting is fetched the first time its sheet opens */}
                      {seen.has(x.id) && x.aside.art ? <img src={`/survey/art/${x.aside.art}-full-900.avif`} alt="" loading="lazy" decoding="async" /> : null}
                      <p>{x.aside.line}</p>
                      <Link href={x.aside.href} className="sy-link">{x.aside.cta}<ArrowRight size={14} aria-hidden /></Link>
                    </div>
                  </div>
                </div>
              </div>
            ) : <Link key={x.href} href={x.href} aria-current={here(x.href) ? "page" : undefined} onPointerEnter={(e) => { if (e.pointerType === "mouse" && menu) { hold(); setMenu(null); } }}>{x.label}</Link>)}
          </nav>
          <div className="sy-end">
            <Link href={user ? "/app" : "/sign-in"} className="sy-signin">{user ? "Open app" : "Sign in"}</Link>
            <Link href="/contact" className="sy-btn is-ink is-sm">Work with us</Link>
            <button type="button" className="sy-burger" aria-label={sheet ? "Close menu" : "Open menu"} aria-expanded={sheet} aria-controls="sy-sheet" onClick={() => setSheet((v) => !v)}>{sheet ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}</button>
          </div>
        </div>
      </div>
      <div className="sy-scrim" aria-hidden="true" />
      <div id="sy-sheet" className="sy-sheet" aria-hidden={!sheet} inert={sheet ? undefined : true}>
        <nav aria-label="Site, on a phone">
          {ORDER.map((x) => isMenu(x) ? (
            <details key={x.id} name="sy-sheet">
              <summary>{x.label}<Plus size={20} aria-hidden /></summary>
              <div className="sy-sheet-group">
                {x.cols.map((c) => (
                  <div key={c.title} className={c.lead ? "is-lead" : undefined}>
                    <p className="sy-m" style={{ margin: 0 }}>{c.title}</p>
                    <ul>{c.links.map((l) => <li key={l.href + l.label}><Link href={l.href} aria-current={here(l.href) ? "page" : undefined}>{c.lead ? <><b>{l.label}</b>{l.hint ? <small>{l.hint}</small> : null}</> : l.label}</Link></li>)}</ul>
                  </div>
                ))}
              </div>
            </details>
          ) : <Link key={x.href} href={x.href} className="sy-sheet-solo" aria-current={here(x.href) ? "page" : undefined}>{x.label}<ArrowRight size={20} aria-hidden /></Link>)}
        </nav>
        <div className="sy-sheet-end">
          <Link href="/contact" className="sy-btn is-ink">Work with us</Link>
          <Link href={CTA.href} className="sy-btn is-line">{CTA.label}</Link>
          <Link href={user ? "/app" : "/sign-in"} className="sy-btn is-line">{user ? "Open app" : "Sign in"}</Link>
        </div>
      </div>
    </header>
  );
}
