// 公開メッセージの正本。HP・カタログ・署名・提案書と一字一句そろえるため、ここ以外で文言を書き換えない。
// 2026-12 ブランド刷新（詳細設計書「Acoru公式サイト刷新」）。旗印から逆算して全ページの見出しを書く。
export const brandMessage = "「こんなことができたらいいな」を、発明する。";
export const valueMessage = "日々の仕事の困りごとから、まだ世の中にないサービスの構想まで。技術と創造力で、企業の想像を形にする。";

// 全ページ共通の相談導線。業務データ診断の案内は各ページの本文に残す。
export const primaryCta = { label: "アイデアを相談する", href: "/contact" } as const;

// 事業の2軸と継続支援。/service の見出しIDと対応させる。
export const businessAxes = [
  {
    id: "system",
    title: "仕組みの発明",
    en: "BUSINESS APPLICATION",
    lead: "日々の業務の「できたらいいな」を、現場で使い続けられる仕組みにします。",
    short: "紙・Excel・手作業を、ひとつの流れに",
    items: ["業務システム開発", "業務データ基盤", "AI・IoT活用", "業務自動化"],
    href: "/service#system",
  },
  {
    id: "product",
    title: "事業の発明",
    en: "DIGITAL PRODUCT",
    lead: "企業のアイデアを、新しい事業にします。構想の整理から、使われるプロダクトに育つまで。",
    short: "アイデアを、使われるサービスに",
    items: ["プロダクト企画", "Webアプリ開発", "ユーザー行動分析", "プロダクトグロース"],
    href: "/service#product",
  },
] as const;

export const nurtureAxis = {
  id: "nurture",
  title: "発明を、育てる",
  lead: "生まれた仕組みとプロダクトを、使い続けられる形に育てます。",
  short: "使いながら、良くし続ける",
  items: ["デジタル顧問", "保守運用", "継続改善"],
  href: "/service#nurture",
} as const;

// トップの「こんなことができたらいいな」の例。3項目の枠組みは旧「入口（3つの型）」を引き継ぐ。
export const wishes = [
  { wish: "月末を待たずに、会社の利益が分かる", detail: "現場の記録がそのまま集計につながり、案件の赤字に決算前から気づける。" },
  { wish: "スマホをかざすだけで、日報が完成する", detail: "現場でタグにスマホをかざした記録が、転記なしで日報と集計になる。" },
  { wish: "手書きの出勤簿から、給与計算ができる", detail: "書き慣れた出勤簿はそのままに、手での転記をせずに給与計算へつなげる。" },
] as const;

// ご紹介いただく方へ：紹介先の会社に当てはまる状況。
export const referralSignals = [
  "月末の日報処理や集計に、毎月何日もかかっている",
  "案件の赤字に、決算が近づくまで気づけない",
  "紙の出勤簿や納品書を、手で転記している",
  "新しいサービスや事業のアイデアを、形にする相手を探している",
] as const;

// 85%はスギムラ建機事例でのみ使う。
export const sugimuraEvidence = {
  company: "スギムラ建機",
  label: "事務作業の負担",
  value: "約85%削減",
  href: "/cases/sugimura-kenki-nfc-nippo",
} as const;

// 料金の正本（税抜）。「約」ではなく「〜」表記で統一する。
// 業務システムのベーシックが Osasal。段階別の料金は表示しない。
// HP制作・スポット対応はサイトに掲載しない。
export const servicePlans = [
  { label: "診断（単発）", name: "業務データ診断", note: "記録と手作業の流れを洗い出す", price: "15万円", href: "/service/data-foundation" },
  { label: "月額｜システムあり", name: "業務システム", note: "Osasal（AI日報）など", price: "月額7万円〜", href: "/service/rfid-ai-nippo" },
  { label: "月額｜システムなし", name: "デジタル顧問", note: "社外の相談役として伴走", price: "月額7万円〜", href: "/service/genba-dx-design" },
] as const;

export const pricingNote = "価格はすべて税抜です。業務システムの初期費用、正式な金額と支援の範囲は、お問い合わせ時にご案内します。";

// 導入事例の「課題→実現したこと」。見出しは「社名｜実現したこと」の形で使う。
// 数字は確定した事例のもの（スギムラ建機の約85%）だけを使う。
export type CaseHighlight = { company: string; achieved: string; challenge: string; tag?: string };
export const caseHighlights: Record<string, CaseHighlight> = {
  "jr-hokkaido-system-renewal": {
    company: "JR北海道 業務システム刷新支援",
    achieved: "現場の要望を、新しい業務システムの稼働までつなぐ",
    challenge: "業務部門・システム管理部門・開発担当の要望と前提をそろえ、移行と利用開始の判断につなげる必要があった。",
    tag: "鉄道・交通インフラ",
  },
  "sugimura-kenki-nfc-nippo": {
    company: "スギムラ建機",
    achieved: "スマホをかざすだけで、日報が完成する",
    challenge: "紙の日報作成と手作業の集計が、現場と事務の負担や記入ミスにつながっていた。",
    tag: "建設・事務作業 約85%削減",
  },
  "jr-hokkaido-sier-collaboration": {
    company: "NTTデータ北海道とのJR北海道向けプロジェクト参画",
    achieved: "共同受注で、大規模プロジェクトの移行と試験を支える",
    challenge: "業務・技術・利用者の視点をそろえ、会議で決まった方針を具体的な確認と作業につなげる必要があった。",
    tag: "鉄道・SIer協業",
  },
  "jr-hokkaido-security-training": {
    company: "JR北海道 情報セキュリティ教材整備",
    achieved: "読んでも聞いても分かる、情報セキュリティ教材になる",
    challenge: "スライドで読む文章と音声で聞く原稿の違いを踏まえ、受講者が理解しやすい教材にする必要があった。",
  },
  "case-2": {
    company: "札幌の小売企業",
    achieved: "少人数でも、データに基づく販促と在庫管理ができる",
    challenge: "人手不足のなか、多様な顧客ニーズに従来の手法で応えることが難しくなっていた。",
  },
  "case-3": {
    company: "CAR SHUZO",
    achieved: "営業時間外も、お客様の最初の問い合わせに応えられる",
    challenge: "限られた人数で、広い商圏の顧客対応と営業を続ける必要があった。",
  },
  "case-6": {
    company: "北海道のインフラ企業",
    achieved: "社員がMicrosoft 365・Azureを使いこなし、業務に生かせる",
    challenge: "熟練者の引退が進むなか、ICT人材を育てながら業務を続ける必要があった。",
  },
  "case-5": {
    company: "インフラ企業",
    achieved: "部門ごとに分かれていた情報を、ひとつの場所で共有できる",
    challenge: "部門ごとにツールが乱立し、情報が分断されていた。",
  },
  "case-7": {
    company: "海外カスタマーサポート拠点",
    achieved: "社内から育てたチームで、海外のサポート拠点を立ち上げる",
    challenge: "現地で専門人材が見つからず、多国籍チームの意思疎通にも課題があった。",
  },
  "case-8": {
    company: "製薬企業",
    achieved: "部門ごとのデータを集め、ひとつの基盤で分析できる",
    challenge: "ツールの乱立でデータが分断され、形式もそろっていなかった。",
  },
  "case-4": {
    company: "辰和運輸",
    achieved: "現場名で検索するだけで、地図と顧客情報が分かる",
    challenge: "顧客台帳と実際の現場の場所がひも付いておらず、担当者の知識に頼っていた。",
  },
  "takase-setsubi-delivery-note-management": {
    company: "タカセ設備",
    achieved: "確認が必要な納品書の明細だけを、すぐに見つけられる",
    challenge: "月100〜150枚ほどの納品書をExcel台帳と目視で見比べ、変更を探して転記していた。",
  },
};

export function caseHeadline(slug: string, fallback: string) {
  const highlight = caseHighlights[slug];
  return highlight ? `${highlight.company}｜${highlight.achieved}` : fallback;
}

// トップのヒーローに着地する事例。現行スライダーと同じ3件・同じ順番。
export const featuredCaseSlugs = ["jr-hokkaido-system-renewal", "sugimura-kenki-nfc-nippo", "jr-hokkaido-sier-collaboration"] as const;

// 各ページの title・description。og:title・og:description も同じ文言にする。
// title は「価値の言葉｜検索される言葉｜社名」。ブランドの言葉を前半、検索語を後半に置く。
export const pageMeta = {
  home: {
    title: "「こんなことができたらいいな」を、発明する。| 北海道の業務システム開発・業務データ活用 | Acoru合同会社",
    description: "日々の仕事の困りごとから、新しいサービスの構想まで。札幌のAcoruが、建設・運送・ビルメンテナンスなど北海道の中小企業の「できたらいいな」を、業務システムとAIで形にします。",
  },
  service: {
    title: "サービス・料金 | 業務システム開発・デジタルプロダクト開発 | Acoru合同会社",
    description: "日々の業務の困りごとは「仕組みの発明」、新しい事業の構想は「事業の発明」で形にします。業務データ診断（15万円）、Osasal（月額7万円〜）、デジタル顧問（月額7万円〜）。価格は税抜です。",
  },
  about: {
    title: "Acoruについて | 札幌の業務システム・プロダクト開発会社 | Acoru合同会社",
    description: "「こんなことができたらいいな」を形にする、札幌のAcoru合同会社。北海道の中小企業の業務システム開発とデジタルプロダクト開発を、ミッションと進め方、会社情報とともにご紹介します。",
  },
  cases: {
    title: "導入事例 | 建設・運送・ビルメンテナンスの業務改善 | Acoru合同会社",
    description: "現場の「できたらいいな」が、形になった記録です。スマホをかざすだけで日報が完成するAI日報、JR北海道向け業務システム刷新、納品書確認のAI活用など、北海道の企業の取り組みをご紹介します。",
  },
  contact: {
    title: "お問い合わせ | アイデア段階からのご相談 | Acoru合同会社",
    description: "やりたいことが固まっていなくても大丈夫です。日々の業務の困りごとから新しいサービスの構想まで、アイデアの段階からAcoruにご相談ください。紙やExcelのままでも構いません。",
  },
} as const;

// 全ページ共通のOGP画像（箱とパーツが並んだ完成形）。scripts/build-hero-assets.mjs で生成する。
export const ogImage = { url: "/acoru-og.png", width: 1200, height: 630, alt: `${brandMessage} Acoru合同会社` } as const;

// Next.js の metadata に title・description・OGP をまとめて入れる。
export function pageMetadata(key: keyof typeof pageMeta, url: string) {
  const { title, description } = pageMeta[key];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { type: "website" as const, url, title, description, siteName: "Acoru合同会社", locale: "ja_JP", images: [ogImage] },
    twitter: { card: "summary_large_image" as const, title, description, images: [ogImage] },
  };
}
