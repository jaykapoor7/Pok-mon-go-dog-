# Research workspace: audit of every method

22 December 2026. **No method here has been validated in the field.** What follows is whether each is the right formula, correctly
computed, and how often it is right on simulated programmes where the answer is known.

Reproduce it: `node --import tsx scripts/research-evaluate.ts` (about a minute) writes `src/research/evaluation.json`, which the Methods
page, the findings and Kaju all read. 300 seeded programmes in each of three settings: dogs equally easy to see; differing as in the
demonstration ("usual"); differing twice as much.

## What was wrong, and is fixed

| Found | Effect | Fix |
|---|---|---|
| Programme coverage pooled every sighting, so an area counted by how hard it was surveyed, not by its dogs, and it used surveys the workspace itself calls too small | Its 95% range held the truth about 73% of the time in the usual setting and 85% with dogs equally easy to see | Areas with a usable survey, weighted by estimated dogs. The range now holds 95% when dogs are equally easy to see, 86% in the usual setting |
| The programme total of dogs included surveys called too small to use | 89% usual, 92% equal | Usable areas only: 95% when equally easy to see, 87% usual |
| "Doses against estimated dogs" was offered as a second opinion on coverage | It is nearly the same sum rearranged, so agreement proved nothing | Removed |
| Scenarios varied the number of dogs but left coverage unchanged | With more dogs, the same doses cover a smaller share; plans looked safer than they were | Doses already given are held fixed; coverage moves |
| The coverage model asked whether an area reached "the coverage that stops rabies spreading" | A claim about transmission, which nothing here models | Reworded to "its vaccination target" |

Headline figures therefore changed on the same data: dogs 3,048 in 15 areas is now 2,563 (2,452 to 2,750) in 11; coverage 49.4% is now 50.5%
(47.4% to 53.5%). The true values for those 11 areas are 2,782 and 46.9%: **both lie just outside their ranges**, in the direction the
bias below predicts. The workspace shows this instead of hiding it.

## Status of each method

"Held" is how often a 95% range contained the truth.

| Method | Formula | Equal | Usual | Twice | Status |
|---|---|---|---|---|---|
| Dogs in one area: Chapman, with Chao's log interval | Correct; worked by hand in the tests | held 95.1% | 93.5% | 72.7% | Use with care |
| Dogs in the programme: sum, variances added | Correct if area errors are independent. A bias shared by areas is not in it | held 94.7%, bias 0.1% | 86.7%, −2.9% | 5.3%, −9.5% | Use with care; likely low |
| Coverage in one area: Wilson | Correct; worked by hand. Cautious in small areas because a large share of the dogs is seen | held 98.1% | 97.7% | 84.1% | Use with care |
| Area verdict: whole range on one side of the target | Rule. Wrong when it does decide: | 0.1% | 0.3% | 2.9% | The most dependable output here |
| Coverage in the programme: weighted by dogs | Correct as above | held 95.0%, bias −0.5 points | 86.0%, +1.5 | 3.3%, +6.1 | Use with care; likely high |
| Bite hotspots: Getis-Ord Gi*, Benjamini-Hochberg | Correct. Tests counts, not rates | | 79.5% of marked squares were truly raised | | Use with care |
| Groups of records: DBSCAN | Correct. Its two settings are chosen by hand | | | | Nothing to estimate |
| Bite forecast: Holt's linear trend | Correct, with rolling back-tests. Too few months for seasons | | error 16.7 a month against 15.1 for repeating the last; better in 27.3% | | Do not rely on it |
| Team-day plan: two passes | Adds up exactly. Treats the estimate as the truth | 85.6% of areas planned to reach 70% did | 78.8% | 59.8% | Plan to 75%: 91.8% |
| Possible duplicates: weighted traits | A rule with hand-set weights, not a trained model | | 40.6% of pairs right, 96.9% of real ones found | | Use with care |
| Attention, completeness, import, Kaju | Written rules and counting | | | | Nothing to estimate |
| Rabies transmission | **Does not exist** | | | | None |

## What a real survey would have to settle first

1. **Equal sightability.** The assumption everything rests on, and one survey pass cannot test it. A second pass on another day can begin to.
2. **Lost marks.** If paint or collars fade before the survey, coverage reads low and dog numbers high, the opposite of the bias above. The simulation has no mark loss.
3. **Dogs moving between areas,** and dogs seen in groups. Neither is simulated; both make the ranges too narrow.
4. **Puppies and confined dogs.** A street survey does not see them.

The checks share the simulator's assumptions, so passing them shows a method is computed properly, not that it is right about a street.

## Other work

Found by web search on 22 December 2026 and read only in search summaries, because the papers could not be opened from the build
environment. **Check the originals before quoting them.**

- [Sambo and others, 2017](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5348529/) compared transects after vaccination with other ways of measuring coverage in Tanzania.
- [A Tanzanian study of clinics with incentives](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4669116/) is summarised as finding that transects somewhat overstated coverage and household surveys understated it: the same direction as here.
- The 70% target is a campaign convention. Reviews describe it as leaving room for turnover above a critical level of roughly 25% to 40%. It is not worked out here.
