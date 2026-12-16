"use client";

/* Applications: six real landscapes, each where one kind of animal health
   work happens, side by side like samples on a tray. Choosing one opens it:
   its mapped features register over the image, and its problem and what
   Junewell does there are set out below. Imagery: Copernicus Sentinel-2;
   features: OpenStreetMap (scripts/exhibit/places.py). */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type Place = { id: string; name: string; place: string; features: string; unit: string; problem: string; does: string; live?: boolean };

const PLACES: Place[] = [
  { id: "bovine", name: "Dairy and cattle", place: "Anand, Gujarat", features: "Villages and roads", unit: "Herds", problem: "Foot-and-mouth disease, brucellosis and mastitis cost herds their milk, and are reported late if at all.", does: "Herd records joined with clinic, laboratory and milk collection data. Risk by village. Vaccination planned and verified." },
  { id: "poultry", name: "Poultry", place: "Namakkal, Tamil Nadu", features: "Villages and roads", unit: "Flocks", problem: "Avian influenza spreads between farms and wild birds, often before it is reported.", does: "Mortality and production compared across flocks. Movements and biosecurity linked. Early warning by district." },
  { id: "aquatic", name: "Aquaculture", place: "Kolleru, Andhra Pradesh", features: "Water bodies and villages", unit: "Ponds", problem: "Disease in ponds shows first in water quality and feeding, and only later in deaths.", does: "Water quality and stocking records joined to health events. Risk by pond and by season." },
  { id: "canine", name: "Dogs and rabies", place: "Coimbatore, Tamil Nadu", features: "Roads", unit: "Individual animals", problem: "Rabies kills about 59,000 people a year, most after dog bites, and vaccination coverage is rarely measured.", does: "Individual dogs, vaccinations, sterilisations and bites recorded by place. Coverage and gaps by area. Programmes verified.", live: true },
  { id: "ruminant", name: "Sheep, goats and camels", place: "Jaisalmer, Rajasthan", features: "Villages and roads", unit: "Flocks on the move", problem: "Peste des petits ruminants and goat pox travel with flocks across districts.", does: "Flock movements, vaccination and outbreaks on one map. Campaigns aimed where coverage is lowest." },
  { id: "wildlife", name: "Wildlife and livestock", place: "Kaziranga, Assam", features: "Rivers and villages", unit: "Populations and habitats", problem: "Most emerging diseases begin in animals, and wildlife is where observation is thinnest.", does: "Wildlife sightings and habitat joined with livestock and human health records where they meet." },
];

export function Places() {
  const [k, setK] = useState(3);
  const row = useRef<HTMLUListElement>(null);
  const p = PLACES[k];
  // On a phone the row scrolls sideways: start with the chosen landscape in view.
  useEffect(() => {
    const r = row.current, li = r?.children[3] as HTMLElement | undefined;
    if (r && li && r.scrollWidth > r.clientWidth) r.scrollLeft = li.offsetLeft - (r.clientWidth - li.clientWidth) / 2;
  }, []);
  return (
    <section className="ex-pl" aria-labelledby="ex-pl-h">
      <div className="ex-pl-head">
        <h2 id="ex-pl-h">The same system, wherever animals and people meet.</h2>
        <p>Each landscape keeps different animals in different units: a herd, a flock, a pond, a single dog. Junewell is built to record each of them the same way.</p>
      </div>
      <ul ref={row} className="ex-pl-row">
        {PLACES.map((x, i) => (
          <li key={x.id} className={i === k ? "is-on" : undefined}>
            <button type="button" aria-pressed={i === k} onClick={() => setK(i)}>
              <span className="ex-pl-lens">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/exhibit/places/${x.id}.webp`} alt="" loading="lazy" decoding="async" width={640} height={640} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="ex-pl-over" src={`/exhibit/places/${x.id}-over.webp`} alt="" loading="lazy" decoding="async" width={640} height={640} />
              </span>
              <b>{x.name}</b>
              <small className={x.live ? "is-live" : undefined}>{x.live ? "In use" : "Prospective"}</small>
            </button>
          </li>
        ))}
      </ul>
      <div className="ex-pl-detail" aria-live="polite">
        <div>
          <h3>{p.name}</h3>
          <p className="ex-pl-where">{p.place}. Copernicus Sentinel-2 imagery; {p.features.toLowerCase()} © OpenStreetMap contributors.</p>
          <p className="ex-pl-unit">Unit of record: {p.unit.toLowerCase()}</p>
        </div>
        <div>
          <h4>The problem</h4>
          <p>{p.problem}</p>
        </div>
        <div>
          <h4>{p.live ? "With Junewell today" : "What Junewell would do"}</h4>
          <p>{p.does}</p>
          {p.live && <Link className="ex-link" href="/our-work">Our work in canine health</Link>}
        </div>
      </div>
    </section>
  );
}
