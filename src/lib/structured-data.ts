import type { Case, NewsItem } from "@/lib/content";
import { caseUrl } from "@/lib/case-urls";
import { brandMessage } from "@/lib/messaging";
import { articlePath, knowledgeTopic, newsEditorial } from "@/lib/news-editorial";

export const ORGANIZATION_ID = "https://acoru.jp/#organization";

// ロゴと住所はリポジトリ内の既存情報を使用する。
export const organizationDetails = {
  logo: "https://acoru.jp/acoru-wide-logo.png",
  address: {
    "@type": "PostalAddress",
    addressRegion: "北海道",
    addressLocality: "札幌市中央区",
    streetAddress: "南5条西15丁目2-3",
    postalCode: "064-0805",
    addressCountry: "JP",
  },
  sameAs: ["https://x.com/acoru_inc", "https://note.com/anoskdy"],
};

function isAbsoluteUrl(value: string) {
  return /^https?:\/\//.test(value) && !value.includes("【要");
}

export function siteGraph() {
  return [
    {
      "@type": "Organization", "@id": ORGANIZATION_ID,
      name: "Acoru合同会社", legalName: "Acoru合同会社", url: "https://acoru.jp",
      alternateName: ["Acoru inc.", "アクル"],
      founder: { "@type": "Person", name: "角谷亮太" },
      slogan: brandMessage,
      description: "日々の仕事の困りごとから新しいサービスの構想まで、北海道の中小企業の「こんなことができたらいいな」を、業務システムとAIで形にする札幌の会社です。",
      ...(isAbsoluteUrl(organizationDetails.logo) ? { logo: organizationDetails.logo } : {}),
      ...(!JSON.stringify(organizationDetails.address).includes("【要") ? { address: organizationDetails.address } : {}),
      ...(organizationDetails.sameAs.every(isAbsoluteUrl) ? { sameAs: organizationDetails.sameAs } : {}),
    },
    {
      "@type": "WebSite", name: "Acoru合同会社", alternateName: ["Acoru", "Acoru inc."],
      url: "https://acoru.jp/", publisher: { "@id": ORGANIZATION_ID },
    },
    {
      "@type": "Service", name: "業務システム開発・デジタルプロダクト開発", url: "https://acoru.jp/service",
      provider: { "@id": ORGANIZATION_ID },
      image: "https://acoru.jp/acoru-logo.png", areaServed: "北海道", serviceType: "業務システム開発・デジタルプロダクト開発",
      description: "日々の業務の困りごとを使い続けられる仕組みにする「仕組みの発明。」と、企業のアイデアを新しい事業にする「事業の発明。」。業務データ基盤やAIを実現の手段に、北海道の中小企業の「できたらいいな」を形にします。",
    },
  ];
}

export function caseGraph(c: Case) {
  const url = caseUrl(c.slug);
  const details = c.structuredData;
  const modified = details?.dateModified;
  const published = details?.datePublished ?? c.publishedAtIso;
  return [
    {
      "@type": "Article", "@id": `${url}#article`, headline: c.title, description: c.summary,
      image: c.heroImageUrl ? [c.heroImageUrl] : undefined,
      datePublished: published && !Number.isNaN(Date.parse(published)) ? published : undefined,
      dateModified: modified && !modified.includes("【要") && !Number.isNaN(Date.parse(modified)) ? modified : undefined,
      author: { "@type": "Organization", "@id": ORGANIZATION_ID, name: "Acoru合同会社" },
      publisher: { "@type": "Organization", "@id": ORGANIZATION_ID, name: "Acoru合同会社" },
      mainEntityOfPage: { "@type": "WebPage", "@id": url }, inLanguage: "ja",
      ...(details?.about ? { about: details.about } : {}),
      ...(details?.mentions ? { mentions: details.mentions } : {}),
    },
    {
      "@type": "BreadcrumbList", "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ホーム", item: "https://acoru.jp/" },
        { "@type": "ListItem", position: 2, name: "導入事例", item: "https://acoru.jp/cases" },
        { "@type": "ListItem", position: 3, name: c.title, item: url },
      ],
    },
  ];
}

export function serializeGraph(graph: object[]) {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

export function newsGraph(article: NewsItem) {
  const url = `https://acoru.jp${articlePath(article)}`;
  const topic = knowledgeTopic(article.category);
  const editorial = newsEditorial(article.slug);
  return [
    {
      "@type": "BlogPosting", "@id": `${url}#article`, headline: article.title,
      description: article.summary, articleSection: topic ?? article.category, inLanguage: "ja",
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      datePublished: article.publishedAtIso,
      image: article.heroImageUrl ? [article.heroImageUrl] : undefined,
      author: editorial
        ? { "@type": "Person", name: editorial.author, url: editorial.authorUrl }
        : { "@type": "Organization", "@id": ORGANIZATION_ID, name: "Acoru合同会社" },
      publisher: { "@type": "Organization", "@id": ORGANIZATION_ID, name: "Acoru合同会社" },
      ...(editorial ? { isBasedOn: editorial.sourceUrl } : {}),
    },
    {
      "@type": "BreadcrumbList", "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ホーム", item: "https://acoru.jp/" },
        { "@type": "ListItem", position: 2, name: topic ? "Acoru Knowledge" : "お知らせ・コラム", item: topic ? "https://acoru.jp/knowledge" : "https://acoru.jp/news" },
        { "@type": "ListItem", position: 3, name: article.title, item: url },
      ],
    },
  ];
}
