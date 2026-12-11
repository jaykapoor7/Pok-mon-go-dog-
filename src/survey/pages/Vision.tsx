/* /vision: which domains the infrastructure is intended for, said once.
   The hero carries the list of domains as its picture, each linked to
   its own page, with animal health named as the first deployment. How
   the company began is on /our-story and how the product is built is on
   /platform. */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fieldPartnerStrip } from "@/sp3/customers";
import { Btn, FxCta, FxHero, FxPage } from "../fx/parts";
import { Availability } from "./ap-kit";
import "./vs.css";

const DOMAINS: { name: string; href: string; line: string }[] = [
  { name: "Animal health", href: "/abc-operations", line: "Sterilisation, vaccination and care are recorded against individual animals by the organisations that do the work." },
  { name: "Government", href: "/for-governments", line: "A funding office reviews the work a programme claims against the field evidence for each unit." },
  { name: "Public health", href: "/for-hospitals", line: "Bite cases and vaccine courses are read alongside vaccination coverage in the same wards." },
  { name: "Scientific research", href: "/research", line: "Research groups study catalogued datasets under access terms set by the data owner." },
  { name: "Livestock", href: "/applications/livestock", line: "Herd visits, vaccination rounds and disease reports are recorded by farm and by animal." },
  { name: "Life sciences", href: "/applications/life-sciences", line: "Field vaccination records are a possible source of real-world evidence on vaccine performance." },
];

export function VisionPage() {
  const partners = fieldPartnerStrip();
  const cities = new Set(partners.map((p) => p.city)).size;
  return (
    <FxPage id="vision">
      <FxHero name="Vision" eyebrow="Vision"
        title="Infrastructure for recorded field work"
        lede={<>Institutions that work in the field keep registers, forms and photographs that are rarely linked to each other. Junewell links them into typed, permissioned records that the institution can analyse, act on and share under its own terms. <Availability>Animal health is the first deployment, with {partners.length} partner organisations in {cities} cities, and the other domains listed here have no deployment yet.</Availability></>}
        actions={<><Btn href="/our-work">Our work</Btn><Btn href="/contact" line>Work with us</Btn></>}
        visual={
          <ol className="vs-list" aria-label="Domains">
            {DOMAINS.map((d, i) => (
              <li key={d.name}>
                <span aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                <p><Link href={d.href}>{d.name}<ArrowRight size={14} aria-hidden /></Link>{d.line}</p>
              </li>
            ))}
          </ol>
        } />
      <FxCta title="Bring a domain we have not listed" lede="Tell us what your institution records in the field and where those records are kept today.">
        <Btn href="/contact">Work with us</Btn><Btn href="/platform" line>Platform architecture</Btn>
      </FxCta>
    </FxPage>
  );
}
