/* The React bundled with Next, taking over a page whose child arrives a moment late. It must keep the page the server sent.
   Without scripts/patch-react-hydration.mjs this fails every time with error #418. */
import { expect, test } from "@playwright/test";
import { build } from "esbuild";
import { join } from "node:path";

const compiled = (name: string) => join(process.cwd(), "node_modules/next/dist/compiled", name);
const APP = `
  const React = require("react"), { hydrateRoot } = require("react-dom/client"), h = React.createElement;
  const chunk = new Promise((done) => { window.arrive = () => { chunk.status = "fulfilled"; chunk.value = h("span", null, "late"); done(chunk.value); }; }); chunk.status = "pending";
  const late = { $$typeof: Symbol.for("react.lazy"), _payload: chunk, _init: (c) => { if (c.status === "fulfilled") return c.value; queueMicrotask(window.arrive); throw c; } };
  const App = () => h("main", { id: "page" }, h("p", null, "before"), h("div", null, late), h("p", null, "after"));
  const root = document.getElementById("root"), sent = document.getElementById("page"), errors = [];
  React.startTransition(() => { hydrateRoot(root, h(App), { onRecoverableError: (e) => errors.push(e.message) }); });
  setTimeout(() => { window.result = { errors, kept: document.getElementById("page") === sent, text: root.textContent }; }, 300);`;

for (const mode of ["production", "development"]) test(`a late child does not make React discard the page: ${mode}`, async ({ page }) => {
  const out = await build({ stdin: { contents: APP, resolveDir: process.cwd() }, bundle: true, write: false, define: { "process.env.NODE_ENV": JSON.stringify(mode) }, alias: { react: compiled("react"), "react-dom": compiled("react-dom"), scheduler: compiled("scheduler") }, logLevel: "silent" });
  await page.setContent('<div id="root"><main id="page"><p>before</p><div><span>late</span></div><p>after</p></main></div>');
  await page.addScriptTag({ content: out.outputFiles[0].text });
  await page.waitForFunction(() => "result" in window);
  expect(await page.evaluate(() => (window as unknown as { result: object }).result)).toEqual({ errors: [], kept: true, text: "beforelateafter" });
});
