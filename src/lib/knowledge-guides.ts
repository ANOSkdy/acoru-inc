import { knowledgeTopic } from "@/lib/news-editorial";
import type { NewsItem } from "@/lib/content";

const outsourcing = "hokkaido-business-system-outsourcing-checklist";
const reports = "construction-daily-report-ai-code-quality";
const acceptance = "business-system-acceptance-check-for-managers";
const division = "business-system-in-house-or-outsourcing";
const handover = "business-system-maintenance-handover";
const totals = "business-system-quality-report-discrepancies";
const testing = "ai-development-completion-test-checklist";
const access = "business-system-access-permission-review";
const scope = "ai-development-requirements-scope-control";
const planning = "hokkaido-sme-ai-development-planning";
const costs = "business-system-development-operating-costs";
const release = "business-system-go-live-checklist";

const destinations = {
  "data-foundation": "業務データ診断",
  "genba-dx-design": "デジタル顧問",
  "system-quality": "業務システムの品質診断",
};

type Guide = { service: keyof typeof destinations; title: string; lead: string; next: string[] };
const guides = new Map<string, Guide>([
  [outsourcing, {
    service: "data-foundation", title: "見積もりを頼む前に、何を伝えますか？",
    lead: "今使っている伝票をもとに、開発会社に任せる範囲と社内に残す作業を整理します。",
    next: [division, handover, acceptance],
  }],
  [reports, {
    service: "system-quality", title: "日報の稼働時間が手計算と合わないときに",
    lead: "打刻から集計表までをたどり、どの条件で差が出るかを確認します。",
    next: [totals, testing, access],
  }],
  [acceptance, {
    service: "system-quality", title: "納品されたシステムの合否に迷ったら",
    lead: "受入条件と実際の処理結果を照らし合わせ、利用開始前に直したい点を整理します。",
    next: [release, access, handover, testing],
  }],
  [division, {
    service: "genba-dx-design", title: "社内と開発会社の分担を決めたい方へ",
    lead: "仕様を決める人、日々の問い合わせを受ける人、改修を頼む先を一緒に整理します。",
    next: [handover, outsourcing, costs, scope],
  }],
  [handover, {
    service: "genba-dx-design", title: "担当者が替わっても業務を続けるには",
    lead: "引き継ぐ記録、困ったときの連絡先、社内で判断する範囲を洗い出します。",
    next: [access, division, costs, acceptance],
  }],
  [totals, {
    service: "system-quality", title: "点検件数は合うのに、なぜ漏れるのか",
    lead: "予定表と完了報告を点検先ごとに照合し、重複や未完了が集計で見落とされる条件を調べます。",
    next: [access, reports, handover],
  }],
  [testing, {
    service: "system-quality", title: "AIの完了報告を、どう確かめますか？",
    lead: "日報の受付番号を手がかりに、登録した内容を後から検索できるか、担当者ごとに正しく表示されるかを確かめます。",
    next: [access, acceptance, scope],
  }],
  [access, {
    service: "system-quality", title: "役割ごとに見える情報を確認したい方へ",
    lead: "承認済みのテスト環境で、閲覧・変更・出力の範囲が社内の取り決めに合うかを確認します。",
    next: [handover, testing, totals],
  }],
  [scope, {
    service: "data-foundation", title: "AIに頼む範囲を絞りたい方へ",
    lead: "実際の帳票と担当者の判断をもとに、自動化する工程と人が確認する工程を切り分けます。",
    next: [testing, division, planning, access],
  }],
  [planning, {
    service: "data-foundation", title: "最初に試す業務を一つ選ぶには",
    lead: "現場の記録と手作業を洗い出し、改善の前後を比べる指標を決めます。",
    next: [scope, division, reports],
  }],
  [costs, {
    service: "genba-dx-design", title: "見積書の外にある運用負担を調べるには",
    lead: "毎月の集計、利用者の追加、問い合わせ対応まで含めて分担を整理します。",
    next: [division, handover, outsourcing],
  }],
  [release, {
    service: "system-quality", title: "本番に切り替えてよいか迷ったら",
    lead: "業務を止めるおそれがある項目と、切り替え後に確認できる項目を整理します。",
    next: [acceptance, access, handover],
  }],
]);

export function guideFor(slug: string) {
  const guide = guides.get(slug);
  return guide && { ...guide, name: destinations[guide.service] };
}

// Only the current published CMS list can supply a link or a title.
export function relatedKnowledge(article: NewsItem, published: NewsItem[]) {
  const preferred = guides.get(article.slug)?.next ?? [];
  const rank = (item: NewsItem) => {
    const index = preferred.indexOf(item.slug);
    if (index >= 0) return index;
    return preferred.length + Number(knowledgeTopic(item.category) !== knowledgeTopic(article.category));
  };
  return published.filter(item => item.slug !== article.slug && knowledgeTopic(item.category))
    .sort((a, b) => rank(a) - rank(b)).slice(0, 3);
}
