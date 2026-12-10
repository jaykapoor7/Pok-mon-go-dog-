# The Model Library

Every model Junewell runs or describes lives in `src/lib/models/registry.ts` and follows one contract, `ModelSpec` in `src/lib/models/types.ts`.

## What a model declares

| Field | Meaning |
|---|---|
| `id`, `name` | Stable id and a plain name |
| `question` | The real-world question it answers, as a person would ask it |
| `kind` | statistical, machine-learning, forecasting, geospatial, simulation or optimisation |
| `runtime` | typescript, python, r, container or service |
| `stage` | in-use (live workspaces), available (runs on your data), research, planned |
| `inputs`, `outputs` | Typed fields; tables declare their columns |
| `assumptions`, `limits` | Stated in plain words, shown beside every result |
| `method` | Name and reference |
| `versions` | Every release with a date and note |
| `contributor` | Who wrote it and its licence |
| `connects.kaju` | The read-only Kaju tool name |
| `connects.chakra` | The workflow its result can draft, if any |
| `example` | A sample input that shows it working; never presented as real data |
| `validate`, `run` | Validation, and for TypeScript models a pure, deterministic run |

Evaluations are computed by `scripts/models-evaluate.ts` and stored in `src/lib/models/evaluations.json`. Each metric says what it was measured on.

## Running a model

```ts
import { getModel, runModel } from "@/lib/models/registry";
const result = runModel(getModel("vaccination-coverage")!, { areas: [{ area: "Ward 12", seen: 186, marked: 150 }] });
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
