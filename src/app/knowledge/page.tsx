import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { getArticlesForSection } from "@/lib/content";
import { knowledgeTopic } from "@/lib/news-editorial";
import { ogImage } from "@/lib/messaging";
import { acoruMarkPaths } from "@/components/brand/acoru-mark";
import { StoryCard } from "./StoryCard";
import { GuideLink, QualityPrompt, QualityContact } from "./ConsultationLink";
import { QualityView } from "../quality-events";

function KnowledgeMark({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 500 500" aria-hidden="true">
      {Object.values(acoruMarkPaths).map((d) => <path key={d} d={d} />)}
    </svg>
  );
}

const title = "Acoru Knowledge｜北海道の中小企業のDX・業務システム開発";
const description = "札幌のAcoruが、北海道の中小企業に向けて、業務システム開発の外注、AIの活用、納品後の品質確認と保守の手順を、日報や伝票の例で解説します。";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/knowledge" },
  openGraph: { type: "website", title, description, url: "/knowledge", images: [ogImage] },
};

export default async function KnowledgePage({ searchParams }: {
  searchParams: Promise<{ theme?: string | string[] }>;
}) {
  const [articles, params] = await Promise.all([getArticlesForSection("knowledge"), searchParams]);
  const theme = typeof params.theme === "string" ? params.theme : "";
  const topics = [...new Set(articles.map((article) => knowledgeTopic(article.category)))];
  const visible = theme ? articles.filter((article) => knowledgeTopic(article.category) === theme) : articles;

  // The newest article leads the unfiltered list; a filtered list is an even grid.
  const lead = theme ? undefined : visible[0];
  const rest = lead ? visible.slice(1) : visible;

  return (
    <div className="pb-20">
      <header className="knowledge-masthead" data-motion-hero="">
        <div className="kmh-rules" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} style={{ animationDelay: `${i * 0.07}s` }} />)}
        </div>
        <Container>
          <div className="kmh-cards" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="kmh-card" style={{ animationDelay: `${0.7 + i * 0.22}s` }}>
                {i === 2 && <KnowledgeMark className="kmh-card-mark" />}
                {[0.9, 0.72, 0.84, 0.5].map((width, line) => (
                  <span key={line} style={{ width: `${width * 100}%`, animationDelay: `${1.05 + i * 0.22 + line * 0.08}s` }} />
                ))}
              </div>
            ))}
          </div>
          <div className="knowledge-masthead-title">
            <KnowledgeMark className="kmh-mark" />
            <h1 lang="en"><span className="kmh-word">Acoru</span> <span className="kmh-word">Knowledge</span></h1>
          </div>
          <div className="knowledge-masthead-lead">
            <p><span className="kmh-marker">「できたらいいな」を形にするために、Acoruが実務で使う判断基準。</span></p>
            <p>{description}</p>
          </div>
        </Container>
      </header>
      <Container>
        <QualityView origin="@list" step="read" />
        <QualityPrompt origin="@list" />
        {topics.length > 0 && (
          <nav aria-label="テーマで絞り込み" className="knowledge-topics">
            <Link href="/knowledge" aria-current={!theme ? "page" : undefined}>すべて</Link>
            {topics.map((topic) => topic && (
              <Link key={topic} href={{ pathname: "/knowledge", query: { theme: topic } }}
                aria-current={theme === topic ? "page" : undefined}>{topic}</Link>
            ))}
          </nav>
        )}

        <section aria-label="記事一覧" className="knowledge-listing">
          {lead && <StoryCard article={lead} featured />}
          {rest.length > 0 && (
            <ul className="knowledge-grid">
              {rest.map((article) => <li key={article.id}><StoryCard article={article} /></li>)}
            </ul>
          )}
          {visible.length === 0 && (
            <div className="knowledge-empty" data-motion-hero="">
              <Image src="/brand/acoru-mark-primary.png" alt="" width={72} height={64} priority />
              <p>{theme ? "このテーマの公開記事はありません。" : "記事の公開を準備しています。"}</p>
              <div className="knowledge-empty-links">
                {theme && <Link href="/knowledge">すべての記事を見る</Link>}
                <Link href="/news">お知らせ・コラムを読む</Link>
                <Link href="/cases">導入事例を見る</Link>
              </div>
            </div>
          )}
        </section>

        <aside className="knowledge-cta" aria-labelledby="knowledge-cta-title">
          <div>
            <h2 id="knowledge-cta-title">このまま本番に切り替えてよいか、迷っていませんか？</h2>
            <p>日報の集計や請求額、閲覧権限など、実際の業務に沿って公開前に直したい点と優先順位を整理します。</p>
            <GuideLink slug="@list" service="system-quality" name="品質診断" />
          </div>
          <QualityContact origin="@list" />
        </aside>
      </Container>
    </div>
  );
}
