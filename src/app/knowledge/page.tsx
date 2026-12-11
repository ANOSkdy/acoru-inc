import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { getArticlesForSection } from "@/lib/content";
import { knowledgeTopic } from "@/lib/news-editorial";
import { ogImage } from "@/lib/messaging";
import { StoryCard } from "./StoryCard";

const description = "北海道の中小企業に向けて、業務システムの外注・納品確認、AI開発、現場での運用について、Acoruの実務で使う判断基準を紹介します。";

export const metadata: Metadata = {
  title: "Acoru Knowledge",
  description,
  alternates: { canonical: "/knowledge" },
  openGraph: { type: "website", title: "Acoru Knowledge", description, url: "/knowledge", images: [ogImage] },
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
        <Container>
          <div className="knowledge-masthead-title">
            <Image src="/brand/acoru-mark-white.png" alt="" width={135} height={120} priority />
            <h1 lang="en">Acoru Knowledge</h1>
          </div>
          <div className="knowledge-masthead-lead">
            <p>「できたらいいな」を形にするために、Acoruが実務で使う判断基準。</p>
            <p>{description}</p>
          </div>
        </Container>
      </header>
      <Container>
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
            <h2 id="knowledge-cta-title">まずは現状をお聞かせください。</h2>
            <p>紙やExcelのままでも構いません。記録と集計の流れを伺いながら、一緒に整理します。</p>
          </div>
          <Link className="knowledge-cta-button" href="/contact">業務システムについて相談する</Link>
        </aside>
      </Container>
    </div>
  );
}
