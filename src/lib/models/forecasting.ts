import type { Issue, ModelSpec } from "./types";
import { isCount, round, zFor } from "./stats";

/* Forecasting: exponential smoothing with a linear trend (Holt) and,
   when a season length is given, additive seasonality (Holt-Winters).
   Written in the error-correction (state space) form of Hyndman et al.,
   which gives closed-form prediction intervals. Every run also carries a
   rolling-origin backtest, so the forecast arrives with a measured error. */

export type ForecastIn = { series: number[]; horizon?: number; period?: number; level?: number };
export type ForecastPoint = { step: number; mean: number; lower: number; upper: number };
export type Backtest = {
  /** Forecast origins used, each refitted on the data before it. */
  origins: number;
  /** Steps ahead scored at each origin. */
  horizon: number;
  mae: number;
  /** Mean absolute percentage error; null when the series contains a zero. */
  mape: number | null;
  /** MAE of the naive forecast over the same origins: last value, or the value one season earlier. */
  naiveMae: number;
};
export type ForecastOut = {
  method: "holt" | "holt-winters-additive";
  /** One-step-ahead fitted values, aligned with the series. */
  fitted: number[];
  forecast: ForecastPoint[];
  /** Smoothing parameters chosen by least one-step squared error. gamma is null without a season. */
  params: { alpha: number; beta: number; gamma: number | null };
  /** Standard deviation of the one-step errors. */
  sigma: number;
  period: number; level: number;
  backtest: Backtest | null;
};

type Fit = { alpha: number; beta: number; gamma: number; sse: number; level: number; trend: number; season: number[]; fitted: number[] };

/** One pass of the recursions for given parameters. beta and gamma are in error-correction form. */
function pass(y: number[], m: number, alpha: number, beta: number, gamma: number, keep: boolean): Fit {
  const n = y.length;
  let l: number, b: number; const s: number[] = [];
  if (m > 1) {
    const first = y.slice(0, m).reduce((a, v) => a + v, 0) / m, second = y.slice(m, 2 * m).reduce((a, v) => a + v, 0) / m;
    b = (second - first) / m;
    l = first - b * ((m - 1) / 2 + 1);
    let mean = 0;
    for (let j = 0; j < m; j++) { s.push(y[j] - (l + b * (j + 1))); mean += s[j] / m; }
    for (let j = 0; j < m; j++) s[j] -= mean;
    l += mean;
  } else {
    // Least-squares line through the first points gives the starting level and trend.
    const k = Math.min(n, 10), xm = (k - 1) / 2, ym = y.slice(0, k).reduce((a, v) => a + v, 0) / k;
    let sxy = 0, sxx = 0;
    for (let i = 0; i < k; i++) { sxy += (i - xm) * (y[i] - ym); sxx += (i - xm) ** 2; }
    b = sxx ? sxy / sxx : 0;
    l = ym - b * xm - b;
  }
  let sse = 0; const fitted: number[] = keep ? new Array(n) : [];
  for (let t = 0; t < n; t++) {
    const sj = m > 1 ? s[t % m] : 0;
    const f = l + b + sj, e = y[t] - f;
    if (keep) fitted[t] = f;
    sse += e * e;
    l = l + b + alpha * e;
    b = b + beta * e;
    if (m > 1) s[t % m] = sj + gamma * e;
  }
  return { alpha, beta, gamma, sse, level: l, trend: b, season: s, fitted };
}

const A = [0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
const B = [0.01, 0.05, 0.1, 0.2, 0.3, 0.5];        // beta* of Holt's form; beta = alpha * beta*
const G = [0.05, 0.1, 0.2, 0.3, 0.5, 0.7];

/** Grid search for the parameters with the least one-step squared error. Deterministic. */
function fit(y: number[], m: number): Fit {
  let best: Fit | null = null;
  for (const a of A) for (const bs of B) for (const g of m > 1 ? G : [0]) {
    if (m > 1 && g > 1 - a) continue;               // the admissible region for the seasonal parameter
    const f = pass(y, m, a, a * bs, g, false);
    if (!best || f.sse < best.sse) best = f;
  }
  return pass(y, m, best!.alpha, best!.beta, best!.gamma, true);
}

const ahead = (f: Fit, m: number, n: number, h: number) => f.level + h * f.trend + (m > 1 ? f.season[(n + h - 1) % m] : 0);

export function forecast({ series: y, horizon, period = 0, level = 0.95 }: ForecastIn): ForecastOut {
  const n = y.length, m = period > 1 ? period : 1;
  const H = horizon ?? (m > 1 ? m : Math.min(12, Math.max(1, Math.floor(n / 3))));
  const f = fit(y, m);
  // The first season is fitted exactly by the starting seasonal terms, so its errors are left out of sigma.
  const from = m > 1 ? m : 0;
  let sse = 0;
  for (let t = from; t < n; t++) sse += (y[t] - f.fitted[t]) ** 2;
  const sigma = Math.sqrt(sse / Math.max(1, n - from - (m > 1 ? 3 : 2)));
  const z = zFor(level);
  const out: ForecastPoint[] = [];
  for (let h = 1; h <= H; h++) {
    // Forecast variance for the additive error models (Hyndman, Koehler, Ord and Snyder 2008, table 6.1).
    const k = m > 1 ? Math.floor((h - 1) / m) : 0;
    const v = 1 + (h - 1) * (f.alpha ** 2 + f.alpha * f.beta * h + (f.beta ** 2 * h * (2 * h - 1)) / 6)
      + (m > 1 ? f.gamma * k * (2 * f.alpha + f.gamma + f.beta * m * (k + 1)) : 0);
    const mean = ahead(f, m, n, h), half = z * sigma * Math.sqrt(v);
    out.push({ step: h, mean: round(mean, 3), lower: round(mean - half, 3), upper: round(mean + half, 3) });
  }
  return {
    method: m > 1 ? "holt-winters-additive" : "holt", fitted: f.fitted.map((v) => round(v, 3)), forecast: out,
    params: { alpha: f.alpha, beta: round(f.beta, 4), gamma: m > 1 ? f.gamma : null }, sigma: round(sigma, 3), period: m > 1 ? m : 0, level,
    backtest: backtest(y, m, Math.min(H, m > 1 ? m : 4)),
  };
}

/** Rolling-origin evaluation: refit on the data up to each origin, forecast h steps, score against what followed. */
export function backtest(y: number[], m: number, h: number): Backtest | null {
  const n = y.length, minTrain = Math.max(m > 1 ? 2 * m + 2 : 6, Math.ceil(n * 0.5));
  const last = n - h;
  if (last < minTrain) return null;
  const stride = Math.max(1, Math.ceil((last - minTrain + 1) / 24));
  let abs = 0, pct = 0, naive = 0, count = 0, origins = 0;
  const zero = y.some((v) => v === 0);
  for (let o = minTrain; o <= last; o += stride) {
    const train = y.slice(0, o), f = fit(train, m);
    origins++;
    for (let s = 1; s <= h; s++) {
      const actual = y[o + s - 1], e = actual - ahead(f, m, o, s);
      abs += Math.abs(e);
      if (!zero) pct += Math.abs(e / actual);
      naive += Math.abs(actual - (m > 1 ? train[o - m + ((s - 1) % m)] : train[o - 1]));
      count++;
    }
  }
  return { origins, horizon: h, mae: round(abs / count, 3), mape: zero ? null : round(pct / count, 4), naiveMae: round(naive / count, 3) };
}

function validate(i: ForecastIn): Issue[] {
  if (!Array.isArray(i.series) || i.series.length < 6) return [{ field: "series", message: "Enter at least six values, in time order.", severity: "error" }];
  const out: Issue[] = [];
  if (i.series.some((v) => typeof v !== "number" || !Number.isFinite(v))) out.push({ field: "series", message: "Every value must be a number.", severity: "error" });
  if (i.series.length > 2000) out.push({ field: "series", message: "This page takes up to 2,000 values.", severity: "error" });
  const m = i.period ?? 0;
  if (i.period !== undefined && !(isCount(i.period) && i.period !== 1 && i.period <= 366)) out.push({ field: "period", message: "The season length is a whole number of steps, such as 12 for monthly data with a yearly cycle, or 0 for none.", severity: "error" });
  else if (m > 1 && i.series.length < 2 * m) out.push({ field: "period", message: `A season of ${m} steps needs at least ${2 * m} values, two full seasons.`, severity: "error" });
  if (i.horizon !== undefined && !(isCount(i.horizon) && i.horizon >= 1 && i.horizon <= 120)) out.push({ field: "horizon", message: "The horizon is a whole number of steps from 1 to 120.", severity: "error" });
  if (i.level !== undefined && !(i.level >= 0.5 && i.level < 1)) out.push({ field: "level", message: "The confidence level is between 0.5 and 1, such as 0.95.", severity: "error" });
  if (!out.length) {
    if (m > 1 && i.series.length < 3 * m) out.push({ field: "series", message: "With fewer than three full seasons the seasonal pattern rests on little data.", severity: "warning" });
    if ((i.horizon ?? 0) > i.series.length / 2) out.push({ field: "horizon", message: "The horizon is more than half the length of the history; the interval will be very wide.", severity: "warning" });
  }
  return out;
}

export const FORECAST: ModelSpec<ForecastIn, ForecastOut> = {
  id: "holt-winters",
  name: "Exponential smoothing forecast",
  question: "What will this series be over the next steps, and how far off has this method been on its own history?",
  summary: "Fits level, trend and optional additive seasonality by exponential smoothing, forecasts ahead with prediction intervals, and reports MAE and MAPE from a rolling-origin backtest beside a naive forecast.",
  kind: "forecasting",
  family: "forecasting",
  runtime: { kind: "typescript" },
  stage: "available",
  domains: ["Demand and workload", "Sample and case volumes", "Stock and supply", "Any regularly spaced series"],
  method: { name: "Holt's linear trend and additive Holt-Winters in error-correction form; analytic prediction intervals; rolling-origin evaluation", reference: "Holt 1957 (reprinted 2004, Int. J. Forecasting 20:5-10); Winters 1960, Management Science 6:324-342; Hyndman, Koehler, Ord and Snyder 2008, Forecasting with Exponential Smoothing; Tashman 2000, Int. J. Forecasting 16:437-450" },
  inputs: [
    { key: "series", label: "Series", type: "series", help: "Values in time order, evenly spaced, separated by commas, spaces or new lines." },
    { key: "period", label: "Season length", type: "count", optional: true, help: "Steps in one cycle, such as 12 for monthly data or 7 for daily. Empty or 0 fits a trend only." },
    { key: "horizon", label: "Steps to forecast", type: "count", optional: true, help: "One season, or up to 12 steps, unless set." },
    { key: "level", label: "Interval level", type: "proportion", optional: true, min: 0.5, max: 0.99 },
  ],
  outputs: [
    { key: "forecast", label: "Forecast with lower and upper bounds", type: "table" },
    { key: "fitted", label: "One-step fitted values", type: "series" },
    { key: "params", label: "Smoothing parameters", type: "text" },
    { key: "sigma", label: "One-step error standard deviation", type: "number" },
    { key: "backtest", label: "Backtest: MAE, MAPE and naive MAE", type: "text" },
  ],
  assumptions: [
    "Observations are evenly spaced with no gaps.",
    "The trend and the seasonal pattern seen in the history continue through the forecast horizon.",
    "Seasonal swings are roughly constant in size (additive). A series whose swings grow with its level should be log-transformed first.",
    "One-step errors are independent with constant variance and close to normal; the intervals rest on this.",
  ],
  limits: [
    "The method knows only the series itself. Known future events, such as a campaign, a closure or a policy change, are outside it.",
    "Intervals cover uncertainty in future errors, and leave out uncertainty in the fitted parameters, so they are somewhat narrow on short series.",
    "The linear trend is extrapolated without damping and becomes unreliable over long horizons.",
  ],
  versions: [{ version: "1.0.0", date: "2026-12-11", note: "First release." }],
  contributor: { name: "Junewell", kind: "junewell", licence: "Apache-2.0" },
  connects: { kaju: "forecast_series" },
  example: { period: 12, horizon: 12, series: [
    404, 368, 401, 446, 501, 548, 593, 556, 513, 469, 461, 424,
    448, 437, 486, 481, 550, 552, 623, 598, 547, 507, 441, 451,
    470, 437, 503, 524, 549, 600, 628, 599, 601, 507, 508, 467,
    476, 478, 501, 534, 591, 596, 652, 647, 572, 539, 526, 524,
  ] },
  validate,
  run: forecast,
};
