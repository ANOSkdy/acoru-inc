import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { InventionHero, type HeroCase } from "@/components/hero/InventionHero";
import { getCases, getArticlesForSection } from "@/lib/content";
import { businessAxes, caseHighlights, featuredCaseSlugs, nurtureAxis, pageMetadata, primaryCta, wishes } from "@/lib/messaging";
import { broadcastProgramLabel, broadcastVerb, osasal } from "@/lib/osasal";

export const metadata: Metadata = pageMetadata("home", "/");

export const runtime = "nodejs";
export const revalidate = 86400;

export default async function HomePage() {
  const [news, cases] = await Promise.all([getArticlesForSection("news"), getCases()]);
  const latestNews = news.slice(0, 5);
  const featured: readonly string[] = featuredCaseSlugs;
  // Same three cases, in the same order, as the previous case slider.
  const heroCases: HeroCase[] = [
    ...featured.flatMap((slug) => cases.filter((item) => item.slug === slug)),
    ...cases.filter((item) => !featured.includes(item.slug)),
  ].slice(0, 3).map((item) => {
    const highlight = caseHighlights[item.slug];
    return {
      slug: item.slug,
      company: highlight?.company ?? item.clientName ?? item.title,
      headline: highlight?.achieved ?? item.title,
      tag: highlight?.tag ?? item.industry ?? "導入事例",
      image: item.heroImageUrl,
    };
  });

  return (
    <>
      <InventionHero cases={heroCases} />

      <div className="acoru-b-continuation">
        <div className="acoru-b-content-shell mx-auto pt-6">
          <Link href="/osasal#broadcast" className="group grid grid-cols-1 overflow-hidden rounded-[24px] border border-[#534491]/20 bg-white shadow-sm shadow-slate-100/70 transition hover:-translate-y-0.5 hover:border-[#534491]/40 sm:grid-cols-[minmax(0,320px)_1fr]">
            <span className="relative block aspect-video bg-[#534491]">
              <Image src="/osasal-hero-hbc.webp" alt="" fill sizes="(min-width: 640px) 320px, 100vw" className="object-cover" />
              <span className="absolute inset-0 flex items-center justify-center bg-black/10 transition group-hover:bg-black/0" aria-hidden="true">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-[#534491] shadow-lg transition group-hover:scale-105">
                  <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>
                </span>
              </span>
            </span>
            <span className="flex flex-col justify-center gap-2 p-5 sm:p-6">
              <span className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#534491] px-2.5 py-0.5 text-[11px] font-semibold text-white">TV放送</span>
                <span className="text-xs font-medium text-slate-500">{osasal.broadcast.dateLabel}</span>
              </span>
              <span className="text-base font-semibold leading-relaxed text-slate-900 sm:text-lg">{broadcastProgramLabel}で、スギムラ建機様で使われているOsasal（AI日報）が{broadcastVerb}</span>
              <span className="text-sm font-semibold text-[#534491] group-hover:underline">{osasal.broadcast.video ? "放送の動画を見る" : "Osasalを見る"} <span aria-hidden="true">→</span></span>
            </span>
          </Link>
        </div>

        <Section id="business" className="acoru-b-business-shell">
          <Container className="acoru-b-content-shell">
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="acoru-b-eyebrow">事業紹介</p>
                <h2 className="acoru-b-after-title">困りごとも構想も、2つの発明で形にします</h2>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {businessAxes.map((axis) => (
                  <Link key={axis.id} href={axis.href} className="group flex flex-col gap-3 rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-100/70 transition hover:-translate-y-0.5 hover:border-[#534491]/40 sm:p-8">
                    <p className="text-[11px] font-semibold tracking-[0.24em] text-[#534491]" lang="en">{axis.en}</p>
                    <h3 className="acoru-b-after-title">{axis.title}</h3>
                    <p className="flex-1 text-sm leading-7 text-slate-600 sm:text-base">{axis.lead}</p>
                    <ul className="flex flex-wrap gap-2" aria-label={`${axis.title}に含まれるもの`}>
                      {axis.items.map((item) => <li key={item} className="rounded-full bg-[#534491]/5 px-3 py-1 text-xs font-semibold text-[#534491]">{item}</li>)}
                    </ul>
                    <span className="text-sm font-semibold text-[#534491] group-hover:underline">詳しく見る <span aria-hidden="true">→</span></span>
                  </Link>
                ))}
              </div>
              <Link href={nurtureAxis.href} className="group flex flex-col gap-2 rounded-[24px] bg-[#534491] px-6 py-5 text-white transition hover:-translate-y-0.5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                <span className="space-y-1">
                  <span className="block text-lg font-black">{nurtureAxis.title}</span>
                  <span className="block text-sm leading-7 text-white/80">{nurtureAxis.lead}（{nurtureAxis.items.join("・")}）</span>
                </span>
                <span className="shrink-0 text-sm font-semibold group-hover:underline">詳しく見る <span aria-hidden="true">→</span></span>
              </Link>
            </div>
          </Container>
        </Section>

        <Section id="questions" className="acoru-b-inventory-shell">
          <Container className="acoru-b-content-shell">
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="acoru-b-eyebrow">できたらいいな</p>
                <h2 className="acoru-b-after-title">こんなこと、できたらいいと思いませんか</h2>
              </div>
              <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {wishes.map((item, index) => (
                  <li key={item.wish} className="flex flex-col gap-3 rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-100/70">
                    <p className="text-xs font-semibold tracking-[0.2em] text-[#534491]">{String(index + 1).padStart(2, "0")}</p>
                    <p className="text-lg font-semibold leading-snug text-slate-900 [word-break:auto-phrase]">
                      {/* 読点ごとにまとまりを保ち、語の途中で折り返さない */}
                      {item.wish.split(/(?<=、)/).map((part) => <span key={part} className="inline-block">{part}</span>)}
                    </p>
                    <p className="text-sm leading-7 text-slate-600">{item.detail}</p>
                  </li>
                ))}
              </ul>
              <p className="text-sm leading-7 text-slate-600 sm:text-base">
                日報やExcelの案件表、事務員だけが知っている確認手順まで、今の仕事の流れから「できたらいいな」を形にします。<strong className="font-semibold text-[#534491]">紙やExcelのままでも始められます。</strong>
              </p>
            </div>
          </Container>
        </Section>
        <Section id="latest-news" className="acoru-b-news-shell scroll-mt-24">
          <Container className="acoru-b-content-shell">
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-2">
                  <p className="acoru-b-eyebrow">お知らせ</p>
                  <h2 className="acoru-b-after-title">最新のお知らせ・採用情報</h2>
                </div>
                <Link
                  href="/news"
                  className="acoru-b-more"
                >
                  一覧を見る <span aria-hidden>→</span>
                </Link>
              </div>

              <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-slate-50/70">
                {latestNews.length === 0 ? (
                  <p className="px-5 py-4 text-sm text-slate-500">
                    現在表示できるお知らせはありません。「News」テーブルにデータを加してください。
                  </p>
                ) : (
                  latestNews.map((n, index) => (
                    <Link
                      key={n.id}
                      href={`/news/${n.slug}`}
                      className={`group flex flex-col gap-2 px-5 py-4 text-sm transition-[background-color,color] motion-fast motion-spring-soft sm:flex-row sm:items-center sm:gap-4 md:gap-6 md:px-8 ${
                        index !== latestNews.length - 1 ? "border-b border-slate-200" : ""
                      } hover:bg-slate-100`}
                    >
                      <div className="flex items-center gap-3 sm:w-48 sm:shrink-0">
                        <span className="text-xs font-medium text-slate-500">{n.date ?? ""}</span>
                        <span className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#534491] px-3.5 py-1 text-[11px] font-semibold text-white transition-colors motion-fast motion-spring-soft group-hover:bg-[#433676]">
                          {n.category ?? "NEWS"}
                        </span>
                      </div>

                      <p className="flex-1 text-sm font-semibold leading-relaxed text-slate-900 md:text-base group-hover:text-slate-950 max-sm:text-balance">
                        {n.title}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </Container>
        </Section>

        <Section id="contact" className="acoru-b-contact-shell">
          <Container className="acoru-b-content-shell">
            <div className="flex flex-col gap-6 rounded-[32px] bg-[#534491] p-8 text-white sm:p-10 md:flex-row md:items-center md:justify-between">
              <div className="space-y-2">
                <p className="text-[12px] font-semibold tracking-[0.26em] text-white/70">お問い合わせ</p>
                <h2 className="text-xl font-semibold leading-snug sm:text-2xl">まだアイデアの段階でも、ご相談ください</h2>
                <p className="text-sm leading-7 text-white/80">紙やExcelのままでも構いません。ご紹介でお越しの方は、フォームに紹介者名をご記入ください。</p>
              </div>
              <Link href={primaryCta.href} className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-[#534491] transition hover:-translate-y-0.5">
                {primaryCta.label}
              </Link>
            </div>
          </Container>
        </Section>
      </div>
    </>
  );
}
