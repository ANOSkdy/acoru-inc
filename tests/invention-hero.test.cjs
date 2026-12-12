/* eslint-disable @typescript-eslint/no-require-imports -- Node's CommonJS test harness evaluates transpiled modules. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

const root = path.join(__dirname, "..");
class Path2D { constructor(d) { this.d = d; } }

function load(relativePath, hooks = {}, globals = {}) {
  const source = fs.readFileSync(path.join(root, relativePath), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const exports = {};
  vm.runInNewContext(compiled, {
    exports, Path2D, ...globals,
    require(name) {
      if (name === "react") return hooks;
      if (name === "react/jsx-runtime") { const element = (type, props) => ({ type, props }); return { jsx: element, jsxs: element }; }
      if (name === "@/components/brand/acoru-mark") return load("src/components/brand/acoru-mark.ts");
      if (name === "@/lib/messaging") return load("src/lib/messaging.ts");
      if (name === "./shapes") return load("src/components/hero/shapes.ts");
      if (name === "./scene") return load("src/components/hero/scene.ts");
      return {};
    },
  });
  return exports;
}

// Records every canvas call so frames can be compared.
function recorder() {
  const calls = [];
  const pen = new Proxy({}, {
    get(target, key) {
      if (key === "calls") return calls;
      if (key in target) return target[key];
      return (...args) => { calls.push([key, ...args.map((value) => typeof value === "number" ? Math.round(value * 1000) / 1000 : value)]); };
    },
    set(target, key, value) { calls.push([`=${String(key)}`, value]); target[key] = value; return true; },
  });
  return pen;
}

const scene = load("src/components/hero/scene.ts");
const desktop = () => scene.getSceneLayout(1440, 900, { x: 680, y: 102, w: 728, h: 734 }, [
  { x: 96, y: 300, w: 400, h: 240 }, { x: 520, y: 300, w: 400, h: 240 }, { x: 944, y: 300, w: 400, h: 240 },
]);
const frame = (p, layout = desktop()) => { const pen = recorder(); scene.drawScene(pen, p, layout); return pen.calls; };

test("the timeline follows the design document's progress table", () => {
  const t = scene.timeline;
  assert.deepEqual([...t.land, ...t.open, ...t.parts, ...t.exit, ...t.launch, ...t.descend, ...t.handoff],
    [0, .08, .08, .16, .16, .45, .45, .55, .55, .62, .62, .9, .9, 1]);
  const at = scene.overlayState;
  assert.equal(at(0).copyOpacity, 1);
  assert.equal(at(.45).copyOpacity, 1);
  assert.ok(Math.abs(at(.5).copyOpacity - .5) < 1e-9);
  assert.equal(at(.55).copyOpacity, 0);
  assert.equal(at(.62).headOpacity, 0);
  assert.equal(at(.7).headOpacity, 1);
  assert.equal(at(.89).casesActive, false);
  assert.equal(at(.9).casesActive, true);
  assert.equal(at(.95).cardsOpacity, 1);
  assert.equal(scene.getHeroProgress(-675, 2250, 900), .5);
  assert.equal(scene.getHeroProgress(40, 2250, 900), 0);
  assert.equal(scene.getHeroProgress(-9999, 2250, 900), 1);
  assert.equal(scene.getHeroProgress(0, 900, 900), 0);
});

test("every frame depends on progress alone, scrolling down or back up", () => {
  for (const p of [0, .04, .12, .3, .5, .58, .75, .95]) {
    const forward = frame(p);
    frame(Math.min(1, p + .2));
    assert.deepEqual(frame(p), forward, `frame at ${p}`);
  }
  assert.notDeepEqual(frame(.1), frame(.3));
});

test("the box is drawn from p=0, parts arrive in order, and nothing remains at p=1", () => {
  const strokes = (calls) => calls.filter(([name]) => name === "stroke").length;
  assert.ok(frame(0).some(([name]) => name === "fill"), "closed box at p=0");
  assert.equal(strokes(frame(.1)), 0, "no parts before the box opens");
  assert.ok(strokes(frame(.25)) > 0 && strokes(frame(.25)) < strokes(frame(.45)));
  assert.equal(strokes(frame(.56)), 0, "parts have shrunk away");
  assert.deepEqual(frame(1), [["clearRect", 0, 0, 1440, 900]]);
});

test("falling cards land exactly on the HTML card rectangles", () => {
  const layout = desktop();
  const calls = frame(.9, layout);
  const starts = calls.filter(([name]) => name === "moveTo");
  for (const card of layout.cards) {
    assert.ok(starts.some(([, x, y]) => x === card.x + 16 && y === card.y), `card at ${card.x},${card.y}`);
  }
  // Cards only move downward while landing.
  const first = layout.cards[0];
  const top = (p) => frame(p, layout).find(([name, x]) => name === "moveTo" && x === first.x + 16)[2];
  assert.ok(top(.66) < top(.7) && top(.7) < top(.78) && top(.78) === first.y);
});

test("a card with a thumbnail draws it where the HTML image sits", () => {
  const pen = recorder();
  const card = { x: 100, y: 200, w: 400, h: 360, thumb: { x: 0, y: 0, w: 400, h: 225 } };
  scene.drawCard(pen, card);
  const fills = pen.calls.filter(([name]) => name === "=fillStyle").map(([, color]) => color);
  assert.deepEqual(fills.slice(0, 2), ["#FDFCFF", "#DCD8EE"]);
  const starts = pen.calls.filter(([name]) => name === "moveTo");
  assert.ok(starts.some(([, x, y]) => x === 116 && y === 200), "thumbnail at the card's top");
  assert.ok(starts.slice(2).every(([, , y]) => y >= 425), "text sits below the thumbnail");
});

test("parts stay on screen at 360px wide", () => {
  const layout = scene.getSceneLayout(360, 740, { x: 12, y: 90, w: 336, h: 330 });
  for (const point of layout.partTargets) {
    assert.ok(point.x - layout.partSize / 2 >= 0 && point.x + layout.partSize / 2 <= 360, `x ${point.x}`);
    assert.ok(point.y - layout.partSize / 2 >= 0, `y ${point.y}`);
  }
  assert.equal(layout.partTargets.length, 6);
});

test("the box sits above the centred copy at every width", () => {
  const { sceneRegion } = load("src/components/hero/InventionHero.tsx", { useRef() {}, useEffect() {} });
  const copy = { x: 300, y: 620, w: 1320, h: 300 };
  const region = sceneRegion(1920, 1000, 78, copy);
  assert.deepEqual([region.x, region.w], [copy.x, copy.w], "shares the copy's left and right edges");
  assert.equal(region.y, 78 + 24);
  assert.equal(region.y + region.h, copy.y - 24, "ends just above the copy");
  const phone = sceneRegion(360, 740, 78, { x: 16, y: 470, w: 328, h: 230 });
  assert.ok(phone.y + phone.h <= 470 && phone.x === 12, "phones keep the box above the copy");
});

function mountHero({ reduced = false, canvas = true } = {}) {
  const frames = new Map();
  let sequence = 0, effect;
  const listeners = new Map();
  const node = (rect = { left: 0, top: 0, width: 400, height: 200 }) => ({
    style: { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } },
    attributes: new Map(), inert: false, dataset: {}, querySelector: () => null, clientWidth: 1440, clientHeight: 900, offsetHeight: 900,
    setAttribute(k, v) { this.attributes.set(k, v); }, getAttribute(k) { return this.attributes.get(k); },
    getBoundingClientRect: () => ({ ...rect, right: rect.left + rect.width, bottom: rect.top + rect.height }),
  });
  const pen = recorder();
  const elements = {
    ".inv-stage": node({ left: 0, top: 0, width: 1440, height: 900 }),
    ".inv-canvas": Object.assign(node(), { getContext: () => canvas ? pen : null }),
    ".inv-copy": node({ left: 96, top: 300, width: 560, height: 360 }),
    ".inv-cases": node(), ".inv-cases-head": node(),
  };
  const cards = [0, 1, 2].map((i) => node({ left: 96 + i * 424, top: 300, width: 400, height: 240 }));
  const bounds = { top: 0 };
  const hero = Object.assign(node(), {
    offsetHeight: 2250,
    getBoundingClientRect: () => ({ top: bounds.top, bottom: bounds.top + 2250, left: 0, right: 1440, height: 2250 }),
    querySelector: (key) => elements[key],
    querySelectorAll: () => cards,
  });
  const preference = { matches: reduced, addEventListener(t, cb) { this.cb = cb; }, removeEventListener() {} };
  class Observer { constructor(cb) { this.cb = cb; } observe() {} disconnect() { this.disconnected = true; } }
  const window = {
    matchMedia: () => preference, devicePixelRatio: 3,
    requestAnimationFrame: (cb) => { const id = ++sequence; frames.set(id, cb); return id; },
    cancelAnimationFrame: (id) => frames.delete(id),
    addEventListener: (type, cb) => listeners.set(type, cb), removeEventListener: (type) => listeners.delete(type),
  };
  const clock = { time: 1000, now() { return this.time; } };
  const document = { hidden: false, querySelector: () => node({ left: 0, top: 0, width: 1440, height: 78 }), addEventListener() {}, removeEventListener() {} };
  const { InventionHero } = load("src/components/hero/InventionHero.tsx", {
    useRef: () => ({ current: hero }), useEffect: (cb) => { effect = cb; },
  }, { window, document, performance: clock, ResizeObserver: Observer, IntersectionObserver: Observer });
  const cases = [0, 1, 2].map((i) => ({ slug: `case-${i}`, company: `会社${i}`, headline: `実現${i}`, tag: `業種${i}` }));
  const tree = InventionHero({ cases });
  const cleanup = effect();
  const advance = () => { const pending = [...frames.values()]; frames.clear(); pending.forEach((cb) => cb()); };
  const scrollTo = (p) => { bounds.top = -p * (2250 - 900); listeners.get("scroll")(); advance(); };
  return { tree, hero, elements, cards, frames, pen, cleanup, scrollTo, advance, preference, clock };
}

function nodes(tree) {
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  if (!tree || typeof tree !== "object") return [];
  return [tree, ...nodes(tree.props?.children)];
}
function text(tree) {
  if (Array.isArray(tree)) return tree.map(text).join("");
  if (typeof tree === "string" || typeof tree === "number") return String(tree);
  return text(tree?.props?.children ?? "");
}

test("HTML carries the h1, CTA and case cards; the canvas is decoration only", () => {
  const scene = mountHero();
  const all = nodes(scene.tree);
  const h1 = all.filter((node) => node.type === "h1");
  assert.equal(h1.length, 1);
  assert.equal(text(h1[0]), "「こんなことができたらいいな」を、発明する。");
  // Two fixed lines: the quote (its brackets open outward on load), then the verb.
  assert.deepEqual(nodes(h1[0]).filter((node) => /^inv-quote/.test(node.props?.className ?? "") && typeof node.props.children === "string").map((node) => node.props.children), ["「", "こんなことができたらいいな", "」"]);
  assert.deepEqual(nodes(h1[0]).filter((node) => node.props?.className === "inv-title-line").map((node) => text(node)), ["「こんなことができたらいいな」", "を、発明する。"]);
  assert.deepEqual(all.filter((node) => node.props?.className === "inv-lead-line").map((node) => text(node)), ["日々の仕事の困りごとから、まだ世の中にないサービスの構想まで。", "技術と創造力で、企業の想像を形にする。"]);
  assert.match(text(scene.tree), /日々の仕事の困りごとから、まだ世の中にないサービスの構想まで。/);
  assert.ok(!all.some((node) => node.props?.href === "/contact"), "the hero has no consultation button");
  assert.equal(all.find((node) => node.type === "canvas").props["aria-hidden"], "true");
  assert.equal(all.filter((node) => node.props?.["data-case-card"]).length, 3);
  assert.deepEqual(all.filter((node) => /^\/cases\/case-/.test(node.props?.href ?? "")).map((node) => node.props.href), ["/cases/case-0", "/cases/case-1", "/cases/case-2"]);
  assert.ok(all.some((node) => node.props?.href === "/cases"));
  scene.cleanup();
});

test("scrolling hands the copy over to the case cards, with matching inert states", () => {
  const scene = mountHero();
  assert.equal(scene.hero.dataset.scrollMotion, "true");
  scene.advance();
  assert.equal(scene.elements[".inv-copy"].inert, false);
  assert.equal(scene.elements[".inv-cases"].inert, true);
  scene.scrollTo(.6);
  assert.equal(scene.elements[".inv-copy"].inert, true);
  assert.equal(scene.elements[".inv-cases"].inert, true);
  scene.scrollTo(1);
  assert.equal(scene.elements[".inv-cases"].inert, false);
  assert.ok(scene.cards.every((card) => card.style.opacity === "1"));
  scene.scrollTo(0);
  assert.equal(scene.elements[".inv-copy"].style.opacity, "1");
  assert.equal(scene.elements[".inv-canvas"].width, 2880, "pixel density is capped at 2x");
  scene.cleanup();
  assert.equal(scene.frames.size, 0);
});

test("the box and parts play on load without scrolling, then stop", () => {
  const hero = mountHero();
  const strokes = () => hero.pen.calls.filter(([name]) => name === "stroke").length;
  let frames = 0;
  while (hero.frames.size && frames < 500) { hero.pen.calls.length = 0; hero.clock.time += 16; hero.advance(); frames++; }
  assert.ok(frames > 100 && frames < 200, `about ${scene.INTRO_MS / 16} frames, got ${frames}`);
  assert.equal(hero.frames.size, 0, "no frames are requested once the intro has finished");
  hero.scrollTo(0);
  assert.ok(strokes() > 0, "the finished pose shows the parts at the top of the page");
  assert.equal(hero.elements[".inv-copy"].style.opacity, "1");
  hero.cleanup();
});

test("scroll maps onto the card part of the timeline only", () => {
  assert.equal(scene.sceneProgress(0, 0), 0);
  assert.equal(scene.sceneProgress(0, 0.5), scene.INTRO_END / 2);
  assert.equal(scene.sceneProgress(0, 1), scene.INTRO_END);
  assert.equal(scene.sceneProgress(0.01, 0), scene.INTRO_END + (1 - scene.INTRO_END) * 0.01, "scrolling skips the rest of the intro");
  assert.equal(scene.sceneProgress(1, 0.2), 1);
  assert.equal(scene.INTRO_END, scene.timeline.exit[0]);
});

test("reduced motion and missing canvas keep the static, fully interactive layout", () => {
  for (const options of [{ reduced: true }, { canvas: false }]) {
    const scene = mountHero(options);
    assert.equal(scene.hero.dataset.scrollMotion, "false");
    scene.advance();
    assert.equal(scene.frames.size, 0);
    assert.equal(scene.elements[".inv-cases"].inert, false);
    assert.ok(scene.cards.every((card) => card.style.opacity === undefined));
    scene.cleanup();
  }
});

test("CSS holds a fixed 200vh section, a sticky stage and the static fallback", () => {
  const css = fs.readFileSync(path.join(root, "src/components/hero/invention-hero.css"), "utf8");
  assert.match(css, /\[data-scroll-motion="true"\] \{ height: 200vh; \}/);
  assert.match(css, /position: sticky/);
  assert.match(css, /\.inv-title-line \{ display: inline; white-space: nowrap; \}/);
  assert.match(css, /max-width: 760px\)[\s\S]*\.inv-title-line \{ display: block; \}/, "phones keep two lines");
  assert.match(css, /font-size: min\(calc\(100cqi \/ 15\.6\), 60px\)/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /\[data-scroll-motion="false"\] \.inv-static \{ display: block; \}/);
  // Colours: #534491, its tonal steps, and the brand whites/inks only.
  const allowed = new Set(["#534491", "#f8f7fb", "#dcd8ee", "#fdfcff", "#231e3a", "#4a4760"]);
  for (const color of css.match(/#[0-9a-f]{6}\b/gi)) assert.ok(allowed.has(color.toLowerCase()), color);
});

test("the static image is the finished pose in brand colours only", () => {
  const svg = fs.readFileSync(path.join(root, "public/hero-static.svg"), "utf8");
  assert.match(svg, /^<svg [^>]*viewBox="0 0 640 560"/);
  assert.match(svg, /aria-label="Acoruのロゴ入りの箱と、ヘルメット・トラック・ノートパソコン・現場データ・ドライバー・モップ"/);
  // White box with the purple mark, so it stands out from the purple background.
  const allowed = new Set(["#534491", "#ffffff", "#f3f1f9", "#ddd8ee", "#b9afda", "#f8f7fb"]);
  for (const color of svg.match(/#[0-9a-f]{6}\b/gi)) assert.ok(allowed.has(color.toLowerCase()), color);
  assert.ok(fs.statSync(path.join(root, "public/acoru-og.png")).size > 10_000);
});
