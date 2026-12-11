// src/app/cases/CaseDetail.tsx
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@/components/common/RichText";
import { getCaseBySlug } from "@/lib/content";
import { SUGIMURA_CASE_SLUG } from "@/lib/case-urls";
import { caseHighlights, primaryCta } from "@/lib/messaging";
import { SugimuraEstimateNote, SugimuraEvidenceSections, SugimuraOverviewSection, SugimuraRoleSection } from "./SugimuraCaseSections";

type Props = {
  slug: string;
};

export const runtime = "nodejs";

export async function CaseDetail({ slug }: Props) {
  const c = await getCaseBySlug(slug);

  if (!c) {
    notFound();
  }

  const isSugimura = c.slug === SUGIMURA_CASE_SLUG;
  const highlight = caseHighlights[c.slug];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 md:px-6 md:pt-12">
      <nav aria-label="パンくず" className="mb-5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:underline">ホーム</Link><span aria-hidden="true">/</span>
        <Link href="/cases" className="hover:underline">導入事例・支援実績</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{c.title}</span>
      </nav>
      <section className="space-y-6 rounded-3xl border border-slate-200 bg-white px-6 py-6 shadow-sm shadow-slate-100/70 md:px-8 md:py-8">
        {/* 上部：タイトル＋戻るボタン */}
        <div className="flex flex-col gap-3 md:flex-row md:items-baseline md:justify-between">
          <header className="space-y-3">
            <p className="text-[12px] font-semibold tracking-[0.26em] text-slate-500">
              導入事例・支援実績
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 md:text-2xl">
              {c.title}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
              {c.clientName && (
                <span className="font-semibold text-slate-700">
                  クライアント：{c.clientName}
                </span>
              )}
              {c.industry && (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold tracking-[0.18em] text-slate-600">
                  {c.industry}
                </span>
              )}
              {c.publishedAt && <span>公開日：{c.publishedAt}</span>}
            </div>
          </header>

          {/* 事例一覧に戻るボタン */}
          <Link
            href="/cases"
            className="inline-flex items-center justify-center rounded-full border border-slate-300 px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-slate-700 transition hover:-translate-y-0.5 hover:border-slate-900 hover:text-slate-900"
          >
            ← 事例一覧へ戻る
          </Link>
        </div>

        {/* 課題→実現したこと（本文はそのまま残す） */}
        {highlight && (
          <dl className="grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 px-4 py-3 md:px-5 md:py-4">
              <dt className="text-xs font-semibold tracking-[0.18em] text-slate-500">課題</dt>
              <dd className="mt-1 text-[14px] leading-relaxed text-slate-800 md:text-[15px]">{highlight.challenge}</dd>
            </div>
            <div className="rounded-2xl bg-[#534491] px-4 py-3 text-white md:px-5 md:py-4">
              <dt className="text-xs font-semibold tracking-[0.18em] text-white/75">実現したこと</dt>
              <dd className="mt-1 text-[15px] font-semibold leading-relaxed md:text-base">{highlight.achieved}</dd>
            </div>
          </dl>
        )}

        {/* 概要 */}
        {c.summary && (
          <section className="rounded-2xl bg-slate-50 px-4 py-3 text-[13px] leading-relaxed text-slate-700 md:px-5 md:py-4 md:text-[14px]">
            <h2 className="text-xs font-semibold tracking-[0.18em] text-slate-500">
              概要
            </h2>
            <p className="mt-1">{c.summary}</p>
          </section>
        )}

        {/* ★ ヒーロー画像：概要の直下に配置 */}
        {c.heroImageUrl && (
          <section>
            <div className="relative aspect-video overflow-hidden rounded-3xl bg-slate-50">
              <Image
                src={c.heroImageUrl}
                alt={c.heroImageAlt || c.title}
                fill
                priority
                sizes="(min-width: 1024px) 960px, (min-width: 768px) 100vw, 100vw"
                className="object-contain"
              />
            </div>
          </section>
        )}

        {c.body ? (
          <RichText source={c.body} preserveHeadingLevels />
        ) : (
          <p className="text-[13px] leading-relaxed text-slate-700 md:text-[14px]">
            事例の詳細は現在準備中です。
          </p>
        )}

        {isSugimura && (
          <>
            <SugimuraEstimateNote />
            <SugimuraRoleSection />
            <SugimuraOverviewSection />
            <SugimuraEvidenceSections />
          </>
        )}
        <section className="rounded-2xl bg-slate-50 p-5">
          <h2 className="text-base font-semibold text-slate-900">御社の「できたらいいな」も、お聞かせください</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">日々の業務の困りごとから、新しいサービスの構想まで。まだアイデアの段階でも、御社の体制に合わせた進め方をご相談いただけます。</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
            <Link href="/service" className="underline underline-offset-4">Acoruのサービスを見る</Link>
            <Link href={primaryCta.href} className="underline underline-offset-4">{primaryCta.label}</Link>
          </div>
        </section>
      </section>
    </div>
  );
}
