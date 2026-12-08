# StrayPaw agent workflow

> **Name note (December 2026):** the company and product are now **Junewell** (Junewell Technologies Private Limited), formerly StrayPaw. Displayed text says Junewell. "StrayPaw" below, and in identifiers, domains, env vars (`STRAYPAW_*`), database columns, record prefixes (`SP-…`) and file names, is the earlier name for the same product and is kept on purpose.

Before designing, editing, reviewing, or testing StrayPaw:
1. Read `DESIGN.md`, relevant `docs/ARCHITECTURE.md` and `docs/AGENT-SKILLS.md`.
2. Use `.agents/skills/straypaw-skill-issue-workflow/SKILL.md` for skill selection. Claude Code can also use its equivalent in `.claude/skills/`.
3. Select installed skills by task, not every skill for every task.
   - Marketing page and frontend: `frontend-design`, `ui-ux-pro-max`, and `taste-skill` (if supporting libraries present).
   - Next.js performance: `react-best-practices`.
   - Accessibility: `wcag-audit-patterns` and `web-design-guidelines`.
   - UX QA: `agent-browser` (requires CLI and browser availability).
   - Videos: `remotion-best-practices` (only in Remotion projects).
4. Existing StrayPaw requirements outrank general skill suggestions. Preserve real data, geographic continuity, attribution, privacy/RLS, visual identity, existing working flows, and locked copy.
5. Do not make production changes merely because a skill recommends them. Run applicable checks and explain unverified findings.

## State machines

Package and case-stage moves are defined once in `src/lib/machines/` (see `docs/STATE-MACHINES.md`). Read those tables instead of re-deriving statuses; the database stays the authority.
