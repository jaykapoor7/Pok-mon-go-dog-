"use client";

/* Drishti's map.

   An operator sees its own animals where they were last recorded, on the app's MapLibre ground, with the register's
   own filters as layers. The points come from org_animals under the member's session, exactly as the Animals page
   reads them. Programme bodies, facilities and research units see their programme's areas (the existing Maps and
   analysis page), where counts under the threshold stay hatched. Nothing here predicts or estimates anything. */

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { Shell } from "../Shell";
import { useLive } from "../live";
import { Maps } from "./Maps";
import "./sangam/sangam.css";

const AnimalMap = dynamic(() => import("../AnimalMap").then((m) => m.AnimalMap), { ssr: false, loading: () => <div className="am-wrap is-solo"><div className="am-map"><div className="am-say is-wait" /></div></div> });

export function Drishti() {
  const live = useLive();
  const ngo = live.ready ? live.orgFor("ngo") : null;
  if (live.ready && live.org?.workspace === "ngo" && ngo) return <OperatorMap ngoId={ngo.org_id} name={ngo.name} />;
  return <Shell crumb={["Drishti", "Map"]}><Maps /></Shell>;
}

function OperatorMap({ ngoId, name }: { ngoId: string; name: string }) {
  const [needs, setNeeds] = useState(false), [ster, setSter] = useState(false), [vacc, setVacc] = useState(false);
  const [search, setSearch] = useState(""), [asked, setAsked] = useState("");
  useEffect(() => { const t = window.setTimeout(() => setAsked(search.trim()), 300); return () => window.clearTimeout(t); }, [search]);
  return (
    <Shell crumb={["Drishti", "Map"]} flush>
      <div className="dr">
        <aside className="dr-side" aria-label="Map layers">
          <div><h1 className="nx-h1">Map</h1><p className="dr-hide-s">{name}&apos;s animals, where each was last recorded.</p></div>
          <label className="sg-search"><Search size={14} aria-hidden /><span className="sg-sr">Search animals or areas</span><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, code or area" /></label>
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend><h2>Show only</h2></legend>
            <div className="dr-layers">
              <label className="dr-layer"><input type="checkbox" checked={needs} onChange={(e) => setNeeds(e.target.checked)} />Needs help</label>
              <label className="dr-layer"><input type="checkbox" checked={ster} onChange={(e) => setSter(e.target.checked)} />Not sterilised</label>
              <label className="dr-layer"><input type="checkbox" checked={vacc} onChange={(e) => setVacc(e.target.checked)} />Not vaccinated</label>
            </div>
          </fieldset>
          <div className="dr-hide-s"><h2>Legend</h2><ul className="dr-legend"><li><i style={{ background: "#2457ce" }} />One recorded animal</li><li><i style={{ background: "#f05b40" }} />Needs help</li><li><i style={{ background: "#fff", boxShadow: "inset 0 0 0 2px #2457ce" }} />Several close together</li></ul></div>
          <p className="dr-hide-s">A dot is a last recorded position, not a census. An animal with no recorded position is not drawn, and an area with no dots may simply not have been visited.</p>
          <nav className="dr-links dr-hide-s" aria-label="Related"><Link href="/ngo/animals">The same animals as a table<ArrowUpRight size={12} aria-hidden /></Link><Link href="/sangam?type=animal">Animal records in Sangam<ArrowUpRight size={12} aria-hidden /></Link></nav>
        </aside>
        <div className="dr-map"><AnimalMap ngoId={ngoId} query={{ search: asked, zone: null, needs: needs ? true : null, ster: ster ? "not_sterilised" : null, vacc: vacc ? "not_vaccinated" : null }} /></div>
      </div>
    </Shell>
  );
}
