# Production health probe

`.github/workflows` runs `scripts/ops/probe-health.mjs` every hour against `https://www.straypaw.org/api/health?deep=1`.

| Exit code | Meaning |
|---|---|
| 0 | The site and its database both answered that they are well |
| 1 | The site answered that something is wrong, or did not answer |
| 2 | The address given to the probe is not a deep health address |
| 3 | Cloudflare answered in the site's place, so nothing is known about the site |

## Why it has failed since at least 3 December 2026

Every run from GitHub received a web page instead of the health answer, while the same probe passed from elsewhere at the same
time. The old message ("Unexpected token '<'") could not say who sent the page. The probe now prints the status, the page title and
Cloudflare's own marks. A bot check on GitHub's addresses is the likely cause; the first run with the new probe confirms or rules it out.

The probe does not try another address: the project's `vercel.app` address redirects to the same Cloudflare-fronted site.

## If the exit code is 3

In Cloudflare, for `straypaw.org`: Security, then WAF, then Custom rules, then Create rule.

- When: `URI Path equals /api/health` and `Request Method equals GET`
- Then: Skip, with "All remaining custom rules", "Super Bot Fight Mode rules" and "Managed rules" selected.
- Free plans cannot skip plain Bot Fight Mode with a rule. If that is what is on, either turn it off or use an outside monitor.

Only this address is opened. It returns the status, the version and whether the database answered, and holds no private data.
