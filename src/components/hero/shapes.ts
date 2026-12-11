import { acoruMarkPaths } from "@/components/brand/acoru-mark";

// Drawing primitives for the invention hero. Only the subset of the Canvas API
// listed in `Pen` is used, so the same code also produces public/hero-static.svg.
export type Pen = Pick<CanvasRenderingContext2D,
  "save" | "restore" | "translate" | "scale" | "rotate" | "transform" | "beginPath" | "moveTo" | "lineTo"
  | "quadraticCurveTo" | "arc" | "closePath" | "fill" | "stroke" | "clearRect"
  | "fillStyle" | "strokeStyle" | "lineWidth" | "lineJoin" | "lineCap" | "globalAlpha">;

// #534491, white and light tints of #534491 only (詳細設計書「表現ルール」).
// The box is white so it stands out from the purple background; the mark is purple.
export const heroColors = {
  bg: "#534491",
  top: "#F3F1F9",
  logoFace: "#FFFFFF",
  sideFace: "#DDD8EE",
  inside: "#B9AFDA",
  mark: "#534491",
  thumb: "#DCD8EE",
  line: "#F8F7FB",
  card: "#FDFCFF",
} as const;

// Bounds of the registered Acoru mark inside its 500×500 viewBox.
export const markBounds = { cx: 257, cy: 250, size: 440 } as const;

export function fillMark(pen: Pen) {
  for (const d of Object.values(acoruMarkPaths)) pen.fill(new Path2D(d));
}

export function roundRect(pen: Pen, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2);
  pen.moveTo(x + radius, y);
  pen.lineTo(x + w - radius, y);
  pen.quadraticCurveTo(x + w, y, x + w, y + radius);
  pen.lineTo(x + w, y + h - radius);
  pen.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  pen.lineTo(x + radius, y + h);
  pen.quadraticCurveTo(x, y + h, x, y + h - radius);
  pen.lineTo(x, y + radius);
  pen.quadraticCurveTo(x, y, x + radius, y);
  pen.closePath();
}

// White line art, filled with the background so overlapping parts stay legible.
function solid(pen: Pen, build: () => void) { pen.beginPath(); build(); pen.fill(); pen.stroke(); }
function stroke(pen: Pen, build: () => void) { pen.beginPath(); build(); pen.stroke(); }
function polyline(pen: Pen, points: number[], close = false) {
  pen.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) pen.lineTo(points[i], points[i + 1]);
  if (close) pen.closePath();
}
function circle(pen: Pen, x: number, y: number, r: number) { pen.moveTo(x + r, y); pen.arc(x, y, r, 0, Math.PI * 2); }

function helmet(pen: Pen) {
  solid(pen, () => { pen.moveTo(-36, 12); pen.arc(0, 12, 36, Math.PI, Math.PI * 2); pen.closePath(); });
  solid(pen, () => roundRect(pen, -7, -26, 14, 38, 6));
  solid(pen, () => roundRect(pen, -46, 10, 92, 11, 5));
}

function truck(pen: Pen) {
  solid(pen, () => roundRect(pen, -46, -28, 56, 42, 4));
  solid(pen, () => polyline(pen, [10, -12, 30, -12, 44, 2, 44, 14, 10, 14], true));
  stroke(pen, () => polyline(pen, [16, -6, 28, -6, 35, 1, 16, 1], true));
  for (const x of [-26, 28]) {
    solid(pen, () => circle(pen, x, 18, 9));
  }
}

function laptop(pen: Pen) {
  solid(pen, () => roundRect(pen, -32, -36, 64, 46, 5));
  stroke(pen, () => roundRect(pen, -25, -29, 50, 32, 2));
  solid(pen, () => polyline(pen, [-44, 14, 44, 14, 50, 24, -50, 24], true));
  stroke(pen, () => polyline(pen, [-8, 19, 8, 19]));
}

function report(pen: Pen) {
  solid(pen, () => roundRect(pen, -36, -42, 46, 62, 4));
  stroke(pen, () => { polyline(pen, [-28, -30, 2, -30]); polyline(pen, [-28, -20, 2, -20]); polyline(pen, [-28, -10, -10, -10]); });
  solid(pen, () => roundRect(pen, -6, -6, 48, 42, 5));
  stroke(pen, () => { polyline(pen, [4, 28, 4, 20]); polyline(pen, [16, 28, 16, 12]); polyline(pen, [28, 28, 28, 4]); });
}

function screwdriver(pen: Pen) {
  pen.save();
  pen.rotate(-Math.PI / 4);
  solid(pen, () => roundRect(pen, -10, -50, 20, 38, 8));
  stroke(pen, () => { polyline(pen, [-3, -42, -3, -20]); polyline(pen, [3, -42, 3, -20]); });
  solid(pen, () => roundRect(pen, -6, -12, 12, 7, 2));
  stroke(pen, () => polyline(pen, [0, -5, 0, 34]));
  solid(pen, () => polyline(pen, [-4, 34, 4, 34, 2, 46, -2, 46], true));
  pen.restore();
}

function mop(pen: Pen) {
  stroke(pen, () => polyline(pen, [16, -48, -2, 12]));
  solid(pen, () => roundRect(pen, -30, 12, 52, 12, 4));
  stroke(pen, () => { for (let x = -24; x <= 16; x += 8) polyline(pen, [x, 24, x - 4, 44]); });
}

// Left to right: 建築・運送・開発・現場データ・ビルメンテナンス・清掃.
export const parts = [helmet, truck, laptop, report, screwdriver, mop] as const;
export const partLabels = ["ヘルメット", "トラック", "ノートパソコン", "現場データ", "ドライバー", "モップ"] as const;

// Draws one part centred on the origin in a 100×100 box.
export function drawPart(pen: Pen, index: number) {
  pen.lineWidth = 4.5;
  pen.lineJoin = "round";
  pen.lineCap = "round";
  pen.strokeStyle = heroColors.line;
  pen.fillStyle = heroColors.bg;
  parts[index](pen);
}
