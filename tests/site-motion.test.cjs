/* eslint-disable @typescript-eslint/no-require-imports -- Node's CommonJS test harness evaluates transpiled modules. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

function loadComponent(relativePath, hooks, browser) {
  const source = fs.readFileSync(path.join(__dirname, "..", relativePath), "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const exports = {};
  vm.runInNewContext(compiled, {
    exports,
    require(name) {
      if (name === "react") return hooks;
      if (name === "next/navigation") return { usePathname: () => "/" };
      if (name === "react/jsx-runtime") {
        const element = (type, props) => ({ type, props });
        return { jsx: element, jsxs: element };
      }
      if (name === "@/components/brand/acoru-mark") return loadComponent("src/components/brand/acoru-mark.ts", {}, {});
      if (name === "@/lib/messaging") return loadComponent("src/lib/messaging.ts", {}, {});
      return {};
    },
    ...browser,
  });
  return exports;
}

function createBrowser({ reduced = false, mobile = false } = {}) {
  const preference = {
    matches: reduced,
    addEventListener(type, callback) { this.callback = callback; },
    removeEventListener() { this.removed = true; },
  };
  const observers = [];
  class Observer {
    constructor(callback) { this.callback = callback; this.observed = []; observers.push(this); }
    observe(element) { this.observed.push(element); }
    unobserve(element) { this.observed = this.observed.filter((item) => item !== element); }
    disconnect() { this.disconnected = true; }
  }
  class Element {
    constructor(tagName = "H2", revealParent = false) {
      this.tagName = tagName;
      this.dataset = {};
      this.animations = [];
      this.parentElement = { closest: () => revealParent ? {} : null };
    }
    closest(selector) { return selector === "a, button" ? this.link ?? null : null; }
    contains(element) { return element === this; }
    animate(frames, options) {
      const animation = {
        frames, options, effect: { target: this },
        cancel() { this.cancelled = true; },
        finish() { this.finished = true; this.onfinish?.(); },
      };
      this.animations.push(animation);
      return animation;
    }
  }
  const elements = [new Element("H2"), new Element("IMG"), new Element("H3", true), new Element("IMG", true)];
  elements[1].dataset.motionDelay = "100";
  elements[1].link = new Element("A");
  const document = {
    documentElement: { dataset: {} },
    hidden: false,
    querySelectorAll: (selector) => {
      assert.equal(selector, "main section img");
      return elements.filter((element) => element.tagName === "IMG");
    },
    querySelector: () => ({}),
    addEventListener(type, callback) { this[type] = callback; },
    removeEventListener(type) { delete this[type]; },
  };
  const window = {
    IntersectionObserver: Observer,
    matchMedia: (query) => query.includes("reduced-motion") ? preference : { matches: mobile },
  };
  return { window, document, Element, IntersectionObserver: Observer, MutationObserver: Observer, preference, observers, elements };
}

function mountSite(options) {
  const browser = createBrowser(options);
  let effect;
  const { SiteMotion } = loadComponent("src/components/motion/SiteMotion.tsx", {
    useEffect: (callback) => { effect = callback; },
  }, browser);
  assert.equal(SiteMotion(), null);
  const cleanup = effect();
  return { ...browser, cleanup };
}

test("only images reveal once; headings and text-bearing cards stay static", () => {
  const site = mountSite();
  const observer = site.observers[0];
  assert.equal(observer.observed.length, 2);
  const entries = observer.observed.map((target) => ({ target, isIntersecting: true }));
  observer.callback(entries);
  observer.callback(entries);
  assert.equal(site.elements[0].animations.length, 0);
  assert.equal(site.elements[1].animations.length, 1);
  assert.equal(site.elements[1].animations[0].options.delay, 100);
  assert.equal(site.elements[2].animations.length, 0);
  assert.equal(site.elements[3].animations.length, 1);
  site.cleanup();
  assert.ok(site.observers.every((item) => item.disconnected));
});

test("mobile reveals use smaller movement and no stagger delay", () => {
  const site = mountSite({ mobile: true });
  site.observers[0].callback([{ target: site.elements[1], isIntersecting: true }]);
  const animation = site.elements[1].animations[0];
  assert.equal(animation.options.duration, 500);
  assert.equal(animation.options.delay, 0);
  assert.equal(animation.frames[0].transform, "translateY(12px)");
  site.cleanup();
});

test("reduced-motion preference skips reveals and cancels already-running effects", () => {
  const reducedSite = mountSite({ reduced: true });
  reducedSite.observers[0].callback([{ target: reducedSite.elements[1], isIntersecting: true }]);
  assert.equal(reducedSite.elements[1].animations.length, 0);
  reducedSite.cleanup();
  const site = mountSite();
  site.observers[0].callback([{ target: site.elements[1], isIntersecting: true }]);
  site.preference.matches = true;
  site.preference.callback();
  assert.ok(site.elements[1].animations[0].cancelled);
  site.cleanup();
});

test("keyboard focus on an image's link immediately finishes its reveal", () => {
  const site = mountSite();
  const image = site.elements[1];
  site.observers[0].callback([{ target: image, isIntersecting: true }]);
  site.document.focusin({ target: image.link });
  assert.ok(image.animations[0].finished);
  site.cleanup();
});

function treeNodes(tree) {
  if (Array.isArray(tree)) return tree.flatMap(treeNodes);
  if (!tree || typeof tree !== "object") return [];
  return [tree, ...treeNodes(tree.props?.children)];
}
function treeText(tree) {
  if (Array.isArray(tree)) return tree.map(treeText).join("");
  if (typeof tree === "string" || typeof tree === "number") return String(tree);
  return treeText(tree?.props?.children ?? "");
}
test("B header shows shared mark immediately, without the old docking behavior", () => {
  const {Header} = loadComponent("src/components/layout/Header.tsx", {useState: () => [false, () => {}]}, {});
  const nodes = treeNodes(Header());
  const logo = nodes.find((node) => node.props?.["data-acoru-header-logo"]);
  assert.equal(logo.type, "svg");
  assert.doesNotMatch(logo.props.className, /dock/);
  assert.ok(nodes.some((node) => node.props?.href === "/cases"));
  const {acoruMarkPaths} = loadComponent("src/components/brand/acoru-mark.ts", {}, {});
  assert.deepEqual(treeNodes(logo).filter(node => node.type === "path").map(node => node.props.d), Object.values(acoruMarkPaths));
});
test("footer stays minimal and carries the brand copy", () => {
  const {Footer} = loadComponent("src/components/layout/Footer.tsx", {}, {});
  const nodes = treeNodes(Footer());
  const text = treeText(Footer());
  assert.match(text, /© \d{4} Acoru合同会社/);
  assert.match(text, /「こんなことができたらいいな」を、発明する。/);
  assert.ok(nodes.some((node) => node.props?.href === "/service" && treeText(node) === "サービス"));
  assert.ok(!nodes.some((node) => node.type === "section" || node.type === "h2"));
});
test("home keeps hero → wishes → news → contact (no business section), with the same three cases", () => {
  const page = fs.readFileSync(path.join(__dirname, "../src/app/page.tsx"), "utf8");
  const order = ["<InventionHero", 'id="questions"', 'id="latest-news"', 'id="contact"'].map((marker) => page.indexOf(marker));
  assert.ok(order.every((index, i) => index >= 0 && (i === 0 || index > order[i - 1])), "section order");
  assert.doesNotMatch(page, /service-main\.jpg|<footer/);
  // The only image on the page outside the hero is the broadcast still, linked to the video.
  assert.deepEqual(page.match(/<Image [^>]*src="[^"]+"/g), ['<Image src="/osasal-hero-hbc.webp"']);
  assert.match(page, /href="\/osasal#broadcast"/);
  assert.doesNotMatch(page, /id="business"|BusinessCards/);
  assert.match(page, /<WishCards \/>/);
  assert.match(fs.readFileSync(path.join(__dirname, "../src/components/wishes/WishCards.tsx"), "utf8"), /wishes\.map/);
  assert.match(page, /overflow-hidden rounded-\[32px\] border border-slate-200 bg-slate-50\/70/);
  assert.match(page, /n\.category \?\? "NEWS"/);
  const {featuredCaseSlugs, wishes} = loadComponent("src/lib/messaging.ts", {}, {});
  assert.deepEqual([...featuredCaseSlugs], ["jr-hokkaido-system-renewal", "sugimura-kenki-nfc-nippo", "takase-setsubi-delivery-note-management"]);
  assert.equal(wishes.length, 3);
});
