/* The page's one availability statement, with the link to the roadmap.
   Kept apart from ap-kit so pages outside the industry kit can use it
   without loading that kit's paintings. */

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import "./avail.css";

export function Availability({ children }: { children: ReactNode }) {
  return <>{children} <Link href="/roadmap" className="ap-go">Availability by feature is on the roadmap<ArrowRight size={13} aria-hidden /></Link></>;
}
