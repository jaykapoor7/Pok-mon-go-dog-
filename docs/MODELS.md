# The Model Library

Every model Junewell runs or describes lives in `src/lib/models/registry.ts` and follows one contract, `ModelSpec` in `src/lib/models/types.ts`.

## What a model declares

| Field | Meaning |
|---|---|
| `id`, `name` | Stable id and a plain name |
| `question` | The real-world question it answers, as a person would ask it |
| `kind` | statistical, machine-learning, forecasting, geospatial, simulation or optimisation |
| `family` | Optional. The capability family the library groups by: spatial, estimation, clustering, forecasting, optimisation or identity |
| `basedOn` | Optional. The id of the general model a domain preset calls |
| `appliedIn` | Optional. The field a preset is written for, for example "Animal health" |
| `runtime` | typescript, python, r, container or service |
| `stage` | in-use (live workspaces), available (runs on your data), research, planned |
| `inputs`, `outputs` | Typed fields; tables declare their columns. Field types include `series` (ordered numbers), `matrix` (rows of numbers) and `points` (x, y pairs), which the Studio form accepts as pasted text |
| `assumptions`, `limits` | Stated in plain words, shown beside every result |
| `method` | Name and reference |
| `versions` | Every release with a date and note |
| `contributor` | Who wrote it and its licence |
| `connects.kaju` | The read-only Kaju tool name |
| `connects.chakra` | The workflow its result can draft, if any |
| `example` | A sample input that shows it working; never presented as real data |
| `validate`, `run` | Validation, and for TypeScript models a pure, deterministic run |

Evaluations are computed by `scripts/models-evaluate.ts` (`npm run models:evaluate`, fixed seeds) and stored in `src/lib/models/evaluations.json`. Each metric says what it was measured on. Known-answer tests for every model are in `scripts/test-models.ts` (`npm run test:models`).

## Families and models

The library is organised by what a model computes. General models use neutral vocabulary (units, groups, sites) and neutral example data. `modelsIn(family)` lists a family; `presetsOf(id)` lists the presets built on a general model.

| Family | Id | Method | File |
|---|---|---|---|
| Spatial analysis | `hotspot-getis-ord` | Getis-Ord Gi* with binary contiguity weights, optional Benjamini-Hochberg correction | `spatial.ts` |
| Spatial analysis | `kernel-density` | Bivariate Gaussian kernel density, Scott's rule bandwidth | `spatial.ts` |
| Statistical estimation | `proportion-interval` | Wilson score interval and Beta(k + 1, n - k + 1) posterior against a target | `estimation.ts` |
| Statistical estimation | `abundance-capture-recapture` | Chapman's two-sample estimator, Chao's log-transformed interval | `estimation.ts` |
| Statistical estimation | `mean-interval` | Student's t interval and a seeded percentile bootstrap | `estimation.ts` |
| Clustering | `dbscan` | DBSCAN, Euclidean distance, noise labelled | `clustering.ts` |
| Clustering | `kmeans-silhouette` | Lloyd's algorithm, k-means++ seeding, ten starts, mean silhouette for k from 2 to 8 | `clustering.ts` |
| Forecasting | `holt-winters` | Holt's linear trend or additive Holt-Winters, analytic prediction intervals, rolling-origin backtest (MAE, MAPE, naive comparison) | `forecasting.ts` |
| Optimisation | `budget-allocation` | Two-pass greedy allocation of a whole-number budget to reach a target share | `optimisation.ts` |
| Optimisation | `facility-location-p-median` | Greedy addition with Teitz-Bart interchange for the p-median problem | `optimisation.ts` |

Presets applied in animal health, the first deployment. Their ids, Kaju tool names, input and output shapes and results are unchanged; they now call the general model for the arithmetic.

| Preset | Built on |
|---|---|
| `population-mark-resight` | `abundance-capture-recapture` |
| `vaccination-coverage` | `proportion-interval` |
| `intervention-planning` | `budget-allocation` |
| `reidentification-traits` | none (identity matching) |

`reidentification-photo` (identity matching) runs in the AnimalID service and `population-projection` (forecasting) is a specification without an implementation.

The two optimisation models and DBSCAN's parameter choice are heuristics; the evaluation publishes how often each matched an exhaustive optimum or recovered planted structure. The abundance evaluation includes a run with unequal catchability, where the estimate is biased low and the interval under-covers.

Every runnable model is registered as a read-only Kaju tool automatically (`MODEL_TOOL_DEFS` in `src/sp3/ai/tools.ts` maps the registry).

## Running a model

```ts
import { getModel, runModel } from "@/lib/models/registry";
const result = runModel(getModel("vaccination-coverage")!, { areas: [{ area: "Ward 12", seen: 186, marked: 150 }] });
```

```ts
runModel(getModel("holt-winters")!, { series: [112, 118, 132, 129, 121, 135, 148, 148], horizon: 4 });
```

Validation errors stop the run; warnings travel with the result. A model that is not TypeScript returns `ok: false` with the reason it cannot run here.

## Contributing a Python or R model (runner planned)

The runner will accept a folder with:

- `model.json`: the `ModelSpec` fields above, without `validate` and `run`.
- Python: `model.py` exposing `run(input: dict) -> dict`. R: `model.R` exposing `run(input)` returning a list.
- `requirements.txt` or `DESCRIPTION` with pinned versions.
- `evaluate.py` or `evaluate.R` that reproduces every metric in `model.json` from a fixed seed.
- `LICENSE`.

Before release a model is reviewed: its evaluation reproduces, its assumptions and limits are stated, and its outputs cannot act on records by themselves. The runner reuses the job queue pattern of the AnimalID worker (`services/animalid`, `animalid_jobs`).

## Rules

- A model computes and proposes. It never changes a record; Chakra turns a result into tasks only after a person approves.
- Results always travel with the model's version, assumptions and limits.
- Simulation results are labelled as simulation. Field accuracy is claimed only once measured on field data.
