/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");

// ホーム・About・サービス・Knowledge のヒーローは画像を使わず、それぞれ独自のCSSモーションで見せる。
const heroes = [
  { page: "src/app/about/page.tsx", component: "src/components/about/MissionProjection.tsx", css: "src/components/about/mission-projection.css", prefix: "mp" },
  { page: "src/app/service/page.tsx", component: "src/components/service/ServiceHero.tsx", css: "src/components/service/service-hero.css", prefix: "svh" },
  { page: "src/app/page.tsx", component: "src/components/hero/InventionHero.tsx", css: "src/components/hero/invention-hero.css", prefix: "inv" },
  { page: "src/app/knowledge/page.tsx", component: "src/app/knowledge/page.tsx", css: "src/app/knowledge/knowledge.css", prefix: "kmh" },
];

test("page heroes use no hero image and draw the Acoru mark as SVG", () => {
  assert.doesNotMatch(read("src/app/about/page.tsx"), /acoru-wide-logo/);
  assert.doesNotMatch(read("src/app/service/page.tsx"), /service-dx-design|priority/);
  const knowledge = read("src/app/knowledge/page.tsx");
  const masthead = knowledge.slice(knowledge.indexOf('<header className="knowledge-masthead"'), knowledge.indexOf("</header>"));
  assert.doesNotMatch(masthead, /<Image/);
  for (const { component } of heroes.filter(({ prefix }) => prefix !== "inv")) assert.match(read(component), /acoruMarkPaths/);
  // The home hero draws its box and mark on a canvas; its only image is the static fallback drawn by the same code.
  assert.match(read("src/components/hero/shapes.ts"), /acoruMarkPaths/);
});

test("each hero has its own motion and honours reduced motion", () => {
  const keyframes = heroes.map(({ css, prefix }) => {
    const source = read(css);
    assert.match(source, /prefers-reduced-motion: reduce/, css);
    const names = [...source.matchAll(new RegExp(`@keyframes (${prefix}-[a-z-]+)`, "g"))].map((match) => match[1]);
    assert.ok(names.length >= 4, `${css} defines its own keyframes`);
    return names;
  });
  // No keyframe name is shared between the three heroes.
  const all = keyframes.flat();
  assert.equal(new Set(all).size, all.length);
});
