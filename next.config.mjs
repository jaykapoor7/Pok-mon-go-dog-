/* ── Which public website StrayPaw shows: one value ─────────────────────

     MARKETING_EXPERIENCE=survey      "The ground truth" (src/survey): the
                                      painted ward, the survey rail, the new
                                      navigation and footer on every public
                                      page, and its own Kaju page at /ai
     MARKETING_EXPERIENCE=cinematic   "The whole world, connected" (src/cine):
                                      the landscape homepage, Meet Kaju at
                                      /kaju, the new navigation and footer
     MARKETING_EXPERIENCE=legacy      the public website exactly as it was
                                      (also when unset or unrecognised)

   To switch, or to roll back, set the value in the deployment's
   environment and redeploy: no code changes, nothing to restore. The
   authenticated application is the same in all three. The files that
   choose (src/app/page.tsx, src/app/ai/page.tsx, and the header and
   footer in src/components/site) compare this same value, which the build
   turns into a constant, so the experiences not shown, with their scripts
   and styles, are left out of the bundles. ────────────────────────────── */
import { publicVoicePage, voiceMode } from "./src/lib/kaju-voice/mode.mjs";

const MARKETING_EXPERIENCE = ["cinematic", "survey"].includes(process.env.MARKETING_EXPERIENCE ?? "") ? process.env.MARKETING_EXPERIENCE : "legacy";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  /* The four-platform frame of the signed-in app (src/nx/platforms.ts) ships with the Junewell public site, or
     alone with NEXT_PUBLIC_PLATFORMS=on. Without either the app's frame is exactly as it was. */
  env: { MARKETING_EXPERIENCE, NEXT_PUBLIC_PLATFORMS: process.env.NEXT_PUBLIC_PLATFORMS === "on" || MARKETING_EXPERIENCE === "survey" ? "on" : "" },
  /* Most pages are rendered per request, and with no client cache every
     Back and every return to a page waited on the server again. Thirty
     seconds is long enough for back-and-forth between screens and short
     enough that nothing a person just changed looks stale for long. */
  experimental: { staleTimes: { dynamic: 30, static: 180 } },
  /* Metadata goes in the <head> of the first response for every visitor,
     as it would for a crawler, instead of streaming in behind the page.
     The streamed form adds a Suspense boundary after every page body, and
     the one hydration mismatch traced on /partner/reports landed on it. */
  htmlLimitedBots: /.*/,
  // This checkout lives beneath a shared Codex workspace that also has a
  // lockfile. Explicitly anchoring file tracing here prevents Next from
  // treating the parent workspace as the application root during builds.
  outputFileTracingRoot: new URL(".", import.meta.url).pathname,
  images: {
    qualities: [75, 85, 90, 95],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "plus.unsplash.com" },
      { protocol: "https", hostname: "*.supabase.co" },
      { protocol: "https", hostname: "inaturalist-open-data.s3.amazonaws.com" },
      { protocol: "https", hostname: "static.inaturalist.org" },
    ],
  },
  // react-map-gl / MapLibre ship untranspiled ESM in places; keep them happy.\n  transpilePackages: ["react-map-gl", "maplibre-gl"],

  // Security headers. CSP is scoped to frame-ancestors only (clickjacking
  // defence) so it can't break the map tiles / Supabase / inline runtime
  // scripts that a full script-src policy would.
  /* /research was a source index sitting next to /research-standards, which
     states how we design a study, two different things, one word. The index
     is now /sources; the old path keeps working. */
  async redirects() {
    /* Public-site addresses that moved keep working (temporary, so a rollback is never fought by cached redirects).
       The application has no aliases: its pages live at their own addresses. */
    const to = (pairs) => pairs.map(([source, destination]) => ({ source, destination, permanent: false }));
    return [
      // Keep existing NGO bookmarks usable after the domain move. Match only
      // known legacy hosts; preserve paths, query strings and POST methods.
      // The old DNS/alias must stay attached so this redirect can run.
      ...["straypaw.kapoorjay.com", "pok-mon-go-dog.vercel.app"].map((host) => ({
        source: "/:path*",
        has: [{ type: "host", value: host.replaceAll(".", "\\.") }],
        destination: "https://www.straypaw.org/:path*",
        permanent: false,
      })),
      ...to([
        /* Community */
        ["/map", "/community"], ["/atlas", "/community"], ["/feed", "/community"],
        ["/report", "/community/report"], ["/following", "/community/activity"], ["/account", "/community/activity"],
        ["/dog/:id", "/animal/:id"],
        ["/stories", "/community/stories"], ["/journey", "/community/stories"], ["/timeline", "/community/stories"], ["/outcomes", "/community/stories"], ["/rescues", "/community/stories"], ["/care", "/community/stories"],
        ["/orgs", "/community/organisations"], ["/adopt", "/community/organisations"], ["/org/:slug", "/community/organisations/:slug"],
        ["/help", "/community/help"],
        ["/feeding", "/community/feeding"], ["/feeding/new", "/community/feeding"], ["/feeding/:id", "/community/feeding/:id"], ["/feeder", "/community/feeding"],
        /* Municipality */
        ["/municipality", "/city"], ["/insights", "/city/insights"], ["/transparency", "/city/insights"],
        ["/art-credits", "/licences"], ["/programmes", "/city/programmes"], ["/programmes/:id", "/city/programmes/:id"], ["/interventions", "/city/programmes"], ["/studies", "/city/programmes"],
        /* Education */
        ["/resources", "/learn/resources"],
        /* Trust */
        ["/moderate", "/trust"], ["/admin", "/trust/console"],
        /* Site pages that predate 2.0 */
        ["/changelog", "/our-story"], ["/about", "/our-story"], ["/company", "/our-story"],
      ]),
      ...["/why-straypaw", "/the-data", "/gaps", "/needs", "/wards", "/data", "/sources", "/take-action", "/what-would-it-take", "/news"]
        .map((source) => ({ source, destination: "/evidence", permanent: false })),
      ...["/what-we-do"].map((source) => ({ source, destination: "/our-story", permanent: true })),
      /* The Junewell site retired the four platform pages: one system, one page. */
      ...(process.env.MARKETING_EXPERIENCE === "survey" ? to([["/platform", "/technology"], ["/platforms/:slug", "/technology"], ["/ai", "/technology"]]) : []),
      { source: "/organisations", destination: "/solutions", permanent: true },
      { source: "/index", destination: "/", permanent: true },
      /* StrayPaw 3.0 consolidations: old URLs land on their new homes. */
      ...to([
        ["/product", "/platform"], ["/partners", "/customers"], ["/case-studies", "/customers"], ["/customer-stories", "/customers"],
        ["/login", "/sign-in"], ["/signin", "/sign-in"], ["/log-in", "/sign-in"], ["/signup", "/access"], ["/sign-up", "/access"],
        ["/book-a-demo", "/demo"], ["/request-demo", "/demo"],
        ["/integrations", "/platform#integrations"], ["/abc", "/abc-operations"], ["/verification", "/abc-operations"],
        ["/straypaw-ai", "/ai"], ["/careos", "/whatsapp"], ["/documentation", "/docs"],
        ["/solutions/municipalities", "/for-governments"], ["/solutions/ngos", "/for-ngos"], ["/solutions/funders", "/for-funders"],
      ]),
    ];
  },

  async headers() {
    return [
      {
        // The public website widget is intentionally the sole externally
        // frameable surface. Every other route keeps clickjacking defence.
        source: "/:path((?!embed(?:/|$)).*)",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            // Kaju Voice runs inside the Kaju dock on any page, so StrayPaw's own
            // pages may ask for the microphone while voice is on (voiceMode()).
            // Third-party frames and the embed widget never can.
            value: `camera=(self), geolocation=(self), microphone=${voiceMode() ? "(self)" : "()"}`,
          },
        ],
      },
      {
        source: "/embed/:path*",
        headers: [
          // No X-Frame-Options is emitted for this route. XFO has no valid
          // multi-origin allowlist, while this CSP explicitly permits an NGO
          // to put its own public records widget on its website.
          { key: "Content-Security-Policy", value: "frame-ancestors *" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=()" },
        ],
      },
      // Kaju Voice is the only document allowed the microphone, and only where
      // voiceMode() names a mode (production on its own database, the assigned
      // preview on staging, or next dev). Every other route keeps the denial.
      ...(voiceMode() ? [{
        source: "/kaju/voice",
        headers: [{ key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(self)" }],
      }] : []),
      // The public "Talk to Kaju" page, only while SARVAM_VOICE_PUBLIC is owner or on.
      ...(publicVoicePage() ? [{
        source: "/talk",
        headers: [{ key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(self)" }],
      }] : []),
      // The demonstration's bite report (demo.straypaw.org only, on the staging database): the person may speak
      // instead of typing, through the browser's own dictation. Production keeps the denial on this page.
      ...((process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").includes("ucxfxiddufwqithtdtix") ? [{
        source: "/bite-help",
        headers: [{ key: "Permissions-Policy", value: "camera=(), geolocation=(self), microphone=(self)" }],
      }] : []),
    ];
  },
};

export default nextConfig;
