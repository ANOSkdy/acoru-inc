// node scripts/build-hero-assets.mjs
// Renders the finished pose of the invention hero (box and six parts) with the
// same drawing code as the page, as public/hero-static.svg (reduced motion and
// no-JS fallback) and public/acoru-og.png (1200×630 OGP image shared by all pages).
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Path2D only needs to carry the SVG path data through to the recorder.
class Path2D { constructor(d) { this.d = d; } }

const modules = new Map();
function load(relative) {
  if (modules.has(relative)) return modules.get(relative);
  const source = readFileSync(join(root, relative), "utf8");
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
  const exports = {};
  modules.set(relative, exports);
  const resolve = (name) => name === "@/components/brand/acoru-mark" ? "src/components/brand/acoru-mark.ts" : join(dirname(relative), `${name}.ts`).replaceAll("\\", "/");
  vm.runInNewContext(outputText, { exports, Path2D, Math, Object, require: (name) => load(resolve(name)) });
  return exports;
}

// Records the Canvas calls used by the hero as SVG elements.
class SvgPen {
  fillStyle = "#000"; strokeStyle = "#000"; lineWidth = 1; lineJoin = "miter"; lineCap = "butt"; globalAlpha = 1;
  elements = []; stack = []; matrix = [1, 0, 0, 1, 0, 0]; d = ""; current = null;
  save() { this.stack.push({ matrix: [...this.matrix], fillStyle: this.fillStyle, strokeStyle: this.strokeStyle, lineWidth: this.lineWidth, lineJoin: this.lineJoin, lineCap: this.lineCap, globalAlpha: this.globalAlpha }); }
  restore() { Object.assign(this, this.stack.pop()); }
  transform(a, b, c, d, e, f) {
    const [m0, m1, m2, m3, m4, m5] = this.matrix;
    this.matrix = [m0 * a + m2 * b, m1 * a + m3 * b, m0 * c + m2 * d, m1 * c + m3 * d, m0 * e + m2 * f + m4, m1 * e + m3 * f + m5];
  }
  translate(x, y) { this.transform(1, 0, 0, 1, x, y); }
  scale(x, y) { this.transform(x, 0, 0, y, 0, 0); }
  rotate(angle) { this.transform(Math.cos(angle), Math.sin(angle), -Math.sin(angle), Math.cos(angle), 0, 0); }
  clearRect() {}
  point(x, y) { const [a, b, c, d, e, f] = this.matrix; return [a * x + c * y + e, b * x + d * y + f]; }
  get unit() { const [a, b, c, d] = this.matrix; return Math.sqrt(Math.abs(a * d - b * c)); }
  n(value) { return Math.round(value * 100) / 100; }
  beginPath() { this.d = ""; this.current = null; }
  moveTo(x, y) { const [px, py] = this.point(x, y); this.d += `M${this.n(px)} ${this.n(py)}`; this.current = [px, py]; }
  lineTo(x, y) { const [px, py] = this.point(x, y); this.d += `L${this.n(px)} ${this.n(py)}`; this.current = [px, py]; }
  quadraticCurveTo(cx, cy, x, y) {
    const [qx, qy] = this.point(cx, cy), [px, py] = this.point(x, y);
    this.d += `Q${this.n(qx)} ${this.n(qy)} ${this.n(px)} ${this.n(py)}`; this.current = [px, py];
  }
  arc(x, y, r, start, end, anticlockwise = false) {
    const [cx, cy] = this.point(x, y);
    const radius = r * this.unit, turn = Math.atan2(this.matrix[1], this.matrix[0]);
    let sweep = anticlockwise ? start - end : end - start;
    if (sweep < 0) sweep += Math.PI * 2;
    if (sweep > Math.PI * 2) sweep = Math.PI * 2;
    const at = (angle) => [cx + radius * Math.cos(angle + turn), cy + radius * Math.sin(angle + turn)];
    const [sx, sy] = at(start);
    this.d += this.current ? `L${this.n(sx)} ${this.n(sy)}` : `M${this.n(sx)} ${this.n(sy)}`;
    const direction = anticlockwise ? -1 : 1;
    // A full circle needs two arc commands.
    const steps = sweep >= Math.PI * 2 - 1e-9 ? [Math.PI, Math.PI] : [sweep];
    let angle = start;
    for (const step of steps) {
      angle += direction * step;
      const [ex, ey] = at(angle);
      this.d += `A${this.n(radius)} ${this.n(radius)} 0 ${step > Math.PI ? 1 : 0} ${anticlockwise ? 0 : 1} ${this.n(ex)} ${this.n(ey)}`;
      this.current = [ex, ey];
    }
  }
  closePath() { this.d += "Z"; }
  opacity() { return this.globalAlpha < 1 ? ` opacity="${this.n(this.globalAlpha)}"` : ""; }
  fill(path) {
    if (path instanceof Path2D) {
      const m = this.matrix.map((value) => Math.round(value * 10000) / 10000).join(" ");
      this.elements.push(`<path d="${path.d}" transform="matrix(${m})" fill="${this.fillStyle}"${this.opacity()}/>`);
      return;
    }
    this.elements.push(`<path d="${this.d}" fill="${this.fillStyle}"${this.opacity()}/>`);
  }
  stroke() {
    this.elements.push(`<path d="${this.d}" fill="none" stroke="${this.strokeStyle}" stroke-width="${this.n(this.lineWidth * this.unit)}" stroke-linejoin="${this.lineJoin}" stroke-linecap="${this.lineCap}"${this.opacity()}/>`);
  }
}

const { drawScene, getSceneLayout, STATIC_PROGRESS } = load("src/components/hero/scene.ts");
const { partLabels } = load("src/components/hero/shapes.ts");

function renderSvg(width, height) {
  const pen = new SvgPen();
  const layout = getSceneLayout(width, height, { x: 8, y: 8, w: width - 16, h: height - 16 });
  drawScene(pen, STATIC_PROGRESS, layout);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="Acoruのロゴ入りの箱と、${partLabels.join("・")}">\n${pen.elements.join("\n")}\n</svg>\n`;
}

const svg = renderSvg(640, 560);
writeFileSync(join(root, "public/hero-static.svg"), svg);
console.log("wrote public/hero-static.svg", `${svg.length} bytes`);

// OGP: brand copy, the white registered mark and the finished pose on #534491.
const { chromium } = require("playwright");
const { brandMessage } = load("src/lib/messaging.ts");
const mark = readFileSync(join(root, "public/brand/acoru-mark-white.png")).toString("base64");
const html = `<!doctype html><html lang="ja"><body style="margin:0">
<div style="width:1200px;height:630px;box-sizing:border-box;padding:64px 72px;background:#534491;color:#F8F7FB;font-family:'Noto Sans JP',sans-serif;display:flex;justify-content:space-between;align-items:stretch">
  <div style="display:flex;flex-direction:column;justify-content:space-between;width:600px">
    <div style="font-size:54px;font-weight:900;line-height:1.35;word-break:keep-all;overflow-wrap:anywhere">${brandMessage.replace("ことが", "ことが<br>").replace("、", "、<br>")}</div>
    <div style="display:flex;align-items:center;gap:20px;font-size:28px;font-weight:700;color:#F8F7FB">
      <img src="data:image/png;base64,${mark}" style="height:64px">
      <div>Acoru合同会社<div style="font-size:22px;font-weight:400;color:#DCD8EE">acoru.jp</div></div>
    </div>
  </div>
  <img src="data:image/svg+xml;base64,${Buffer.from(renderSvg(480, 500)).toString("base64")}" style="width:480px;height:500px">
</div></body></html>`;
// Uses an installed Edge or Chrome when Playwright has not downloaded its own browser.
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "msedge" })).catch(() => chromium.launch({ channel: "chrome" }));
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: join(root, "public/acoru-og.png") });
await browser.close();
console.log("wrote public/acoru-og.png");
