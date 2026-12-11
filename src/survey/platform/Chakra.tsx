/* /platforms/chakra. Operational applications.

   Opens on a review queue, then states what Chakra does capability by
   capability, as the audit in docs/PLATFORM-ROADMAP.md records it, and
   shows one example from the first deployment: a month of sterilisation
   claims checked before review. */

import { CkToday } from "./ck-scenes";
import { PfPage } from "./pf-page";
import { CkWindow } from "./pf-ui";
import "./chakra.css";

export function ChakraPage() {
  return (
    <PfPage pf="chakra" title="Operational applications"
      lede="Chakra runs the work an institution assigns, checks and signs off: field collection, task workflows, approvals, verification against contract terms and reporting."
      visual={<CkWindow />}
      does={{ title: "What Chakra does", lede: "Every step writes to the same records Sangam governs, so a report is generated from the work and is not typed up after it." }}
      caps={[
        { name: "Field collection", line: "Field staff record visits on a phone with photographs, location and time. Records are encrypted on the device, queued while there is no signal and sent once through an idempotent sync." },
        { name: "Workflows", line: "Tasks, handoffs, work zones and missions move through defined states, and the database enforces which transitions are allowed." },
        { name: "Approvals", line: "A unit of work is accepted or returned by a named person, and the decision is stored with its reason and time." },
        { name: "Verification", line: "Each claim is checked against the contract's rate, required evidence and sign-off rules before a reviewer opens it, and a failed check names the rule." },
        { name: "Reporting", line: "Monthly summaries, claim packages and record extracts are generated from the records as branded PDF." },
        { name: "Application building", line: "A preview of the form and workflow builder runs on this site with sample data: choose a template, edit its fields, steps and approvers, and the form and its review queue follow.", href: "/capabilities/application-development", go: "Open the builder preview" },
      ]}
      ahead="On the roadmap: the builder inside the product, with each organisation's forms and workflows stored as its own, and verification rules for contracts beyond the first deployment."
      example={{ title: "A month of claims, checked before review",
        lede: "A partner organisation assembles its sterilisation claims for the month. Each claim is checked for its five pieces of evidence and its contract rate, and the exceptions are listed with their reasons. Review by a municipal office runs on demonstration records.",
        art: <CkToday /> }}
      cta={{ title: "See Chakra on one programme", lede: "A demo starts from one programme and the forms its teams already fill in.", second: ["Application development", "/capabilities/application-development"] }} />
  );
}
