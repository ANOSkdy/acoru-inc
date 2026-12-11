import { acoruMarkPaths } from "@/components/brand/acoru-mark";
import "./service-hero.css";

// サービスのヒーロー：設計図の上で「仕組み」のモジュールが組み上がり、「事業」のグラフが伸び、
// 中央の Acoru でつながる。JS を使わない CSS アニメーションで、読み込み時に一度だけ再生する。
// 動きを減らす設定のときは、最初から完成形を表示する。
const modules = [0, 1, 2].flatMap((row) => [0, 1].map((col) => ({ x: 40 + row * 56, y: 120 + col * 56 })));
const bars = [{ x: 300, h: 50 }, { x: 336, h: 82 }, { x: 372, h: 116 }];

export function ServiceHero({ titles, lead }: { titles: readonly string[]; lead: string }) {
  return (
    <section className="svh" aria-labelledby="svh-title" data-motion-hero="">
      <div className="svh-copy">
        <p className="svh-label">サービス・料金</p>
        <h1 id="svh-title">
          {titles.map((title, index) => (
            <span key={title} className="svh-line" style={{ animationDelay: `${0.3 + index * 0.35}s` }}>{title}</span>
          ))}
        </h1>
        <p className="svh-lead">{lead}</p>
      </div>
      <svg className="svh-art" viewBox="0 0 440 300" aria-hidden="true">
        <defs>
          <radialGradient id="svh-grid-fade">
            <stop offset="0.45" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
          <mask id="svh-grid-mask"><rect width="440" height="300" fill="url(#svh-grid-fade)" /></mask>
        </defs>
        <g className="svh-grid" mask="url(#svh-grid-mask)">
          {Array.from({ length: 12 }, (_, i) => <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="300" />)}
          {Array.from({ length: 8 }, (_, i) => <line key={`h${i}`} x1="0" y1={i * 40} x2="440" y2={i * 40} />)}
        </g>
        {modules.map(({ x, y }, i) => (
          <rect key={`${x}-${y}`} className="svh-module" x={x} y={y} width="44" height="44" rx="8" pathLength="1"
            style={{ animationDelay: `${0.3 + i * 0.08}s, ${1 + i * 0.08}s` }} />
        ))}
        <text className="svh-caption" x="124" y="258">仕組み</text>
        {bars.map(({ x, h }, i) => (
          <rect key={x} className="svh-bar" x={x} y={232 - h} width="24" height={h} rx="4" style={{ animationDelay: `${1.2 + i * 0.12}s` }} />
        ))}
        <polyline className="svh-trend" points="288,146 320,112 352,124 404,70" pathLength="1" />
        <polyline className="svh-trend svh-trend-head" points="388,70 404,70 404,86" pathLength="1" />
        <text className="svh-caption" x="348" y="258">事業</text>
        <line className="svh-link" x1="196" y1="148" x2="216" y2="148" pathLength="1" />
        <line className="svh-link" x1="280" y1="148" x2="296" y2="148" pathLength="1" />
        <g className="svh-badge">
          <circle className="svh-ring" cx="248" cy="148" r="30" />
          <circle cx="248" cy="148" r="30" fill="#FFFFFF" />
          <g transform="translate(226 126) scale(0.088)" fill="#534491">
            {Object.values(acoruMarkPaths).map((d) => <path key={d} d={d} />)}
          </g>
        </g>
      </svg>
    </section>
  );
}
