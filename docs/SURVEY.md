# The survey site (`MARKETING_EXPERIENCE=survey`)

The public website rebuilt around the four platforms. It ships only when the build is given `MARKETING_EXPERIENCE=survey`
(`next.config.mjs`); production and demo stay on `legacy` until that value is changed. Nothing in the signed-in app is touched.

- **Code:** `src/survey/`. Homepage `Home.tsx`; platform pages `PlatformPage.tsx` (`/platforms/[slug]`, `/platform`, `/ai`); all platform names, lines and stages in `platforms.ts`.
- **Switch points:** `src/app/page.tsx`, `src/app/platform/page.tsx`, `src/app/ai/page.tsx`, `src/app/platforms/[slug]/page.tsx`, `src/components/site/SiteHeader.tsx`, `SiteFooter.tsx`, `src/sp4/site/kit.tsx`, `ProductPage.tsx`.
- **Art:** every picture is painted by code in `scripts/survey-art` (no image model, no third-party artwork) into `public/survey/art`. The ward is illustrative and labelled so.
- **Type:** Newsreader, Hanken Grotesk and DM Mono, scoped to `.sy`. This departs from DESIGN.md's single-face rule on purpose, for the public site only.
- **Motion:** one arrival in the hero; scroll-linked sheets; everything shows its finished state under reduced motion.
- **Inner pages:** rebuilt in `src/survey/pages/` (one stylesheet, `pages.css`; shared parts in `parts.tsx`). Technology `/platform`, Government `/for-governments`, Public health `/for-hospitals`, Animal population `/abc-operations`, Procurement `/solutions/procurement` (survey only), Research `/research`, NGOs `/for-ngos`, Developers `/developers` (survey only; `/docs` stays the product guide), Data governance and security `/data-governance` (`/security` redirects to it), Company `/our-story`, Contact `/demo` and `/contact` (the existing forms, unchanged). Each route keeps its legacy body for other builds. Solutions and the header menus are read from `platforms.ts` and `nav.ts`.
- **Other public pages** (pricing, blog, roadmap, customers, the team pages and the rest) still wear only the `kit.css` skin and are linked from the footer or not at all.
- **Stages** on the site come from `platforms.ts` and should be reviewed by the owner before launch.
