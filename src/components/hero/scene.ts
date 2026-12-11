import { drawPart, fillMark, heroColors, markBounds, parts, roundRect, type Pen } from "./shapes";

// Timeline of the invention hero (詳細設計書「進行表」). Every visual state is
// derived from the progress p alone. The box opening and the parts (p < INTRO_END)
// play once on load; from there on, scrolling drives the case cards, so
// scrolling up or down shows the same picture at the same position.
export const timeline = {
  land: [0, 0.08], open: [0.08, 0.16], parts: [0.16, 0.45], exit: [0.45, 0.55],
  launch: [0.55, 0.62], descend: [0.62, 0.9], handoff: [0.9, 1],
} as const;

export type Rect = { x: number; y: number; w: number; h: number };
export type Point = { x: number; y: number };
// A case card's rect, with its thumbnail rect (relative to the card) when it has one.
export type CardRect = Rect & { thumb?: Rect };
export type SceneLayout = {
  width: number; height: number;
  k: number; cx: number; cy: number; side: number;
  partSize: number; partTargets: Point[];
  cards: CardRect[];
};

export const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const segment = (p: number, [start, end]: readonly [number, number]) => clamp((p - start) / (end - start));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t: number) => t * t * t;
const easeInOut = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function getHeroProgress(top: number, height: number, stageHeight: number) {
  const range = height - stageHeight;
  return range > 0 ? clamp(-top / range) : 0;
}

// Box and parts play on a clock, not on scroll.
export const INTRO_END = timeline.exit[0];
export const INTRO_MS = 2400;

// Scene progress from the intro clock (0..1) and the scroll position (0..1).
// Any scroll takes over from the intro, starting from the finished pose.
export function sceneProgress(scroll: number, intro: number) {
  return scroll > 0 ? INTRO_END + (1 - INTRO_END) * scroll : INTRO_END * clamp(intro);
}

// HTML overlays follow the same timeline as the canvas.
export function overlayState(p: number) {
  return {
    copyOpacity: 1 - segment(p, timeline.exit),
    copyInactive: p > 0.5,
    headOpacity: segment(p, [0.62, 0.7]),
    cardsOpacity: segment(p, [0.9, 0.95]),
    casesActive: p >= 0.9,
  };
}

// A near-cube turned to the left, seen slightly from above.
const yaw = -35 * Math.PI / 180;
const pitch = 22 * Math.PI / 180;
const [cosA, sinA, cosB, sinB] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
type Vec = [number, number, number];
function rotate([x, y, z]: Vec): [number, number] {
  const z1 = -x * sinA + z * cosA;
  return [x * cosA + z * sinA, y * cosB - z1 * sinB];
}

// Unit cube spans -1..1; its screen bounds at scale 1.
const cubeBounds = (() => {
  const xs: number[] = [], ys: number[] = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    const [sx, sy] = rotate([x, y, z]); xs.push(sx); ys.push(-sy);
  }
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
})();

// Fits the box and the arc of parts into the free region beside the copy.
export function getSceneLayout(width: number, height: number, region: Rect, cards: CardRect[] = []): SceneLayout {
  const partSize = Math.max(34, Math.min(84, Math.min(region.w, region.h) * 0.16));
  const side = Math.max(60, Math.min(region.w * 0.36, region.h * 0.34, 240));
  const k = side / 2;
  const cx = region.x + region.w / 2 - (cubeBounds.minX + cubeBounds.maxX) / 2 * k;
  const cy = region.y + region.h - 4 - cubeBounds.maxY * k;
  const [ox, oyRaw] = rotate([0, 1, 0]);
  const opening = { x: cx + ox * k, y: cy - oyRaw * k };
  const room = Math.min(opening.x - region.x, region.x + region.w - opening.x) - partSize / 2 - 2;
  const rx = Math.max(0, Math.min(room, Math.max(side * 0.8 + partSize * 0.6, side * 1.6)));
  const ry = Math.max(partSize, Math.min(opening.y - region.y - partSize / 2 - 4, rx * 0.85));
  const partTargets = parts.map((_, index) => {
    const angle = Math.PI * (0.92 - index * 0.84 / (parts.length - 1));
    return { x: opening.x + rx * Math.cos(angle), y: opening.y - ry * Math.sin(angle) - partSize * 0.3 };
  });
  return { width, height, k, cx, cy, side, partSize, partTargets, cards };
}

function project(layout: SceneLayout, k: number, cy: number, point: Vec): [number, number] {
  const [x, y] = rotate(point);
  return [layout.cx + x * k, cy - y * k];
}

function polygon(pen: Pen, points: [number, number][], color: string) {
  pen.fillStyle = color;
  pen.beginPath();
  points.forEach(([x, y], index) => index ? pen.lineTo(x, y) : pen.moveTo(x, y));
  pen.closePath();
  pen.fill();
}

const area = (points: [number, number][]) => points.reduce((sum, [x, y], i) => {
  const [nx, ny] = points[(i + 1) % points.length];
  return sum + x * ny - nx * y;
}, 0);

function flap(layout: SceneLayout, k: number, cy: number, side: -1 | 1, angle: number) {
  const v: Vec = [-side * Math.cos(angle), Math.sin(angle), 0];
  const corners: Vec[] = [[side, 1, -1], [side, 1, 1], [side + v[0], 1 + v[1], 1], [side + v[0], 1 + v[1], -1]];
  return corners.map((corner) => project(layout, k, cy, corner));
}

function drawBox(pen: Pen, p: number, layout: SceneLayout) {
  const shrink = easeIn(segment(p, [0.62, 0.7]));
  const alpha = 1 - segment(p, [0.62, 0.7]);
  if (alpha <= 0) return;
  const k = layout.k * (1 - 0.55 * shrink);
  const lift = Math.sin(Math.PI * segment(p, timeline.land)) * layout.side * 0.1;
  const cy = layout.cy - lift + (layout.k - k) * 0.6;
  const angle = easeInOut(segment(p, timeline.open)) * Math.PI * 150 / 180;
  const P = (point: Vec) => project(layout, k, cy, point);
  const logoFace = [P([-1, -1, 1]), P([1, -1, 1]), P([1, 1, 1]), P([-1, 1, 1])];
  const sideFace = [P([1, -1, 1]), P([1, -1, -1]), P([1, 1, -1]), P([1, 1, 1])];
  const opening = [P([-1, 1, -1]), P([1, 1, -1]), P([1, 1, 1]), P([-1, 1, 1])];
  const paintFlap = (side: -1 | 1) => {
    const points = flap(layout, k, cy, side, angle);
    // A closed flap shows its top; once its winding flips we see its inside.
    const closed = Math.sign(area(flap(layout, k, cy, side, 0)));
    polygon(pen, points, Math.sign(area(points)) === closed ? heroColors.top : heroColors.inside);
  };

  pen.save();
  pen.globalAlpha = alpha;
  const backFlapBehind = angle > Math.PI / 2;
  if (backFlapBehind) paintFlap(-1);
  polygon(pen, logoFace, heroColors.logoFace);
  polygon(pen, sideFace, heroColors.sideFace);
  // The registered mark, mapped onto the left face without redrawing it.
  const scale = 1.5 / markBounds.size;
  const [ox, oy] = P([-markBounds.cx * scale, markBounds.cy * scale, 1]);
  const [ux, uy] = P([(1 - markBounds.cx) * scale, markBounds.cy * scale, 1]);
  const [vx, vy] = P([-markBounds.cx * scale, (markBounds.cy - 1) * scale, 1]);
  pen.save();
  pen.transform(ux - ox, uy - oy, vx - ox, vy - oy, ox, oy);
  pen.fillStyle = heroColors.mark;
  fillMark(pen);
  pen.restore();
  if (angle > 0) polygon(pen, opening, heroColors.inside);
  if (!backFlapBehind) paintFlap(-1);
  paintFlap(1);
  pen.restore();
}

function openingPoint(layout: SceneLayout): Point {
  const [x, y] = project(layout, layout.k, layout.cy, [0, 1, 0]);
  return { x, y };
}

function drawParts(pen: Pen, p: number, layout: SceneLayout) {
  const origin = openingPoint(layout);
  layout.partTargets.forEach((target, index) => {
    const start = timeline.parts[0] + index * 0.04;
    const travel = segment(p, [start, start + 0.09]);
    const leave = easeIn(segment(p, [timeline.exit[0] + index * 0.012, timeline.exit[0] + 0.04 + index * 0.012]));
    if (travel <= 0 || leave >= 1) return;
    const t = easeOut(travel);
    const control = { x: mix(origin.x, target.x, 0.35), y: Math.min(origin.y, target.y) - layout.partSize * 1.2 };
    const x = (1 - t) ** 2 * origin.x + 2 * (1 - t) * t * control.x + t * t * target.x;
    const y = (1 - t) ** 2 * origin.y + 2 * (1 - t) * t * control.y + t * t * target.y;
    const size = layout.partSize * (0.35 + 0.65 * t) * (1 - leave);
    pen.save();
    pen.globalAlpha = Math.min(1, travel * 4);
    pen.translate(x, y);
    pen.rotate((1 - t) * 0.6 * (index < parts.length / 2 ? -1 : 1));
    pen.scale(size / 100, size / 100);
    drawPart(pen, index);
    pen.restore();
  });
}

export function drawCard(pen: Pen, { x, y, w, h, thumb }: CardRect) {
  pen.fillStyle = heroColors.card;
  pen.beginPath(); roundRect(pen, x, y, w, h, 16); pen.fill();
  // The thumbnail stands in for the case's hero image until the HTML card takes over.
  let top = y, height = h;
  if (thumb) {
    pen.fillStyle = heroColors.thumb;
    pen.beginPath(); roundRect(pen, x + thumb.x, y + thumb.y, thumb.w, thumb.h, Math.min(16, thumb.h / 4)); pen.fill();
    const below = thumb.y + thumb.h;
    // Side-by-side (phones): text runs right of the thumbnail; stacked: below it.
    if (thumb.x + thumb.w < w * 0.5) { x += thumb.x + thumb.w; w -= thumb.x + thumb.w; }
    else { top = y + below; height = h - below; }
  }
  const unit = Math.min(height * 0.14, 18);
  const pad = Math.min(w, height) * 0.12;
  pen.fillStyle = heroColors.bg;
  pen.beginPath(); roundRect(pen, x + pad, top + pad, w * 0.36, unit, unit / 2); pen.fill();
  pen.save();
  pen.globalAlpha *= 0.2;
  for (const [row, length] of [[2.2, 0.5], [3.6, 0.82], [4.8, 0.64]] as const) {
    if (pad + unit * (row + 0.62) > height) break;
    pen.beginPath(); roundRect(pen, x + pad, top + pad + unit * row, (w - pad * 2) * length, unit * 0.62, unit * 0.31); pen.fill();
  }
  pen.restore();
}

function drawCards(pen: Pen, p: number, layout: SceneLayout) {
  const origin = openingPoint(layout);
  const small = { w: layout.side * 0.5, h: layout.side * 0.31 };
  layout.cards.forEach((target, index) => {
    // 5. 打ち上げ: short upward throw out of the top edge.
    const throwStart = timeline.launch[0] + index * 0.02;
    const thrown = segment(p, [throwStart, throwStart + 0.03]);
    if (thrown > 0 && thrown < 1) {
      const t = easeIn(thrown);
      drawCard(pen, {
        x: mix(origin.x, origin.x + (index - 1) * layout.side * 0.6, t) - small.w / 2,
        y: mix(origin.y - small.h / 2, -small.h - 8, t), ...small,
      });
    }
    // 6. 着地: downward only, onto the HTML card's exact rect.
    const fallStart = 0.64 + index * 0.06;
    const fall = segment(p, [fallStart, fallStart + 0.14]);
    const fade = 1 - segment(p, [0.93, 1]);
    if (fall > 0 && fade > 0) {
      pen.save();
      pen.globalAlpha = fade;
      drawCard(pen, { ...target, y: mix(-target.h - 24, target.y, easeOut(fall)) });
      pen.restore();
    }
  });
}

export function drawScene(pen: Pen, p: number, layout: SceneLayout) {
  pen.clearRect(0, 0, layout.width, layout.height);
  if (p >= 1) return;
  drawBox(pen, p, layout);
  drawParts(pen, p, layout);
  drawCards(pen, p, layout);
}

// 箱とパーツが並んだ完成形（静止画・OGP用）。
export const STATIC_PROGRESS = INTRO_END;
