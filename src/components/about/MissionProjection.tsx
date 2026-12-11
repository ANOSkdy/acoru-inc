import { acoruMarkPaths } from "@/components/brand/acoru-mark";
import "./mission-projection.css";

// About のミッション。ロゴから伸びる光がミッションを映し出す。
// JS を使わない CSS アニメーションで、読み込み時に一度だけ再生する。
// 動きを減らす設定のときは、最初から完成形を表示する。
export function MissionProjection({ mission }: { mission: string }) {
  const lines = mission.split(/(?<=、)/);
  return (
    <section className="mp" aria-labelledby="mp-label">
      <div className="mp-stage">
        <svg className="mp-mark" viewBox="0 0 500 500" aria-hidden="true">
          {Object.values(acoruMarkPaths).map((d) => <path key={d} d={d} />)}
        </svg>
        <div className="mp-beam" aria-hidden="true" />
        <div className="mp-screen">
          <p id="mp-label" className="mp-label" lang="en">MISSION</p>
          <p className="mp-text">
            {lines.map((line, index) => (
              <span key={line} className="mp-line" style={{ animationDelay: `${1.25 + index * 0.35}s` }}>{line}</span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
