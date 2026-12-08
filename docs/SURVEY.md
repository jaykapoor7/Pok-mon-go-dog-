# The survey site (`MARKETING_EXPERIENCE=survey`)

The public website rebuilt around the four platforms. It ships only when the build is given `MARKETING_EXPERIENCE=survey`
(`next.config.mjs`); production and demo stay on `legacy` until that value is changed. Nothing in the signed-in app is touched.

- **Code:** `src/survey/`. Homepage `Home.tsx`; platform pages `PlatformPage.tsx` (`/platforms/[slug]`, `/platform`, `/ai`); all platform names, lines and stages in `platforms.ts`.
- **Switch points:** `src/app/page.tsx`, `src/app/platform/page.tsx`, `src/app/ai/page.tsx`, `src/app/platforms/[slug]/page.tsx`, `src/components/site/SiteHeader.tsx`, `SiteFooter.tsx`, `src/sp4/site/kit.tsx`, `ProductPage.tsx`.
- **Art:** every picture is painted by code in `scripts/survey-art` (no image model, no third-party artwork) into `public/survey/art`. The ward is illustrative and labelled so.
- **Type:** Newsreader, Hanken Grotesk and DM Mono, scoped to `.sy`. This departs from DESIGN.md's single-face rule on purpose, for the public site only.
- **Motion:** one arrival in the hero; scroll-linked sheets; everything shows its finished state under reduced motion.
- **Inner pages** keep their existing copy and markup with the survey palette and faces (`kit.css`). Their words still describe the current product and have not been rewritten for the four platforms.
- **Stages** on the site come from `platforms.ts` and should be reviewed by the owner before launch.
