import { acoruMarkPaths } from "@/components/brand/acoru-mark";
import "./mission-projection.css";

// About のミッション。ロゴが輪郭から描かれて灯り、その下に引かれた一本の線から
// ミッションが1行ずつせり上がる。JS を使わない CSS アニメーションで、読み込み時に一度だけ再生する。
// 動きを減らす設定のときは、最初から完成形を表示する。
export function MissionProjection({ mission }: { mission: string }) {
  const lines = mission.split(/(?<=、)/);
  return (
    <section className="mp" aria-labelledby="mp-label">
      <div className="mp-stage">
        <div className="mp-halo" aria-hidden="true" />
        <svg className="mp-mark" viewBox="0 0 500 500" aria-hidden="true">
          {Object.values(acoruMarkPaths).map((d) => <path key={d} d={d} pathLength={1} />)}
        </svg>
        <span className="mp-rule" aria-hidden="true" />
        <p id="mp-label" className="mp-label" lang="en">MISSION</p>
        <p className="mp-text">
          {lines.map((line, index) => (
            <span key={line} className="mp-line">
              <span className="mp-line-inner" style={{ animationDelay: `${1.7 + index * 0.18}s` }}>{line}</span>
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
