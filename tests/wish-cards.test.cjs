/* eslint-disable @typescript-eslint/no-require-imports */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");

test("each wish card has its own illustration, the wish and a larger detail", () => {
  const component = read("src/components/wishes/WishCards.tsx");
  assert.match(component, /const arts = \[ProfitArt, TapArt, PayrollArt\]/);
  assert.equal((component.match(/<svg viewBox/g) || []).length, 3);
  assert.match(component, /className="wz-wish"[\s\S]*className="wz-detail"/);
  const css = read("src/components/wishes/wish-cards.css");
  assert.match(css, /\.wz-detail \{[^}]*font-size: clamp\(15px, 1\.25vw, 17px\)/);
  assert.match(css, /grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
});

test("wish card motion plays once in view, and reduced motion shows the finished pose", () => {
  const css = read("src/components/wishes/wish-cards.css");
  assert.ok((css.match(/@keyframes wz-/g) || []).length >= 6);
  assert.match(css, /\[data-wz="ready"\] \* \{ animation-play-state: paused !important; \}/);
  assert.match(css, /prefers-reduced-motion: reduce\)[\s\S]*animation: none !important/);
  const component = read("src/components/wishes/WishCards.tsx");
  assert.match(component, /IntersectionObserver/);
  assert.match(component, /prefers-reduced-motion: reduce/);
});
