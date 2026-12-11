"use client";

/* Small parts every Studio screen uses: buttons, a menu, a name that can be edited in place, labelled fields. */

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, X } from "lucide-react";

export function Btn({ children, onClick, tone = "line", icon, disabled, small, title, pressed, type = "button", className = "", ...rest }: {
  children?: ReactNode; onClick?: () => void; tone?: "ink" | "line" | "quiet" | "danger"; icon?: ReactNode; disabled?: boolean; small?: boolean; title?: string; pressed?: boolean; type?: "button" | "submit"; className?: string; "aria-label"?: string; "data-t"?: string;
}) {
  return <button type={type} className={`st-btn is-${tone}${small ? " is-sm" : ""}${children == null ? " is-icon" : ""} ${className}`} onClick={onClick} disabled={disabled} title={title} aria-pressed={pressed} {...rest}>{icon}{children}</button>;
}

/** A button that opens a short list of actions. Escape and a click outside close it; focus returns to the button. */
export function Menu({ label, icon, items, tone = "line", small, align = "left", hideLabel, t }: {
  label: string; icon?: ReactNode; tone?: "ink" | "line" | "quiet"; small?: boolean; align?: "left" | "right"; hideLabel?: boolean; t?: string;
  items: ({ label: string; hint?: string; onPick: () => void; danger?: boolean; disabled?: boolean } | null)[];
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    document.addEventListener("pointerdown", out); document.addEventListener("keydown", key);
    box.current?.querySelector<HTMLButtonElement>("[role=menuitem]:not(:disabled)")?.focus();
    return () => { document.removeEventListener("pointerdown", out); document.removeEventListener("keydown", key); };
  }, [open]);
  const move = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const all = [...(box.current?.querySelectorAll<HTMLButtonElement>("[role=menuitem]:not(:disabled)") ?? [])];
    const i = all.indexOf(document.activeElement as HTMLButtonElement);
    all[(i + (e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length]?.focus();
  };
  return (
    <div className={`st-menu is-${align}`} ref={box}>
      <button ref={btn} type="button" className={`st-btn is-${tone}${small ? " is-sm" : ""}${hideLabel ? " is-icon" : ""}`} aria-haspopup="menu" aria-expanded={open} aria-label={hideLabel ? label : undefined} title={hideLabel ? label : undefined} onClick={() => setOpen(!open)} data-t={t}>
        {icon}{hideLabel ? null : <>{label}<ChevronDown size={14} aria-hidden /></>}
      </button>
      {open ? (
        <div className="st-menu-list" role="menu" aria-label={label} onKeyDown={move}>
          {items.map((it) => it ? (
            <button key={it.label} type="button" role="menuitem" className={it.danger ? "is-danger" : ""} disabled={it.disabled} onClick={() => { setOpen(false); btn.current?.focus(); it.onPick(); }}>
              <b>{it.label}</b>{it.hint ? <span>{it.hint}</span> : null}
            </button>
          ) : null)}
        </div>
      ) : null}
    </div>
  );
}

/** A name shown as text with a button to change it; Enter saves, Escape cancels. */
export function Name({ value, onSave, label, className = "", as: As = "span" }: { value: string; onSave: (v: string) => void; label: string; className?: string; as?: "span" | "h2" | "h3" }) {
  const [edit, setEdit] = useState(false);
  const [v, setV] = useState(value);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (edit) { input.current?.focus(); input.current?.select(); } }, [edit]);
  if (edit) {
    const save = () => { const n = v.trim(); if (n && n !== value) onSave(n); setEdit(false); };
    return (
      <form className={`st-name is-edit ${className}`} onSubmit={(e) => { e.preventDefault(); save(); }}>
        <input ref={input} value={v} maxLength={60} aria-label={label} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") setEdit(false); }} onBlur={save} />
        <button type="submit" className="st-btn is-quiet is-icon is-sm" aria-label="Save name" onMouseDown={(e) => e.preventDefault()}><Check size={15} aria-hidden /></button>
      </form>
    );
  }
  return <As className={`st-name ${className}`}><button type="button" title="Rename" aria-label={`${label}: ${value}. Rename`} onClick={() => { setV(value); setEdit(true); }}>{value}</button></As>;
}

export function Field({ label, children, hint, className = "" }: { label: string; children: (id: string) => ReactNode; hint?: string; className?: string }) {
  const id = useId();
  return <div className={`st-field ${className}`}><label htmlFor={id}>{label}</label>{children(id)}{hint ? <p>{hint}</p> : null}</div>;
}

export function Select({ id, value, onChange, options, label, small }: { id?: string; value: string; onChange: (v: string) => void; options: { value: string; label: string; disabled?: boolean }[]; label?: string; small?: boolean }) {
  return (
    <span className={`st-select${small ? " is-sm" : ""}`}>
      <select id={id} value={value} aria-label={label} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>)}
      </select>
      <ChevronDown size={14} aria-hidden />
    </span>
  );
}

export function Note({ tone = "info", children, onClose }: { tone?: "info" | "warn" | "ok"; children: ReactNode; onClose?: () => void }) {
  return <div className={`st-note is-${tone}`} role={tone === "warn" ? "alert" : "status"}><p>{children}</p>{onClose ? <button type="button" className="st-btn is-quiet is-icon is-sm" aria-label="Dismiss" onClick={onClose}><X size={15} aria-hidden /></button> : null}</div>;
}

/** An empty screen: one picture-free panel with a heading, a sentence and the next action. */
export function Empty({ title, children, actions, mark }: { title: string; children?: ReactNode; actions?: ReactNode; mark?: ReactNode }) {
  return <div className="st-empty">{mark ? <div className="st-empty-mark" aria-hidden>{mark}</div> : null}<h3>{title}</h3>{children ? <p>{children}</p> : null}{actions ? <div className="st-acts">{actions}</div> : null}</div>;
}

/** Asks before something is removed. */
export function Confirm({ what, onYes, onNo }: { what: string; onYes: () => void; onNo: () => void }) {
  const yes = useRef<HTMLButtonElement>(null);
  useEffect(() => { yes.current?.focus(); }, []);
  return (
    <div className="st-confirm" role="alertdialog" aria-label={what} onKeyDown={(e) => { if (e.key === "Escape") onNo(); }}>
      <p>{what}</p>
      <div className="st-acts"><button ref={yes} type="button" className="st-btn is-danger is-sm" onClick={onYes}>Delete</button><button type="button" className="st-btn is-line is-sm" onClick={onNo}>Keep</button></div>
    </div>
  );
}

const nf = new Intl.NumberFormat("en-GB");
export const count = (n: number, one: string, many = `${one}s`) => `${nf.format(n)} ${n === 1 ? one : many}`;
export function ago(iso: string): string {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (!(s >= 0) || s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
