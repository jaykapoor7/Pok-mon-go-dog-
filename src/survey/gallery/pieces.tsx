"use client";

/* The gallery's pieces: what each is called, what it shows and how it
   was computed, which sample it reads and which model it runs. A model
   piece appears only when its model is in the registry and runs here. */

import type { ReactNode } from "react";
import { AirBandChart, ColdChainChart, LabCohortChart } from "./charts";
import { ClinicMap, HOTSPOT_MODEL, RequestMap } from "./maps";
import { CoverageForest, FORECAST_MODEL, ForecastChart, LOCATE_MODEL, LocatePlan, SHARE_MODEL } from "./models";
import { TableFig } from "./TableFig";
import { sample } from "./samples";

export type Kind = "dataset" | "map" | "analysis" | "model";
export const KIND_WORD: Record<Kind, string> = { dataset: "Dataset", map: "Map", analysis: "Analysis", model: "Model" };
export const KINDS: [Kind, string][] = [["dataset", "Datasets"], ["map", "Maps"], ["analysis", "Analyses"], ["model", "Models"]];

export type Piece = {
  id: string;
  kind: Kind;
  domain: string;
  title: string;
  words: ReactNode;
  sample: string;
  model?: string | null;
  /** How the piece is composed on a wide screen, and what it is drawn on. */
  layout: "wide" | "side" | "flip";
  surface: "frame" | "open" | "night";
  accent: string;
  figure: () => ReactNode;
};

const ALL: (Piece | null)[] = [
  {
    id: "clinic-travel-time", kind: "map", domain: "Health services", title: "Clinic catchments and travel time", sample: "clinic-catchments",
    words: "Each of 420 settlements is joined to the nearest of seven clinics and coloured by the time it takes to get there. Travel time is the straight-line distance lengthened by 30% for the road network, at 30 km/h.",
    layout: "wide", surface: "frame", accent: "#007c78", figure: () => <ClinicMap />,
  },
  {
    id: "cold-chain-excursions", kind: "analysis", domain: "Cold chain", title: "Cold chain temperature excursions", sample: "cold-chain-logs",
    words: "Hourly temperature from eight vaccine refrigerators over fourteen days, drawn against the 2 to 8 °C storage range. An excursion is any run of consecutive readings outside the range, and each refrigerator is labelled with its total hours out.",
    layout: "side", surface: "night", accent: "#ff8a70", figure: () => <ColdChainChart />,
  },
  {
    id: "lab-sample-register", kind: "dataset", domain: "Laboratory", title: "Laboratory sample register", sample: "lab-sample-register",
    words: "Nine hundred samples tracked from receipt to report across three laboratories. The schema lists every column with its type and a summary computed from the rows, and any column header sorts the table.",
    layout: "wide", surface: "frame", accent: "#314b84", figure: () => <TableFig sample={sample("lab-sample-register")} />,
  },
  FORECAST_MODEL ? {
    id: "service-request-forecast", kind: "model", domain: "Municipal services", title: "Forecast of daily service requests", sample: "service-requests", model: FORECAST_MODEL,
    words: "Requests opened per day over twelve weeks, and the days that follow. Holt-Winters exponential smoothing fits a level, a trend and a weekly pattern to the series, and the shaded band is its 95% prediction interval.",
    layout: "flip", surface: "open", accent: "#0756d6", figure: () => <ForecastChart />,
  } : null,
  {
    id: "service-requests-map", kind: "map", domain: "Municipal services", title: "Service requests by ward", sample: "service-requests", model: HOTSPOT_MODEL,
    words: HOTSPOT_MODEL
      ? "2,262 requests placed where they were raised and coloured by category. The density layer counts requests in 450 m grid cells, and the hot spot layer outlines the cells where the Getis-Ord Gi* statistic finds more requests than their surroundings explain."
      : "2,262 requests placed where they were raised and coloured by category. The density layer counts requests in 450 m grid cells.",
    layout: "side", surface: "frame", accent: "#6b4fbb", figure: () => <RequestMap />,
  },
  {
    id: "air-quality-by-site", kind: "analysis", domain: "Environment", title: "PM2.5 at roadside and background sites", sample: "air-quality-sensors",
    words: "Daily mean PM2.5 for twelve roadside and twelve background sensors over ninety days. Each band is a 95% Student's t interval across the sensors in the group, so the gap between the bands is the difference the network can resolve.",
    layout: "wide", surface: "open", accent: "#b7791f", figure: () => <AirBandChart />,
  },
  SHARE_MODEL ? {
    id: "herd-vaccination-coverage", kind: "model", domain: "Animal health", title: "Vaccination coverage by village", sample: "herd-health-visits", model: SHARE_MODEL,
    words: "The vaccinated share of animals examined in 640 herd visits, by village. The model returns a Wilson interval for each share and a verdict against the target, which you can move to see which villages change.",
    layout: "flip", surface: "frame", accent: "#007c78", figure: () => <CoverageForest />,
  } : null,
  LOCATE_MODEL ? {
    id: "clinic-site-selection", kind: "model", domain: "Health services", title: "Where to place clinics", sample: "clinic-catchments", model: LOCATE_MODEL,
    words: "A p-median model chooses sites from a grid of 108 candidates so that people travel the least in total. It adds sites greedily, then swaps any site for a better candidate until no swap helps, and every settlement is assigned to its nearest site.",
    layout: "wide", surface: "night", accent: "#7fd4c8", figure: () => <LocatePlan />,
  } : null,
  {
    id: "lab-turnaround", kind: "analysis", domain: "Laboratory", title: "Turnaround time by test", sample: "lab-sample-register",
    words: "Mean hours from receipt to report for four tests, compared across cohorts. Switch the comparison between priority and laboratory to see which difference is larger than its interval.",
    layout: "side", surface: "open", accent: "#314b84", figure: () => <LabCohortChart />,
  },
  {
    id: "cold-chain-logs", kind: "dataset", domain: "Cold chain", title: "Cold chain temperature logs", sample: "cold-chain-logs",
    words: "The 2,688 readings behind the excursion chart, one row per refrigerator per hour, with door-open minutes and the site's coordinates.",
    layout: "wide", surface: "frame", accent: "#00728c", figure: () => <TableFig sample={sample("cold-chain-logs")} pageSize={10} />,
  },
];

export const PIECES: Piece[] = ALL.filter((p): p is Piece => p !== null);
export const DOMAINS = [...new Set(PIECES.map((p) => p.domain))];
