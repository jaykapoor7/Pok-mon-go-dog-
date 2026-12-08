import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FeedbackButton } from "@/components/feedback/FeedbackButton";
import { LanguageSwitcher } from "@/components/site/LanguageSwitcher";
import { SV_FONTS } from "./fonts";
import { Mark } from "./Mark";
import { FOOT_COLS } from "./nav";
import { Painting } from "./Painting";
import "./survey.css";

/* What closes every public page of the survey site: the ward once more,
   as a line drawing at night (the same painting file, turned to ink by a
   filter), the site's index, the legal strip, and the sheet's last
   margin, which says plainly where the pictures come from. */
export function SurveyFooter() {
  return (
    <footer className={`sy sy-foot ${SV_FONTS}`}>
      <div className="sy-foot-art" aria-hidden>
        <Painting name="panorama" sizes="(max-width: 1270px) 1500px, 118vw" scale={false} />
      </div>
      <div className="sy-wrap">
        <div className="sy-foot-grid">
          <div className="sy-foot-brand">
            <Link href="/" className="sy-brand" aria-label="Junewell home"><Mark size={26} night /><span>Junewell</span></Link>
            <p>Data, operations and artificial intelligence, working together for institutions.</p>
            <Link href="/for-community" className="sy-link" style={{ color: "var(--sy-on-night)" }}>Report an animal<ArrowRight size={14} aria-hidden /></Link>
            <div className="sy-foot-controls"><LanguageSwitcher /></div>
          </div>
          {FOOT_COLS.map(([h, links]) => (
            <nav key={h} aria-label={h}>
              <h3>{h}</h3>
              <ul>{links.map((l) => <li key={l.href + l.label}><Link href={l.href}>{l.label}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
        <div className="sy-foot-base">
          <span>© {new Date().getFullYear()} Junewell Technologies Private Limited. Built in India.</span>
          <nav aria-label="Legal">
            <Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/cookies">Storage</Link>
            <Link href="/community-guidelines">Guidelines</Link><Link href="/report-content">Report content</Link>
            <FeedbackButton label="Feedback" />
          </nav>
        </div>
        <p className="sy-foot-margin" style={{ margin: 0 }}>
          <span>Product views and the painted ward are illustrative, not customer data or a real place</span>
          <span>Painted by code in this repository. No image model, no stock art</span>
        </p>
      </div>
    </footer>
  );
}
