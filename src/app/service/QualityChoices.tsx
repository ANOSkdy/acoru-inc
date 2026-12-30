import { qualityHref, topics } from "@/lib/quality-flow";
import { notoSansJp } from "@/lib/knowledge-font";
import { QualityLink, QualityView } from "../quality-events";
import "../knowledge/brand.generated.css";
import "./quality.css";

export function QualityChoices({ origin }: { origin: string }) {
  return (
    <section className={`quality-scope quality-choices ${notoSansJp.className}`} aria-labelledby="quality-question">
      <QualityView origin={origin} step="quality_view" />
      <h2 id="quality-question">本番前に何を確かめたいですか？</h2>
      <p>気になる項目を選ぶと、相談文の下書きが開きます。業務を一つ伺い、確認する範囲と費用をご案内します。</p>
      <div>
        {topics.map(topic => (
          <QualityLink key={topic.key} origin={origin} step="contact_click"
            href={qualityHref(origin, "service", topic.key)} className="quality-choice">
            {topic.name} <span aria-hidden="true">→</span>
          </QualityLink>
        ))}
      </div>
      <p>診断後は、問題を再現する手順と、修正の優先順位をまとめてお渡しします。</p>
      <QualityLink origin={origin} step="contact_click" href={qualityHref(origin, "service", "estimate")} className="quality-cost">
        まずは診断の範囲・費用を相談する
      </QualityLink>
    </section>
  );
}

export function ServiceContact({ origin }: { origin: string }) {
  return (
    <div className={`quality-scope ${notoSansJp.className}`}>
      <QualityLink className="quality-button" origin={origin} step="contact_click" href={qualityHref(origin, "service")}>
        品質診断について相談する
      </QualityLink>
    </div>
  );
}
