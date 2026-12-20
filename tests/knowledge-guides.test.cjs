/* eslint-disable @typescript-eslint/no-require-imports */
const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync, existsSync } = require("node:fs");
const ts = require("typescript");
const vm = require("node:vm");

function load(path) {
  const source = readFileSync(path, "utf8");
  const exports = {};
  vm.runInNewContext(ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, { exports, require: id => load(id.replace("@/", "src/") + ".ts") });
  return exports;
}

const { guideFor, relatedKnowledge } = load("src/lib/knowledge-guides.ts");
const { services } = load("src/app/service/_data.ts");
const handover = { slug: "business-system-maintenance-handover", category: "Knowledge:保守・運用" };
const access = { slug: "business-system-access-permission-review", category: handover.category };
const division = { slug: "business-system-in-house-or-outsourcing", category: "Knowledge:外注・納品確認" };
const testing = { slug: "ai-development-completion-test-checklist", category: "Knowledge:AI開発" };

test("recommendations only include published Knowledge and follow editorial priority", () => {
  const recent = { ...division, slug: "recent" };
  const news = { ...handover, category: "お知らせ" };
  const listed = [recent, division, access, handover, testing];
  assert.equal(relatedKnowledge(division, listed)[0], handover);
  assert.equal(relatedKnowledge(testing, listed)[0], access);
  assert.equal(relatedKnowledge(division, [recent, division, news])[0], recent);
  assert.equal(relatedKnowledge(division, [division, news]).length, 0);
  assert.equal(relatedKnowledge(recent, listed).length, 3);
  assert.equal(relatedKnowledge(recent, listed)[0], division);
  assert.equal(guideFor("constructor"), undefined);
});

test("knowledge destinations have a service route, FAQ and a unique canonical path", () => {
  const slugs = [
    "hokkaido-business-system-outsourcing-checklist",
    "construction-daily-report-ai-code-quality",
    "business-system-acceptance-check-for-managers",
    "business-system-in-house-or-outsourcing",
    "business-system-maintenance-handover",
    "business-system-quality-report-discrepancies",
    "ai-development-completion-test-checklist",
    "business-system-access-permission-review",
    "ai-development-requirements-scope-control",
    "hokkaido-sme-ai-development-planning",
    "business-system-development-operating-costs",
    "business-system-go-live-checklist"
  ];
  for (const slug of slugs) {
    const guide = guideFor(slug);
    const matching = services.filter(service => service.slug === guide.service);
    assert.equal(matching.length, 1);
    assert.equal(matching[0].name, guide.name);
    assert.ok(existsSync("src/app/service/" + guide.service + "/page.tsx"));
  }
  const quality = services.find(service => service.slug === "system-quality");
  assert.ok(quality.faq.length >= 3);
  assert.equal(quality.price, "個別見積もり");
});
