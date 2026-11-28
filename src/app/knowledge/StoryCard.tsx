import Image from "next/image";
import Link from "next/link";
import type { NewsItem } from "@/lib/content";
import { articlePath, knowledgeTopic } from "@/lib/news-editorial";
import { readingMinutes } from "./reading-time";

export function StoryCard({ article, featured = false, heading: Heading = "h2" }: {
  article: NewsItem;
  featured?: boolean;
  heading?: "h2" | "h3";
}) {
  const minutes = readingMinutes(article.body);
  return (
    <Link href={articlePath(article)} className={featured ? "knowledge-story knowledge-story-featured" : "knowledge-story"}>
      {/* The lead image is the LCP element, so it opts out of the site-wide reveal. */}
      <div className="knowledge-cover" data-motion-hero={featured ? "" : undefined}>
        {article.heroImageUrl ? (
          <Image src={article.heroImageUrl} alt="" fill priority={featured}
            sizes={featured ? "(min-width: 900px) 600px, 94vw" : "(min-width: 1024px) 340px, (min-width: 640px) 46vw, 94vw"} />
        ) : (
          <Image className="knowledge-cover-mark" src="/brand/acoru-mark-primary.png" alt="" width={112} height={100} priority={featured} />
        )}
      </div>
      <div className="knowledge-story-text">
        <span className="knowledge-topic">{knowledgeTopic(article.category)}</span>
        <Heading>{article.title}</Heading>
        {article.summary && <p className="knowledge-story-summary">{article.summary}</p>}
        <div className="knowledge-meta">
          {article.date && <time dateTime={article.publishedAtIso ?? article.date}>{article.date}</time>}
          {minutes && <span>約{minutes}分で読めます</span>}
          <span className="knowledge-story-arrow" aria-hidden="true">→</span>
        </div>
      </div>
    </Link>
  );
}
