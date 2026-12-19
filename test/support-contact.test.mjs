// Support contact guard (issue 46): the Questions help entry, the
// README, and the runbook all name one monitored route with the
// same honest promise. No form or endpoint in this repo may fake
// a send: the hosted page is static and the bridge is localhost.
// Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "public/index.html"), "utf8");
const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
const doc = fs.readFileSync(path.join(root, "docs/support-operations.md"), "utf8");
const server = fs.readFileSync(path.join(root, "server.mjs"), "utf8");
const CONTACT = "https://altradits.com/contact";

function entryOf(needle) {
  const start = html.indexOf(needle);
  assert.ok(start >= 0, `page carries ${needle}`);
  return html.slice(start, html.indexOf("</details>", start));
}

test("help entry links the monitored route and states the promise", () => {
  const entry = entryOf("Where do I get help?");
  assert.match(entry, /docs\/signet-quickstart\.md/, "help entry links the setup guide");
  assert.ok(entry.includes(`href="${CONTACT}"`), "help entry links the Altradits contact page");
  assert.match(entry, /A person answers\./, "help entry says a person answers");
  assert.match(entry, /no ticket accounts and no automatic replies/, "help entry rules out tickets and auto replies");
  assert.match(entry, /no set reply time yet/, "help entry promises no set reply time");
  assert.match(entry, /Never send a seed phrase, password, private key, or bridge token\./, "help entry lists what never to send");
  assert.match(entry, /exact error text/, "help entry names the safe facts to send");
  assert.doesNotMatch(entry, /—/, "help entry carries no em-dash");
  assert.doesNotMatch(entry, /mailto:/, "help entry invents no mail address");
});

test("README support section names the same route and promise", () => {
  assert.match(readme, /## Support/, "README carries a Support section");
  assert.ok(readme.includes(`](${CONTACT})`), "README links the Altradits contact page");
  assert.match(readme, /A person answers\./, "README says a person answers");
  assert.match(readme, /no ticket accounts and no automatic replies/, "README rules out tickets and auto replies");
  assert.match(readme, /no set reply time yet/, "README promises no set reply time");
  assert.match(readme, /English, Kiswahili, and Amharic/, "README states the page languages");
  assert.match(readme, /Support replies are in English today\./, "README states the reply language limit");
  assert.match(readme, /Never send a seed phrase, password, private key/, "README lists what never to send");
  assert.match(readme, /Security problems go privately/, "README routes security reports privately");
  assert.match(readme, /docs\/support-operations\.md/, "README points to the runbook");
});

test("runbook names the route, the monitor, and what code cannot prove", () => {
  assert.match(doc, /## The monitored contact route/, "runbook names the monitored route section");
  assert.ok(doc.includes("`" + CONTACT + "`"), "runbook names the contact page address");
  assert.match(doc, /Who monitors: Stanley Thuita/, "runbook names who monitors");
  assert.match(doc, /no\s+AI auto-replies/, "runbook rules out AI auto-replies");
  assert.match(doc, /Support replies are in English today/, "runbook states the reply language limit");
  assert.match(doc, /### Wired in this repo vs still operational/, "runbook splits wired from operational");
  assert.match(doc, /Code cannot prove a monitoring rota\./, "runbook says monitoring cannot be proven from code");
  assert.match(doc, /No entry and no/, "runbook records that no first loop review exists yet");
  assert.match(doc, /first loop review/, "runbook names the pending first loop review");
  assert.doesNotMatch(doc, /—/, "runbook carries no em-dash");
});

test("no in-repo form or endpoint fakes a contact send", () => {
  // The route lives off-repo by design: the hosted page is static
  // (vercel.json serves public/) and the bridge is localhost only.
  // A contact endpoint here would accept a message nothing sends.
  assert.doesNotMatch(server, /\/api\/contact|\/bridge\/contact|sendMail|nodemailer|smtp/i, "server carries no contact send path");
  assert.doesNotMatch(html, /<form[^>]*(contact|support)/i, "page carries no contact form");
});
