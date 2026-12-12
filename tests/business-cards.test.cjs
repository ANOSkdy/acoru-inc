/* eslint-disable @typescript-eslint/no-require-imports */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");

test("home business section is three side-by-side cards: system, product, growth", () => {
  const page = read("src/app/page.tsx");
  const section = page.slice(page.indexOf('id="business"'), page.indexOf('id="questions"'));
  assert.match(section, /<BusinessCards \/>/);
  assert.doesNotMatch(section, /businessAxes\.map|nurtureAxis/);
  const component = read("src/components/business/BusinessCards.tsx");
  assert.match(component, /businessAxes\[0\][\s\S]*businessAxes\[1\][\s\S]*nurtureAxis/);
  assert.equal((component.match(/<svg viewBox/g) || []).length, 3, "one illustration per card");
  const messaging = read("src/lib/messaging.ts");
  for (const short of ["紙・Excel・手作業を、ひとつの流れに", "アイデアを、使われるサービスに", "使いながら、良くし続ける"]) assert.ok(messaging.includes(`short: "${short}"`), short);
});

test("business card motion plays once in view, and reduced motion shows the finished pose", () => {
  const css = read("src/components/business/business-cards.css");
  assert.match(css, /grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
  assert.ok((css.match(/@keyframes bz-/g) || []).length >= 6);
  assert.match(css, /\[data-bz="ready"\] \* \{ animation-play-state: paused !important; \}/);
  assert.match(css, /prefers-reduced-motion: reduce\)[\s\S]*animation: none !important/);
  const component = read("src/components/business/BusinessCards.tsx");
  assert.match(component, /IntersectionObserver/);
  assert.match(component, /prefers-reduced-motion: reduce/);
});
