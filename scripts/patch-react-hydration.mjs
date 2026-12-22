/* Puts back one missing step in the React that Next 15 bundles.

   While a page is being taken over in the browser, React can pause on an element whose child is still arriving and then start
   that element again. This version forgets to step back first, so it looks for the element inside itself, decides the page does
   not match (error #418, "HTML"), throws the whole page away and draws it again. React fixed this in 19.3 (PR #35494; reported
   as #37584) and does not carry fixes back to 19.2, which every Next 15 release bundles. The step restored here is the fix's:
   point back at the element, and make its parent current. e2e/hydration-replay.spec.ts fails without it.

   Remove this file, and its line in postinstall, when Next is upgraded to a release that bundles React 19.3. */
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const dir = join(dirname(createRequire(import.meta.url).resolve("next/package.json")), "dist/compiled/react-dom/cjs");
const KNOWN = "19.2.0-canary-0bdb9206-20250818", MARK = "/* Junewell: hydration replay */", STEP = /case 5:\n(\s+)resetHooksOnUnwind\((\w+)\);\n/g;
for (const build of ["development", "production"]) {
  const file = join(dir, `react-dom-client.${build}.js`), source = await readFile(file, "utf8");
  if (source.includes(MARK)) continue;
  if (!source.includes(KNOWN)) throw Error(`Next now bundles another React in ${build}. Check whether it holds React PR #35494, then update or remove scripts/patch-react-hydration.mjs.`);
  if ([...source.matchAll(STEP)].length !== 1) throw Error(`The place to repair was not found once in the ${build} build of React.`);
  await writeFile(file, source.replace(STEP, (found, pad, fiber) => `${found}${pad}${MARK} isHydrating && hydrationParentFiber === ${fiber} && null !== ${fiber}.stateNode && ((nextHydratableInstance = ${fiber}.stateNode), popToNextHostParent(${fiber}));\n`));
}
console.log("React hydration repair in place.");
