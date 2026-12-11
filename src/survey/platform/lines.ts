/* One line per platform, used wherever a page names a platform without
   explaining it again. The longer account is on each platform's page. */

import type { PlatformId } from "../platforms";

export const PF_ROLE: Record<PlatformId, string> = {
  sangam: "Data infrastructure",
  drishti: "Spatial and scientific intelligence",
  chakra: "Institutional operations",
  kaju: "Artificial intelligence",
};

export const PF_DOES: Record<PlatformId, string> = {
  sangam: "Sangam ingests files, resolves rows to shared entities and keeps the source and read rule of every value.",
  drishti: "Drishti draws the same records as maps and time series and runs versioned models on them.",
  chakra: "Chakra runs field collection, task workflows, approvals and verification, writing each step back to the record.",
  kaju: "Kaju queries, analyses and drafts through the product's own tools, with the permissions of the person asking.",
};
