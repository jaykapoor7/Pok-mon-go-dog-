/* /platforms/kaju. AI orchestration.

   Opens on one run, step by step, then states what Kaju does capability
   by capability, as the audit in docs/PLATFORM-ROADMAP.md records it,
   and shows one example from the first deployment: a question about a
   month of claims. */

import { KjHero } from "./kj-scenes";
import { PfPage } from "./pf-page";
import { KjWindow } from "./pf-ui";
import "./kaju.css";

export function KajuPage() {
  return (
    <PfPage pf="kaju" title="Artificial intelligence"
      lede="Kaju answers questions from the records the signed-in person may read, runs analyses and models as tools, and drafts tasks and changes that take effect when a person confirms them."
      visual={<KjWindow />}
      does={{ title: "What Kaju does", lede: "Kaju works through the product's own tools, so its reads and writes pass the same checks as a person's." }}
      caps={[
        { name: "Queries on authorised data", line: "Queries run in the asker's own session, so row-level security returns the rows that person could open directly. Each answer cites the records it used." },
        { name: "Analyses", line: "Kaju calls 32 tested tools for counts, comparisons and checks, in a loop of up to six calls for one question." },
        { name: "Models", line: "Four library models are available as read-only tools. They compute from the figures supplied, state their assumptions and cite the model's page.", href: "/capabilities/applied-models", go: "Applied models" },
        { name: "Visualisations", line: "Answers include tables and charts drawn from the cited records." },
        { name: "Drafted actions", line: "Tools are graded from level 0, read-only, to level 4. A change is shown as a preview with a read-back, saved when a person confirms it and written to an action log. An intervention plan becomes draft tasks, each confirmed separately." },
        { name: "Inference controls", line: "Model inference sits behind a gate with a dated authorisation, spend ceilings and quotas, and stays off until an organisation enables it. Without it, tools return deterministic results." },
      ]}
      ahead="On the roadmap: retrieval over an organisation's own documents, approval of a whole plan in one step, evaluation sets for each tool, and reusable workflows."
      example={{ title: "A question about a month of claims",
        lede: "A coordinator asks which September claims are missing evidence. Kaju reads the package, names the claim and the missing photograph, and drafts a note for an officer to send.",
        art: <KjHero /> }}
      cta={{ title: "See Kaju on your own records", lede: "A demo starts from one programme and the questions its staff already ask.", second: ["Data governance", "/data-governance"] }} />
  );
}
