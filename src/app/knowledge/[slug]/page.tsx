import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { RichText } from "@/components/common/RichText";
import { Container } from "@/components/ui/Container";
import { getArticleMetadata, getPageArticle } from "@/lib/article-page";
import { getArticlesForSection } from "@/lib/content";
import { knowledgeTopic, newsEditorial } from "@/lib/news-editorial";
import { guideFor, relatedKnowledge } from "@/lib/knowledge-guides";
import { ConsultationLink, GuideLink, QualityPrompt, QualityContact } from "../ConsultationLink";
import { QualityView } from "../../quality-events";
import { ContentsEnhancer } from "../ContentsEnhancer";
import { readingMinutes } from "../reading-time";
import { StoryCard } from "../StoryCard";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 86400;

export async function generateStaticParams() {
  return (await getArticlesForSection("knowledge")).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return getArticleMetadata((await params).slug, "knowledge");
}

export default async function KnowledgeArticlePage({ params }: Props) {
  const article = await getPageArticle((await params).slug, "knowledge");
  const topic = knowledgeTopic(article.category);
  const editorial = newsEditorial(article.slug);
  const minutes = readingMinutes(article.body);
  const guide = guideFor(article.slug);
  const related = relatedKnowledge(article, await getArticlesForSection("knowledge"));

  return (
    <div className="pb-20">
      <div className="knowledge-progress" aria-hidden="true" />
      <QualityView origin={article.slug} step="read" />
      <div className="knowledge-bar" data-motion-hero="">
        <Container>
          <Link href="/knowledge" className="knowledge-wordmark">
            <Image src="/brand/acoru-mark-white.png" alt="" width={36} height={32} priority />
            <span lang="en">Acoru Knowledge</span>
          </Link>
          <p>業務システムの実務メディア</p>
        </Container>
      </div>
      <Container className="pt-6 md:pt-8">
        <article className="knowledge-article">
          <nav className="knowledge-crumbs" aria-label="パンくず">
            <Link href="/">ホーム</Link><span aria-hidden="true">/</span><Link href="/knowledge">Acoru Knowledge</Link>
          </nav>
          <header className="knowledge-article-header">
            <Link className="knowledge-topic" href={{ pathname: "/knowledge", query: { theme: topic } }}>{topic}</Link>
            <h1>{article.title}</h1>
            <div className="knowledge-meta">
              <span className="knowledge-byline">
                <Image src="/brand/acoru-mark-primary.png" width={23} height={21} alt="" />
                {editorial ? `${editorial.author}（Acoru合同会社）` : "Acoru合同会社"}
              </span>
              {article.date && <time dateTime={article.publishedAtIso ?? article.date}>公開日 {article.date}</time>}
              {minutes && <span>約{minutes}分で読めます</span>}
            </div>
          </header>
          {article.heroImageUrl && (
            <div className="knowledge-hero-image">
              <Image src={article.heroImageUrl} alt={article.heroImageAlt ?? ""} width={1440} height={810} priority
                sizes="(min-width: 1280px) 816px, (min-width: 768px) 750px, 94vw" />
            </div>
          )}
          {article.summary && <p className="knowledge-summary">{article.summary}</p>}
          <QualityPrompt origin={article.slug} />
          <RichText source={article.body} className="knowledge-body" preserveHeadingLevels withContents />
          <ContentsEnhancer slug={article.slug} />
          {article.externalUrl && <a className="knowledge-text-link" href={article.externalUrl}>外部の参考資料を読む</a>}
        </article>

        <aside className="knowledge-cta" aria-labelledby="knowledge-cta-title">
          <div>
            <h2 id="knowledge-cta-title">{guide?.title ?? "まずは現状をお聞かせください"}</h2>
            <p>{guide?.lead ?? "紙やExcelのままでも構いません。記録と集計の流れを伺いながら、一緒に整理します。"}</p>
            {guide && <GuideLink slug={article.slug} service={guide.service} name={guide.name} />}
          </div>
          {guide?.service === "system-quality"
            ? <QualityContact origin={article.slug} />
            : <ConsultationLink slug={article.slug} />}
        </aside>

        {related.length > 0 && (
          <section className="knowledge-related" aria-labelledby="knowledge-related-title">
            <h2 id="knowledge-related-title">あわせて読みたい記事</h2>
            <ul className="knowledge-grid">
              {related.map((item) => <li key={item.id}><StoryCard article={item} heading="h3" /></li>)}
            </ul>
          </section>
        )}
        <p className="knowledge-back"><Link href="/knowledge" className="knowledge-text-link">記事一覧に戻る</Link></p>
      </Container>
    </div>
  );
}
